import { formatDistanceToNow, isBefore, isToday, startOfDay } from "date-fns";
import { Building, ExternalLink, ArrowRight, Check } from "lucide-react";
import { motion } from "framer-motion";

const STEP_LABELS = {
  FIND_REFERRER: "Find Referrer",
  MESSAGE_RECRUITER: "Msg Recruiter",
  MESSAGE_HM: "Msg Hiring Mgr",
  FINAL_FOLLOWUP: "Final Follow-up",
  INTERVIEWING: "Interviewing 🎉",
  OFFER: "Offer! 🏆",
  REJECTED: "Rejected",
  GHOSTED: "Ghosted",
  CLOSED: "Closed",
};

export default function JobCard({
  job,
  onAdvance,
  onMarkTerminal,
  onClick,
  isTerminalView,
  compact,
}) {
  const actionDate = startOfDay(new Date(job.nextActionDate));
  const today = startOfDay(new Date());

  let urgencyColor = "text-text-secondary";
  let statusBadge = "bg-surface-hover text-text-secondary";

  if (!isTerminalView) {
    if (isBefore(actionDate, today)) {
      urgencyColor = "text-danger font-medium";
      statusBadge = "bg-danger/10 text-danger";
    } else if (isToday(actionDate)) {
      urgencyColor = "text-warning font-medium";
      statusBadge = "bg-warning/10 text-warning-700 dark:text-warning";
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      onClick={onClick}
      className="p-4 rounded-xl border border-border bg-background flex flex-col gap-3 transition-shadow hover:shadow-card-hover group cursor-pointer"
    >
      <div className="flex justify-between items-start">
        <div className="truncate pr-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-hover flex items-center justify-center text-text-muted flex-shrink-0">
            <Building size={20} />
          </div>
          <div className="truncate">
            <h3 className="font-medium text-base text-text-primary truncate">
              {job.companyName}
            </h3>
            <p className="text-text-secondary text-sm truncate">
              {job.roleTitle}
            </p>
          </div>
        </div>
        {job.jobUrl && (
          <a
            href={job.jobUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()} // Stop click from opening drawer
            className="text-text-muted hover:text-primary p-2 hover:bg-surface rounded-full transition-colors flex-shrink-0"
          >
            <ExternalLink size={18} />
          </a>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between">
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusBadge}`}
        >
          {STEP_LABELS[job.currentStep]}
        </span>
        {!isTerminalView && (
          <span className={`text-xs ${urgencyColor}`}>
            {isToday(actionDate)
              ? "Due today"
              : `Due ${formatDistanceToNow(actionDate, { addSuffix: true })}`}
          </span>
        )}
      </div>

      {!compact && !isTerminalView && (
        <div className="mt-2 pt-3 border-t border-border flex flex-col gap-2">
          {job.currentStep !== "FINAL_FOLLOWUP" ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAdvance();
              }}
              className="w-full text-primary hover:bg-primary/10 py-2 rounded-full text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              Advance Step <ArrowRight size={16} />
            </button>
          ) : (
            <button
              disabled
              className="w-full text-text-muted py-2 rounded-full text-sm font-medium flex items-center justify-center gap-2"
            >
              <Check size={16} /> Final Step Reached
            </button>
          )}

          <div className="flex gap-1 mt-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMarkTerminal("INTERVIEWING");
              }}
              className="flex-1 text-xs font-medium py-2 text-text-secondary hover:bg-primary/10 hover:text-primary rounded-full transition-colors"
            >
              Interview
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMarkTerminal("OFFER");
              }}
              className="flex-1 text-xs font-medium py-2 text-text-secondary hover:bg-success/10 hover:text-success rounded-full transition-colors"
            >
              Offer
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMarkTerminal("REJECTED");
              }}
              className="flex-1 text-xs font-medium py-2 text-text-secondary hover:bg-danger/10 hover:text-danger rounded-full transition-colors"
            >
              Reject
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
