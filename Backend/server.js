const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const getGmailClient = require("./services/gmailService");
const Email = require("./models/Email");
const jwt = require("jsonwebtoken");
const {
  extractDomain,
  getCategory,
  isCleanupCandidate,
} = require("./services/analyticsService");
const { google } = require("googleapis");
const analyzeEmail = require("./utils/emailAnalyzer");
const User = require("./models/User");
const authMiddleware =
  require("./middleware/authMiddleware");

const EMAIL_FETCH_LIMIT = 20;

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());
connectDB();

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.REDIRECT_URI
);


app.get("/", (req, res) => {
  res.send("Server Running");
});

app.get("/auth/google", (req, res) => {
  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "https://www.googleapis.com/auth/gmail.modify",
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/userinfo.profile",
    ],
  });

  res.redirect(url);
});

app.get("/auth/google/callback", async (req, res) => {
  try {

    const code = req.query.code;

    const { tokens } =
      await oauth2Client.getToken(code);

    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({
      auth: oauth2Client,
      version: "v2",
    });

    const { data } = await oauth2.userinfo.get();

    const existingUser = await User.findOne({
      googleId: data.id,
    });

    const user = await User.findOneAndUpdate(
      {
        googleId: data.id,
      },
      {
        googleId: data.id,
        email: data.email,
        name: data.name,
        picture: data.picture,
        refreshToken:
          tokens.refresh_token || existingUser?.refreshToken,
      },
      {
        upsert: true,
        new: true,
      }
    );

    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    const params = new URLSearchParams({
      token,
      name: user.name,
      email: user.email,
      picture: user.picture || "",
    });
console.log("FRONTEND_URL =", process.env.FRONTEND_URL);
    return res.redirect(
      `${process.env.FRONTEND_URL}/auth/callback?${params.toString()}`
    );

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: error.message || "Something went wrong",
    });
  }
});

app.get("/api/dashboard",
  authMiddleware,
  async (req, res) => {
    try {

      const user = await User.findById(
        req.user.userId
      );

      const emails = await Email.find({
        userId: user._id,
      });

      const senderStats = {};
      const senderMap = {};

      let candidate = 0;
      let review = 0;
      let safe = 0;

      let trashedEmails = 0;

      // Build sender frequency
      emails.forEach((email) => {
        senderStats[email.sender] =
          (senderStats[email.sender] || 0) + 1;

        if (email.isTrashed) {
          trashedEmails++;
        }
      });

      const topCandidates = [];

      emails.forEach((email) => {

        const analysis = analyzeEmail(
          email,
          senderStats
        );

        if (!senderMap[email.sender]) {
          senderMap[email.sender] = {
            sender: email.sender,
            totalEmails: 0,
          };
        }

        senderMap[email.sender].totalEmails++;

        if (analysis.status === "candidate") {
          candidate++;
        } else if (
          analysis.status === "review"
        ) {
          review++;
        } else {
          safe++;
        }

       topCandidates.push({
  _id: email._id,
  gmailId: email.gmailId,
  subject: email.subject,
  sender: email.sender,
  date: email.date,
  analysis,
});

      });

      const topSenders = Object.values(
        senderMap
      )
        .sort(
          (a, b) =>
            b.totalEmails - a.totalEmails
        )
        .slice(0, 10);

      topCandidates.sort(
        (a, b) =>
          b.analysis.score -
          a.analysis.score
      );

      res.json({

        stats: {

          totalEmails: emails.length,

          activeEmails:
            emails.length -
            trashedEmails,

          trashedEmails,

        },

        cleanupSummary: {

          candidate,

          review,

          safe,

        },

        topSenders,

        topCandidates:
          topCandidates.slice(0, 20),

      });

    } catch (error) {

      console.log(error);

      res.status(500).json(error);

    }
  }
);

async function getAllMessages(gmail) {
  let allMessages = [];
  let nextPageToken = null;

  do {
    const response = await gmail.users.messages.list({
      userId: "me",
      maxResults: 500,
      pageToken: nextPageToken || undefined,
      labelIds: ["INBOX"],
    });

    allMessages.push(...(response.data.messages || []));

    nextPageToken = response.data.nextPageToken;

    console.log(`Fetched ${allMessages.length} emails`);
  } while (nextPageToken);
  console.log("FINAL COUNT:", allMessages.length);
  return allMessages;
}

