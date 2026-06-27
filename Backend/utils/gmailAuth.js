const User = require("../models/User");

async function getGmailClient(oauth2Client,userId) {

  const user = await User.findOne({
    email: "userId",
  });

  oauth2Client.setCredentials({
    refresh_token: user.refreshToken,
  });

  return oauth2Client;
}

module.exports = getGmailClient;