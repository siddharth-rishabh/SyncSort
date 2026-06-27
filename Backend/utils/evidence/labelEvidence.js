const labelEvidence = (email, analysis) => {

    const labels = email.labels || [];

    if (labels.includes("CATEGORY_PROMOTIONS")) {
        analysis.score += 40;
        analysis.reasons.push({
            type: "Promotion",
            points: 40,
        });
    }

    if (labels.includes("CATEGORY_SOCIAL")) {
        analysis.score += 20;
        analysis.reasons.push({
            type: "Social",
            points: 20,
        });
    }

    if (labels.includes("CATEGORY_UPDATES")) {
        analysis.score += 10;
        analysis.reasons.push({
            type: "Updates",
            points: 10,
        });
    }

    if (labels.includes("IMPORTANT")) {
        analysis.score -= 100;
        analysis.reasons.push({
            type: "Important",
            points: -100,
        });
    }

    if (labels.includes("STARRED")) {
        analysis.score -= 100;
        analysis.reasons.push({
            type: "Starred",
            points: -100,
        });
    }

};

module.exports = labelEvidence;