app.get("/api/first-sync", authMiddleware, async (req, res) => {
  try {

    const gmail = await getGmailClient(req.user.userId);

    const allMessages =
      await getAllMessages(gmail);

    console.log(
      `Total Emails Found: ${allMessages.length}`
    );

    let savedCount = 0;

    const user = await User.findById(
      req.user.userId
    );

    for (
      let i = 0;
      i < allMessages.length;
      i += 50
    ) {

      const batch =
        allMessages.slice(i, i + 50);

      const emails = await Promise.all(
        batch.map((message) =>
          gmail.users.messages.get({
            userId: "me",
            id: message.id,
          })
        )
      );

      for (const email of emails) {

        const headers =
          email.data.payload.headers;

        const fromHeader =
          headers.find(
            (h) => h.name === "From"
          );

        const subjectHeader =
          headers.find(
            (h) => h.name === "Subject"
          );

        const dateHeader =
          headers.find(
            (h) => h.name === "Date"
          );

        const sender = fromHeader
          ? extractDomain(
              fromHeader.value
            )
          : "unknown";

        const category =
          getCategory(sender);

        const snippet =
          email.data.snippet || "";

        await Email.updateOne(
          {
            userId: user._id,
            gmailId: email.data.id,
          },
          {
            $set: {
              userId: user._id,

              gmailId: email.data.id,

              threadId:
                email.data.threadId,

              threadSize: 1,

              internalDate: Number(
                email.data.internalDate
              ),

              labels:
                email.data.labelIds || [],

              sender,

              subject:
                subjectHeader?.value || "",

              snippet,

              date:
                dateHeader?.value || "",

              category,
            },
          },
          {
            upsert: true,
          }
        );

        savedCount++;
      }

      console.log(
        `Saved ${savedCount} emails`
      );
    }

    console.log("SYNC FINISHED");

    return res.json({
      message: "Sync Completed",
      emailsSaved: savedCount,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      error: error.message,
    });

  }
});

