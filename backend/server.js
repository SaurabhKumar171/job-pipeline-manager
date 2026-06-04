require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Job = require("./models/Job");
const User = require("./models/User");
const auth = require("./middleware/auth"); // Import middleware

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

// ================= AUTHENTICATION ROUTES ================= //
app.get("/api/auth/health", (req, res) => {
  return res.status(200).send({
    clientUrl: process.env.CLIENT_URL,
    port: process.env.PORT,
    message: "success",
  });
});

app.post("/api/auth/register", async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: "User already exists" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({ email, password: hashedPassword });
    await user.save();

    const payload = { user: { id: user.id } };
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user: { email: user.email } });
      },
    );
  } catch (err) {
    res.status(500).send("Server error");
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const payload = { user: { id: user.id } };
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user: { email: user.email } });
      },
    );
  } catch (err) {
    res.status(500).send("Server error");
  }
});

app.get("/api/claim-orphaned-jobs", async (req, res) => {
  try {
    const result = await Job.updateMany(
      { userId: { $exists: false } },
      {
        $set: {
          userId: new mongoose.Types.ObjectId("6a215bd2b7797ef46b519a08"),
        },
      },
    );
    res.json({
      success: true,
      message:
        "Successfully assigned your old applications to saurabhkumarjha416@gmail.com!",
      jobsMigratedCount: result.modifiedCount,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= PROTECTED JOB ROUTES ================= //
// Note the `auth` middleware added as the second argument to all routes
// We also use `req.user.id` to ensure users only see/edit their own data

const STEP_RULES = {
  FIND_REFERRER: { next: "MESSAGE_RECRUITER", addDays: 2 },
  MESSAGE_RECRUITER: { next: "MESSAGE_HM", addDays: 2 },
  MESSAGE_HM: { next: "FINAL_FOLLOWUP", addDays: 5 },
  FINAL_FOLLOWUP: { next: "INTERVIEWING", addDays: 3 },
};

function addBusinessDays(date, daysToAdd) {
  let result = new Date(date);
  let added = 0;
  while (added < daysToAdd) {
    result.setDate(result.getDate() + 1);
    if (result.getDay() !== 0 && result.getDay() !== 6) added++;
  }
  return result;
}

// GET jobs for specific user
app.get("/api/jobs", auth, async (req, res) => {
  const jobs = await Job.find({ userId: req.user.id }).sort({
    nextActionDate: 1,
  });
  res.json(jobs);
});

// CREATE job for specific user
app.post("/api/jobs", auth, async (req, res) => {
  const job = new Job({ ...req.body, userId: req.user.id });
  await job.save();
  res.json(job);
});

app.put("/api/jobs/:id", auth, async (req, res) => {
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    req.body,
    { new: true },
  );
  res.json(job);
});

app.put("/api/jobs/:id/advance", auth, async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, userId: req.user.id });
  if (!job) return res.status(404).send("Not found");

  const rule = STEP_RULES[job.currentStep];
  if (rule) {
    job.currentStep = rule.next;
    job.nextActionDate = addBusinessDays(new Date(), rule.addDays);
  }
  await job.save();
  res.json(job);
});

app.put("/api/jobs/:id/status", auth, async (req, res) => {
  const { status } = req.body;
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { currentStep: status },
    { new: true },
  );
  res.json(job);
});

app.delete("/api/jobs/:id", auth, async (req, res) => {
  await Job.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  res.json({ success: true });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
