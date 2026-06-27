const subjectEvidence = (email, analysis) => {

    const subject = (email.subject || "").toLowerCase();

    const promotionalPatterns = [
        "newsletter",
        "weekly",
        "top jobs",
        "recommended",
        "digest",
        "sale",
        "offer",
        "discount",
        "new jobs",
        "jobs for you",
        "network update",
        "explore",
        "suggested",
    ];

    const importantPatterns = [
        "application",
        "interview",
        "assessment",
        "selected",
        "rejected",
        "offer letter",
        "verification",
        "otp",
        "invoice",
        "payment",
        "accepted your invitation",
    ];

    promotionalPatterns.forEach((pattern) => {
        if (subject.includes(pattern)) {
            analysis.score += 20;
            analysis.reasons.push({
                type: `Subject: ${pattern}`,
                points: 20,
            });
        }
    });

    importantPatterns.forEach((pattern) => {
        if (subject.includes(pattern)) {
            analysis.score -= 40;
            analysis.reasons.push({
                type: `Important: ${pattern}`,
                points: -40,
            });
        }
    });

};

module.exports = subjectEvidence;