app.get("/api/dashboard-db",
  authMiddleware,
  async (req, res) => {
  try {
    const user = await User.findById(
  req.user.userId
);
const emails = await Email.find({
  userId: user._id,
});

    const senderMap = {};
    const categoryMap = {};
    const cleanupMap = {};

    for (const email of emails) {
      const sender = email.sender;

      senderMap[sender] = (senderMap[sender] || 0) + 1;

      categoryMap[email.category] = (categoryMap[email.category] || 0) + 1;

      if (isCleanupCandidate(sender)) {
        cleanupMap[sender] = (cleanupMap[sender] || 0) + 1;
      }
    }

    const senders = Object.entries(senderMap)
      .map(([sender, count]) => ({
        sender,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    const cleanup = Object.entries(cleanupMap)
      .map(([sender, emails]) => ({
        sender,
        emails,
      }))
      .sort((a, b) => b.emails - a.emails);

    const stats = {
      totalEmails: emails.length,
      unreadEmails: 0,
      readEmails: 0,
    };

    res.json({
      stats,
      senders,
      categories: categoryMap,
      cleanup,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
});

function formatDateForGmail(timestamp) {
  const date = new Date(timestamp);

  const year = date.getUTCFullYear();

  const month = String(date.getUTCMonth() + 1).padStart(2, "0");

  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}/${month}/${day}`;
}

app.get("/api/sync-new",
  authMiddleware,
  async (req, res) => {
    try {

    const gmail = await getGmailClient(req.user.userId);

      const user = await User.findById(
        req.user.userId
      );

      const latestEmail =
        await Email.findOne({
          userId: user._id,
        }).sort({
          internalDate: -1,
        });

      if (!latestEmail) {
        return res.json({
          message: "Run first sync first",
        });
      }

      const latestDate =
        formatDateForGmail(
          latestEmail.internalDate
        );

      const messagesResponse =
        await gmail.users.messages.list({
          userId: "me",
          q: `after:${latestDate}`,
          maxResults: 100,
        });

      const messages =
        messagesResponse.data.messages || [];

      let newEmails = 0;

      const emails = await Promise.all(
        messages.map((message) =>
          gmail.users.messages.get({
            userId: "me",
            id: message.id,
          })
        )
      );

      for (const email of emails) {

        const exists =
          await Email.findOne({
            userId: user._id,
            gmailId: email.data.id,
          });

        if (exists) {
          continue;
        }

        const headers =
          email.data.payload.headers;

        const fromHeader =
          headers.find(
            (h) => h.name === "From"
          );

        const subjectHeader =
          headers.find(
            (h) => h.name === "Subject"
          );

        const dateHeader =
          headers.find(
            (h) => h.name === "Date"
          );

        const sender =
          fromHeader
            ? extractDomain(
                fromHeader.value
              )
            : "unknown";

        const snippet =
          email.data.snippet || "";

        await Email.create({
          userId: user._id,

          gmailId: email.data.id,

          threadId:
            email.data.threadId,

          threadSize: 1,

          internalDate: Number(
            email.data.internalDate
          ),

          labels:
            email.data.labelIds || [],

          sender,

          subject:
            subjectHeader?.value || "",

          snippet,

          date:
            dateHeader?.value || "",

          category:
            getCategory(sender),
        });

        newEmails++;
      }

      return res.json({
        message:
          "Incremental Sync Complete",
        newEmails,
      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({
        error: error.message,
      });

    }
  }
);

const GARBAGE_SENDERS = {
  "unstop.news": 95,
  "jobslooker.com": 90,
  "magicbricks.com": 90,
  "match.indeed.com": 85,
  "dare2compete.news": 85,
  "redrail.redbus.com": 80,
  "linkedin.com": 20,
  "indeed.com": 20,
};

app.get("/api/cleanup-candidates",authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(
  req.user.userId
);

const emails = await Email.find({
  userId: user._id,
  isTrashed: false,
});

    const senderMap = {};

    emails.forEach((email) => {
      const sender = email.sender;

      if (!senderMap[sender]) {
        senderMap[sender] = {
          sender,
          count: 0,
        };
      }

      senderMap[sender].count++;
    });

    const candidates = Object.values(senderMap)
      .filter((item) => GARBAGE_SENDERS[item.sender] >= 80)
      .map((item) => ({
        sender: item.sender,
        count: item.count,
        garbageScore: GARBAGE_SENDERS[item.sender],
      }))
      .sort((a, b) => b.garbageScore - a.garbageScore);

    res.json(candidates);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
});

app.post("/api/trash-sender",authMiddleware, async (req, res) => {
  try {
    const { sender } = req.body;

    if (!sender) {
      return res.status(400).json({
        message: "Sender required",
      });
    }

      const gmail = await getGmailClient(req.user.userId);

    const user = await User.findById(
  req.user.userId
);

const emails = await Email.find({
  userId: user._id,
  sender,
});

    let trashedCount = 0;

    for (const email of emails) {
      try {
        await gmail.users.messages.trash({
          userId: "me",
          id: email.gmailId,
        });
        await Email.updateOne(
  {
    _id: email._id,
  },
  {
    isTrashed: true,
    trashedAt: new Date(),
  }
);

        trashedCount++;
      } catch (error) {
        console.log(`Failed: ${email.gmailId}`);
      }
    }

    res.json({
      message: "Emails moved to trash",
      sender,
      trashedCount,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json(error);
  }
});

app.get("/api/me",
  authMiddleware,
  async (req, res) => {

    res.json({
      user: req.user,
    });

  }
);

app.get("/api/sender-analysis",
  authMiddleware,
  async (req, res) => {
    try {

      const user = await User.findById(
        req.user.userId
      );

      const emails = await Email.find({
        userId: user._id,
        isTrashed: false,
      });

      const senderStats = {};

      emails.forEach((email) => {
        senderStats[email.sender] =
          (senderStats[email.sender] || 0) + 1;
      });

      const senderMap = {};

      emails.forEach((email) => {

        const analysis = analyzeEmail(
          email,
          senderStats
        );

        if (!senderMap[email.sender]) {
          senderMap[email.sender] = {
            sender: email.sender,
            totalEmails: 0,
            candidate: 0,
            review: 0,
            safe: 0,
          };
        }

        senderMap[email.sender].totalEmails++;

        senderMap[email.sender][
          analysis.status
        ]++;

      });

      const result = Object.values(
        senderMap
      ).sort(
        (a, b) =>
          b.candidate - a.candidate
      );

      res.json(result);

    } catch (error) {

      console.log(error);

      res.status(500).json(error);

    }
  }
);

app.get("/api/review/:sender",
  authMiddleware,
  async (req, res) => {
    try {

      const { sender } = req.params;

      const user = await User.findById(
        req.user.userId
      );

      const emails = await Email.find({
        userId: user._id,
        sender,
        isTrashed: false,
      }).sort({
        internalDate: -1,
      });

      const senderStats = {};

      emails.forEach((email) => {
        senderStats[email.sender] =
          (senderStats[email.sender] || 0) + 1;
      });

      const result = emails.map((email) => ({
        _id: email._id,
        gmailId: email.gmailId,
        subject: email.subject,
        sender: email.sender,
        date: email.date,
        labels: email.labels,
        analysis: analyzeEmail(
          email,
          senderStats
        ),
      }));

      res.json(result);

    } catch (error) {
      console.log(error);
      res.status(500).json(error);
    }
  }
);

app.get("/api/review",
  authMiddleware,
  async (req, res) => {
    try {
      const user = await User.findById(
        req.user.userId
      );

      const emails = await Email.find({
        userId: user._id,
        isTrashed: false,
      }).sort({
        internalDate: -1,
      });

      const senderStats = {};

      emails.forEach((email) => {
        senderStats[email.sender] =
          (senderStats[email.sender] || 0) + 1;
      });

      const reviewEmails = emails
        .map((email) => ({
          _id: email._id,
          gmailId: email.gmailId,
          subject: email.subject,
          sender: email.sender,
          date: email.date,
          labels: email.labels,
          analysis: analyzeEmail(
            email,
            senderStats
          ),
        }))
        .filter(
          (email) =>
            email.analysis.status ===
            "review"
        );

      res.json(reviewEmails);

    } catch (error) {
      console.log(error);
      res.status(500).json(error);
    }
  }
);

app.post("/api/trash-selected",
  authMiddleware,
  async (req, res) => {
    try {

      const { emailIds } = req.body;

      if (!emailIds || emailIds.length === 0) {
        return res.status(400).json({
          message: "No emails selected",
        });
      }

      const gmail = await getGmailClient(req.user.userId);

      const user = await User.findById(
        req.user.userId
      );

      for (const id of emailIds) {

        const email = await Email.findOne({
          _id: id,
          userId: user._id,
        });

        if (!email) continue;

        await gmail.users.messages.trash({
          userId: "me",
          id: email.gmailId,
        });

        email.isTrashed = true;
        email.trashedAt = new Date();

        await email.save();
      }

      res.json({
        message: "Selected emails moved to Trash",
      });

    } catch (error) {

      console.log(error);

      res.status(500).json(error);

    }
  }
);

app.get("/api/email/:id",
  authMiddleware,
  async (req, res) => {
    try {

      const { id } = req.params;

      const user = await User.findById(
        req.user.userId
      );

      const email = await Email.findOne({
        _id: id,
        userId: user._id,
      });

      if (!email) {
        return res.status(404).json({
          message: "Email not found",
        });
      }

      const senderStats = {};

      const senderEmails =
        await Email.find({
          userId: user._id,
          sender: email.sender,
          isTrashed: false,
        });

      senderEmails.forEach((e) => {
        senderStats[e.sender] =
          (senderStats[e.sender] || 0) + 1;
      });

      const analysis = analyzeEmail(
        email,
        senderStats
      );

      return res.json({
        _id: email._id,
        gmailId: email.gmailId,
        sender: email.sender,
        subject: email.subject,
        snippet: email.snippet,
        date: email.date,
        labels: email.labels,
        category: email.category,
        isTrashed: email.isTrashed,
        body: email.body,
        analysis,
      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({
        error: error.message,
      });

    }
  }
);

app.listen(process.env.PORT || 5000, () => {
  console.log(
    `Server running on port ${process.env.PORT || 5000}`
  );
});
