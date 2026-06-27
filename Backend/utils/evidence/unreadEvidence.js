const unreadEvidence = (email, analysis) => {

    const labels = email.labels || [];

    if (labels.includes("UNREAD")) {

        analysis.score += 10;

        analysis.reasons.push({
            type: "Unread",
            points: 10,
        });

    }

};

module.exports = unreadEvidence;