require("dotenv").config(); // Load environment variables first

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(
  cors({
    origin: "http://localhost:5173", // Your Vite frontend URL
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], // Methods allowed
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);
app.use(express.json());

// Step logic definitions
const STEP_RULES = {
  FIND_REFERRER: { next: "MESSAGE_RECRUITER", addDays: 2 },
  MESSAGE_RECRUITER: { next: "MESSAGE_HM", addDays: 2 },
  MESSAGE_HM: { next: "FINAL_FOLLOWUP", addDays: 5 },
  FINAL_FOLLOWUP: { next: "GHOSTED", addDays: 0 }, // Default terminal state if ignored
};

// Use the connection string from the .env file
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

const Job = require("./models/Job");

// Get all jobs
app.get("/api/jobs", async (req, res) => {
  const jobs = await Job.find().sort({ nextActionDate: 1 });
  res.json(jobs);
});

// Create new job
app.post("/api/jobs", async (req, res) => {
  const job = new Job(req.body);
  // nextActionDate defaults to Date.now() for Step 1
  await job.save();
  res.json(job);
});

// Advance to next step
app.put("/api/jobs/:id/advance", async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).send("Not found");

  const rule = STEP_RULES[job.currentStep];
  if (rule) {
    job.currentStep = rule.next;
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + rule.addDays);
    job.nextActionDate = nextDate;
  }
  await job.save();
  res.json(job);
});

// Update status to terminal (Interviewing, Rejected, etc.)
app.put("/api/jobs/:id/status", async (req, res) => {
  const { status } = req.body;
  const job = await Job.findByIdAndUpdate(
    req.params.id,
    { currentStep: status },
    { returnDocument: "after" },
  );
  res.json(job);
});

// Use the PORT from the .env file, fallback to 5000 if not found
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
