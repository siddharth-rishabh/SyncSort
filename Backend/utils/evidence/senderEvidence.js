const senderEvidence = (
    email,
    analysis,
    senderStats
) => {

    const count =
        senderStats[email.sender] || 0;

    if (count >= 500) {

        analysis.score += 25;

        analysis.reasons.push({
            type: "Very High Sender Frequency",
            points: 25,
        });

    } else if (count >= 200) {

        analysis.score += 15;

        analysis.reasons.push({
            type: "High Sender Frequency",
            points: 15,
        });

    } else if (count >= 100) {

        analysis.score += 5;

        analysis.reasons.push({
            type: "Frequent Sender",
            points: 5,
        });

    }

};

module.exports = senderEvidence;