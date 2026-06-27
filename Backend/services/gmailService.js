const { google } = require("googleapis");
const User = require("../models/User");

const getGmailClient = async (oauth2Client, userId) => {

  const user = await User.findById(
  userId
);

  if (!user) {
    throw new Error("User not found");
  }

  oauth2Client.setCredentials({
    refresh_token: user.refreshToken,
  });

  const gmail = google.gmail({
    version: "v1",
    auth: oauth2Client,
  });

  return gmail;
};

module.exports = getGmailClient;