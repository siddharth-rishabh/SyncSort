const { google } = require("googleapis");
const User = require("../models/User");

const getGmailClient = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.REDIRECT_URI
  );

  client.setCredentials({
    refresh_token: user.refreshToken,
  });

  return google.gmail({
    version: "v1",
    auth: client,
  });
};

module.exports = getGmailClient;

