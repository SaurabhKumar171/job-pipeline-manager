import JobCard from "./JobCard";
import { formatDistanceToNow, isToday, startOfDay } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

const STEP_LABELS = {
  FIND_REFERRER: "Find Referrer",
  MESSAGE_RECRUITER: "Message Recruiter",
  MESSAGE_HM: "Message HM",
  FINAL_FOLLOWUP: "Final Follow-up",
  INTERVIEWING: "Interviewing 🎉",
  REJECTED: "Rejected",
  GHOSTED: "Ghosted",
  CLOSED: "Closed",
};

export default function Pipeline({
  jobs,
  onAdvance,
  onMarkTerminal,
  isTerminalView,
  viewMode,
}) {
  if (jobs.length === 0) {
    return (
      <div className="text-text-secondary py-16 flex flex-col items-center justify-center">
        <img
          src="https://ssl.gstatic.com/docs/doclist/images/empty_state_details.png"
          alt="Empty"
          className="w-48 mb-4 opacity-50 dark:opacity-20"
        />
        <p className="font-medium">No items match your filter.</p>
      </div>
    );
  }

  if (viewMode === "TABLE") {
    return (
      <div className="overflow-x-auto border border-border rounded-xl bg-background">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-text-secondary font-medium">
            <tr>
              <th className="p-4 font-normal">Company & Role</th>
              <th className="p-4 font-normal">Status</th>
              <th className="p-4 font-normal">Next Action</th>
              {!isTerminalView && (
                <th className="p-4 font-normal text-right">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <AnimatePresence>
              {jobs.map((job) => (
                <motion.tr
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  key={job._id}
                  className="hover:bg-surface-hover transition-colors"
                >
                  <td className="p-4">
                    <div className="font-medium text-text-primary">
                      {job.companyName}
                    </div>
                    <div className="text-text-secondary mt-0.5">
                      {job.roleTitle}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-surface border border-border text-text-primary">
                      {STEP_LABELS[job.currentStep]}
                    </span>
                  </td>
                  <td className="p-4 text-text-secondary">
                    {isToday(startOfDay(new Date(job.nextActionDate))) ? (
                      <span className="text-warning font-medium">Today</span>
                    ) : (
                      formatDistanceToNow(new Date(job.nextActionDate), {
                        addSuffix: true,
                      })
                    )}
                  </td>
                  {!isTerminalView && (
                    <td className="p-4 text-right">
                      <button
                        onClick={() => onAdvance(job._id)}
                        className="text-sm font-medium text-primary hover:bg-primary/10 px-4 py-2 rounded-full transition-colors"
                      >
                        Advance
                      </button>
                    </td>
                  )}
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    );
  }

  if (viewMode === "KANBAN" && !isTerminalView) {
    const columns = [
      "FIND_REFERRER",
      "MESSAGE_RECRUITER",
      "MESSAGE_HM",
      "FINAL_FOLLOWUP",
    ];
    return (
      <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
        {columns.map((col) => {
          const colJobs = jobs.filter((j) => j.currentStep === col);
          return (
            <div
              key={col}
              className="min-w-[300px] snap-center flex-1 bg-surface border border-border rounded-2xl p-4 flex flex-col"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium text-sm text-text-secondary uppercase tracking-wide">
                  {STEP_LABELS[col]}
                </h3>
                <span className="text-text-muted text-xs">
                  {colJobs.length}
                </span>
              </div>
              <div className="flex flex-col gap-3">
                <AnimatePresence>
                  {colJobs.map((job) => (
                    <JobCard
                      key={job._id}
                      job={job}
                      onAdvance={() => onAdvance(job._id)}
                      onMarkTerminal={(status) =>
                        onMarkTerminal(job._id, status)
                      }
                      isTerminalView={false}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <motion.div
      layout
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
    >
      <AnimatePresence>
        {jobs.map((job) => (
          <JobCard
            key={job._id}
            job={job}
            onAdvance={() => onAdvance(job._id)}
            onMarkTerminal={(status) => onMarkTerminal(job._id, status)}
            isTerminalView={isTerminalView}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
