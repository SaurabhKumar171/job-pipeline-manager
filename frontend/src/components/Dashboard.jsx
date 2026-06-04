import { isBefore, isToday, startOfDay } from "date-fns";
import JobCard from "./JobCard";
import { motion, AnimatePresence } from "framer-motion";
import { Clock } from "lucide-react";

export default function Dashboard({ jobs }) {
  const today = startOfDay(new Date());

  const dueTodayOrOverdue = jobs.filter((job) => {
    const actionDate = startOfDay(new Date(job.nextActionDate));
    return isBefore(actionDate, today) || isToday(actionDate);
  });

  if (dueTodayOrOverdue.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-surface rounded-2xl p-6 border border-border"
    >
      <h2 className="text-text-primary font-medium text-lg mb-4 flex items-center gap-2">
        <Clock size={20} className="text-danger" />
        Priority Actions
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatePresence>
          {dueTodayOrOverdue.map((job) => (
            <JobCard key={job._id} job={job} compact />
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
