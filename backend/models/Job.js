const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  companyName: { type: String, required: true },
  roleTitle: { type: String, required: true },
  jobUrl: { type: String, default: "" },
  contacts: {
    referrerName: { type: String, default: "" },
    referrerUrl: { type: String, default: "" },
    recruiterName: { type: String, default: "" },
    recruiterUrl: { type: String, default: "" },
    hmName: { type: String, default: "" },
    hmUrl: { type: String, default: "" },
  },
  currentStep: {
    type: String,
    enum: [
      "FIND_REFERRER",
      "MESSAGE_RECRUITER",
      "MESSAGE_HM",
      "FINAL_FOLLOWUP",
      "INTERVIEWING",
      "OFFER",
      "REJECTED",
      "GHOSTED",
      "CLOSED",
    ],
    default: "FIND_REFERRER",
  },
  dateAdded: { type: Date, default: Date.now },
  nextActionDate: { type: Date, default: Date.now },
  notes: { type: String, default: "" }, // New
});

module.exports = mongoose.model("Job", JobSchema);
