const labelEvidence = require("./evidence/labelEvidence");
const ageEvidence = require("./evidence/ageEvidence");
const unreadEvidence = require("./evidence/unreadEvidence");
const threadEvidence = require("./evidence/threadEvidence");
const senderEvidence = require("./evidence/senderEvidence");
const subjectEvidence = require("./evidence/subjectEvidence");
const analyzeEmail = (
    email,
    senderStats = {}
) => {

    const analysis = {
        score: 0,
        reasons: [],
        confidence: "low",
        status: "review",
    };

    labelEvidence(email, analysis);

    ageEvidence(email, analysis);

    unreadEvidence(email, analysis);

    subjectEvidence(email, analysis);

    threadEvidence(email, analysis);

    senderEvidence(
        email,
        analysis,
        senderStats
    );

    if (analysis.score >= 60) {

        analysis.confidence = "high";
        analysis.status = "candidate";

    } else if (analysis.score >= 30) {

        analysis.confidence = "medium";
        analysis.status = "review";

    } else {

        analysis.confidence = "low";
        analysis.status = "safe";

    }

    return analysis;

};

module.exports = analyzeEmail;