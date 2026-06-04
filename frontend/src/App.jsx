import { useState, useEffect } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { isBefore, isToday, startOfDay } from "date-fns";
import Dashboard from "./components/Dashboard";
import Pipeline from "./components/Pipeline";
import AddJobModal from "./components/AddJobModal";
import JobDrawer from "./components/JobDrawer";
import AuthScreen from "./components/AuthScreen"; // NEW
import {
  Plus,
  Sun,
  Moon,
  LayoutGrid,
  Kanban,
  List,
  BriefcaseBusiness,
  Filter,
  ArrowUpDown,
  LogOut,
} from "lucide-react"; // Added LogOut icon

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const API_URL = apiUrl + "/jobs";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false); // NEW
  const [jobs, setJobs] = useState([]);

  // ... (keep your existing state variables: isModalOpen, filter, viewMode, etc.)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState("ACTIVE");
  const [viewMode, setViewMode] = useState("GRID");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [urgencyFilter, setUrgencyFilter] = useState("ALL");
  const [stepFilter, setStepFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("DATE_ASC");

  // NEW: Check for token on initial load
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      document.documentElement.style.backgroundColor = "#202124";
      document.body.style.backgroundColor = "#202124";
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.style.backgroundColor = "#ffffff";
      document.body.style.backgroundColor = "#ffffff";
    }
  }, [isDarkMode]);

  // Only fetch jobs if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchJobs();
    }
  }, [isAuthenticated]);

  const fetchJobs = async () => {
    try {
      const { data } = await axios.get(API_URL);
      setJobs(data);
    } catch (error) {
      // If unauthorized, token likely expired. Log them out.
      if (error.response?.status === 401) handleLogout();
      console.error("Failed to fetch jobs:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    delete axios.defaults.headers.common["Authorization"];
    setIsAuthenticated(false);
    setJobs([]);
  };

  // ... (keep handleAddJob, handleAdvanceStep, handleTerminalStatus, handleUpdateJob, handleDeleteJob exactly as they are)
  const handleAddJob = async (jobData) => {
    await axios.post(API_URL, jobData);
    fetchJobs();
    setIsModalOpen(false);
  };
  const handleAdvanceStep = async (id) => {
    await axios.put(`${API_URL}/${id}/advance`);
    fetchJobs();
  };
  const handleTerminalStatus = async (id, status) => {
    await axios.put(`${API_URL}/${id}/status`, { status });
    fetchJobs();
  };
  const handleUpdateJob = async (id, updatedData) => {
    await axios.put(`${API_URL}/${id}`, updatedData);
    fetchJobs();
    setSelectedJob(null);
  };
  const handleDeleteJob = async (id) => {
    if (window.confirm("Delete this application?")) {
      await axios.delete(`${API_URL}/${id}`);
      fetchJobs();
      setSelectedJob(null);
    }
  };

  // --- FILTERING LOGIC ---
  const terminalStates = ["REJECTED", "GHOSTED", "CLOSED"];
  const activeJobsRaw = jobs.filter(
    (j) => !terminalStates.includes(j.currentStep),
  );
  const terminalJobsRaw = jobs.filter((j) =>
    terminalStates.includes(j.currentStep),
  );

  let displayedJobs = filter === "ACTIVE" ? activeJobsRaw : terminalJobsRaw;
  if (filter === "ACTIVE" && urgencyFilter === "URGENT") {
    const today = startOfDay(new Date());
    displayedJobs = displayedJobs.filter((j) => {
      const actionDate = startOfDay(new Date(j.nextActionDate));
      return isBefore(actionDate, today) || isToday(actionDate);
    });
  }
  if (stepFilter !== "ALL")
    displayedJobs = displayedJobs.filter((j) => j.currentStep === stepFilter);
  displayedJobs.sort((a, b) =>
    sortBy === "COMPANY_ASC"
      ? a.companyName.localeCompare(b.companyName)
      : new Date(a.nextActionDate) - new Date(b.nextActionDate),
  );

  // ================= RENDER LOGIC ================= //
  if (!isAuthenticated) {
    return <AuthScreen onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen w-full bg-background text-text-primary transition-colors duration-300">
      <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-background sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-full text-primary">
            <BriefcaseBusiness size={24} />
          </div>
          <h1 className="text-[22px] text-text-secondary font-medium tracking-tight">
            Job Tracker
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2.5 rounded-full hover:bg-surface-hover transition-colors text-text-secondary"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <div className="w-px h-6 bg-border mx-1"></div>

          <button
            onClick={handleLogout}
            className="p-2.5 rounded-full hover:bg-danger/10 text-danger transition-colors"
            title="Logout"
          >
            <LogOut size={20} />
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-full font-medium flex items-center gap-2 shadow-sm hover:shadow-md transition-all"
          >
            <Plus size={20} />{" "}
            <span className="hidden sm:inline">New Application</span>
          </button>
        </div>
      </header>

      {/* ... KEEP THE REST OF YOUR APP UI EXACTLY THE SAME (Dashboard, Filters, Pipeline, Modals) ... */}
      {/* PASTE THE REST OF YOUR RETURN STATEMENT HERE */}
      <div className="p-6 max-w-[1400px] mx-auto">
        <Dashboard jobs={activeJobsRaw} onSelectJob={setSelectedJob} />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-8 mb-4 gap-4">
          <div className="flex gap-2">
            <button
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${filter === "ACTIVE" ? "bg-primary/10 text-primary" : "text-text-secondary hover:bg-surface-hover"}`}
              onClick={() => setFilter("ACTIVE")}
            >
              Active Pipeline
            </button>
            <button
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${filter === "TERMINAL" ? "bg-primary/10 text-primary" : "text-text-secondary hover:bg-surface-hover"}`}
              onClick={() => setFilter("TERMINAL")}
            >
              Archived
            </button>
          </div>

          <div className="flex bg-surface rounded-full p-1 border border-border">
            <button
              onClick={() => setViewMode("GRID")}
              className={`p-2 rounded-full transition-all ${viewMode === "GRID" ? "bg-background shadow-sm text-primary" : "text-text-secondary hover:text-text-primary"}`}
            >
              <LayoutGrid size={18} />
            </button>
            <button
              onClick={() => setViewMode("KANBAN")}
              className={`p-2 rounded-full transition-all ${viewMode === "KANBAN" ? "bg-background shadow-sm text-primary" : "text-text-secondary hover:text-text-primary"}`}
            >
              <Kanban size={18} />
            </button>
            <button
              onClick={() => setViewMode("TABLE")}
              className={`p-2 rounded-full transition-all ${viewMode === "TABLE" ? "bg-background shadow-sm text-primary" : "text-text-secondary hover:text-text-primary"}`}
            >
              <List size={18} />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-6 p-3 bg-surface border border-border rounded-2xl">
          <div className="flex items-center gap-2 text-text-secondary pl-2">
            <Filter size={16} />{" "}
            <span className="text-sm font-medium">Filters:</span>
          </div>
          {filter === "ACTIVE" && (
            <select
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value)}
              className="bg-background border border-border text-text-primary text-sm rounded-full px-4 py-1.5 outline-none focus:border-primary cursor-pointer hover:bg-surface-hover transition-colors"
            >
              <option value="ALL">All Deadlines</option>
              <option value="URGENT">⚠️ Action Required (Today/Overdue)</option>
            </select>
          )}
          <select
            value={stepFilter}
            onChange={(e) => setStepFilter(e.target.value)}
            className="bg-background border border-border text-text-primary text-sm rounded-full px-4 py-1.5 outline-none focus:border-primary cursor-pointer hover:bg-surface-hover transition-colors"
          >
            <option value="ALL">All Actions</option>
            <option value="FIND_REFERRER">Find Referrer</option>
            <option value="MESSAGE_RECRUITER">Message Recruiter</option>
            <option value="MESSAGE_HM">Message HM</option>
            <option value="FINAL_FOLLOWUP">Final Follow-up</option>
            <option value="INTERVIEWING">Interviewing</option>
            <option value="OFFER">Offer</option>
          </select>
          <div className="w-px h-6 bg-border mx-2 hidden sm:block"></div>
          <div className="flex items-center gap-2 text-text-secondary">
            <ArrowUpDown size={16} />{" "}
            <span className="text-sm font-medium">Sort:</span>
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-background border border-border text-text-primary text-sm rounded-full px-4 py-1.5 outline-none focus:border-primary cursor-pointer hover:bg-surface-hover transition-colors"
          >
            <option value="DATE_ASC">Due Date (Soonest First)</option>
            <option value="COMPANY_ASC">Company Name (A-Z)</option>
          </select>
        </div>

        <Pipeline
          jobs={displayedJobs}
          onAdvance={handleAdvanceStep}
          onMarkTerminal={handleTerminalStatus}
          onSelectJob={setSelectedJob}
          isTerminalView={filter === "TERMINAL"}
          viewMode={viewMode}
          stepFilter={stepFilter}
        />
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <AddJobModal
            onClose={() => setIsModalOpen(false)}
            onSave={handleAddJob}
          />
        )}
      </AnimatePresence>

      {selectedJob && (
        <JobDrawer
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onUpdate={handleUpdateJob}
          onDelete={handleDeleteJob}
        />
      )}
    </div>
  );
}
