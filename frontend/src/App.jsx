import { useState, useEffect } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import Dashboard from "./components/Dashboard";
import Pipeline from "./components/Pipeline";
import AddJobModal from "./components/AddJobModal";
import {
  Plus,
  Sun,
  Moon,
  LayoutGrid,
  Kanban,
  List,
  BriefcaseBusiness,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001/api/jobs";

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState("ACTIVE");
  const [viewMode, setViewMode] = useState("GRID");
  const [isDarkMode, setIsDarkMode] = useState(false); // Google defaults to light usually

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

  const fetchJobs = async () => {
    try {
      const { data } = await axios.get(API_URL);
      setJobs(data);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleAddJob = async (jobData) => {
    await axios.post(API_URL, jobData);
    fetchJobs();
    setIsModalOpen(false);
  };

  // ... (keep handleAdvanceStep and handleTerminalStatus exactly as they were)
  const handleAdvanceStep = async (id) => {
    await axios.put(`${API_URL}/${id}/advance`);
    fetchJobs();
  };
  const handleTerminalStatus = async (id, status) => {
    await axios.put(`${API_URL}/${id}/status`, { status });
    fetchJobs();
  };

  const terminalStates = ["INTERVIEWING", "REJECTED", "GHOSTED", "CLOSED"];
  const activeJobs = jobs.filter(
    (j) => !terminalStates.includes(j.currentStep),
  );
  const terminalJobs = jobs.filter((j) =>
    terminalStates.includes(j.currentStep),
  );

  return (
    <div className="min-h-screen w-full bg-background text-text-primary transition-colors duration-300">
      {/* Google-Style Header Bar */}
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
            title="Toggle Theme"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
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

      <div className="p-6 max-w-[1400px] mx-auto">
        <Dashboard jobs={activeJobs} />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-8 mb-6 gap-4">
          {/* Google Keep style Tabs */}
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

          {/* View Toggles */}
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

        <Pipeline
          jobs={filter === "ACTIVE" ? activeJobs : terminalJobs}
          onAdvance={handleAdvanceStep}
          onMarkTerminal={handleTerminalStatus}
          isTerminalView={filter === "TERMINAL"}
          viewMode={viewMode}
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
    </div>
  );
}
