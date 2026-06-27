const ageEvidence = (email, analysis) => {

    const sixMonths = 1000 * 60 * 60 * 24 * 180;

    const oneYear = 1000 * 60 * 60 * 24 * 365;

    const age = Date.now() - email.internalDate;

    if (age >= oneYear) {

        analysis.score += 30;

        analysis.reasons.push({
            type: "Older than 1 year",
            points: 30,
        });

    }

    else if (age >= sixMonths) {

        analysis.score += 15;

        analysis.reasons.push({
            type: "Older than 6 months",
            points: 15,
        });

    }

};

module.exports = ageEvidence;