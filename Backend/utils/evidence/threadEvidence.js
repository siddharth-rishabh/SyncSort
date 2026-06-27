const threadEvidence = (email, analysis) => {

    if (email.threadSize > 1) {

        analysis.score -= 30;

        analysis.reasons.push({
            type: "Conversation Thread",
            points: -30,
        });

    }

};

module.exports = threadEvidence;