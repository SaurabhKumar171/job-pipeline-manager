require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Job = require("./models/Job");

const app = express();
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

const STEP_RULES = {
  FIND_REFERRER: { next: "MESSAGE_RECRUITER", addDays: 2 },
  MESSAGE_RECRUITER: { next: "MESSAGE_HM", addDays: 2 },
  MESSAGE_HM: { next: "FINAL_FOLLOWUP", addDays: 5 },
  FINAL_FOLLOWUP: { next: "INTERVIEWING", addDays: 3 },
};

// Helper to skip weekends
function addBusinessDays(date, daysToAdd) {
  let result = new Date(date);
  let added = 0;
  while (added < daysToAdd) {
    result.setDate(result.getDate() + 1);
    if (result.getDay() !== 0 && result.getDay() !== 6) {
      // Skip Sunday & Saturday
      added++;
    }
  }
  return result;
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

app.get("/api/jobs", async (req, res) => {
  const jobs = await Job.find().sort({ nextActionDate: 1 });
  res.json(jobs);
});

app.post("/api/jobs", async (req, res) => {
  const job = new Job(req.body);
  await job.save();
  res.json(job);
});

// Update specific fields (Edit mode)
app.put("/api/jobs/:id", async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json(job);
});

app.put("/api/jobs/:id/advance", async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).send("Not found");

  const rule = STEP_RULES[job.currentStep];
  if (rule) {
    job.currentStep = rule.next;
    job.nextActionDate = addBusinessDays(new Date(), rule.addDays);
  }
  await job.save();
  res.json(job);
});

app.put("/api/jobs/:id/status", async (req, res) => {
  const { status } = req.body;
  const job = await Job.findByIdAndUpdate(
    req.params.id,
    { currentStep: status },
    { new: true },
  );
  res.json(job);
});

// Delete job
app.delete("/api/jobs/:id", async (req, res) => {
  await Job.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
