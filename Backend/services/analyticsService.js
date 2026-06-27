function extractDomain(sender) {

  const match = sender.match(/<(.+?)>/);

  const email = match
    ? match[1]
    : sender;

  const domain = email.split("@")[1];

  return domain || "unknown";
}
function getCategory(domain) {

  if (
    domain.includes("linkedin") ||
    domain.includes("indeed") ||
    domain.includes("unstop") ||
    domain.includes("wellfound")
  ) {
    return "Career";
  }

  if (
    domain.includes("amazon") ||
    domain.includes("flipkart") ||
    domain.includes("myntra")
  ) {
    return "Shopping";
  }

  if (
    domain.includes("google") ||
    domain.includes("facebook") ||
    domain.includes("instagram")
  ) {
    return "Social";
  }

  if (
    domain.includes("paytm") ||
    domain.includes("phonepe") ||
    domain.includes("bank")
  ) {
    return "Finance";
  }

  return "Other";
}

function isCleanupCandidate(domain) {

  const cleanupDomains = [
    "linkedin",
    "indeed",
    "unstop",
    "wellfound",
    "newsletter",
    "mailchimp"
  ];

  return cleanupDomains.some(item =>
    domain.includes(item)
  );
}

module.exports = {
  extractDomain, getCategory, isCleanupCandidate
};