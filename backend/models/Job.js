const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  roleTitle: { type: String, required: true },
  jobUrl: { type: String },
  contacts: {
    referrerName: { type: String, default: "" },
    recruiterName: { type: String, default: "" },
    hmName: { type: String, default: "" },
  },
  currentStep: {
    type: String,
    enum: [
      "FIND_REFERRER",
      "MESSAGE_RECRUITER",
      "MESSAGE_HM",
      "FINAL_FOLLOWUP",
      "INTERVIEWING",
      "REJECTED",
      "GHOSTED",
      "CLOSED",
    ],
    default: "FIND_REFERRER",
  },
  dateAdded: { type: Date, default: Date.now },
  nextActionDate: { type: Date, default: Date.now }, // Defaults to today for step 1
  notes: { type: String, default: "" },
});

module.exports = mongoose.model("Job", JobSchema);
