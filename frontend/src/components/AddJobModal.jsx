import { useState } from "react";
import { motion } from "framer-motion";

export default function AddJobModal({ onClose, onSave }) {
  const [formData, setFormData] = useState({
    companyName: "",
    roleTitle: "",
    jobUrl: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-text-primary/40 dark:bg-black/60"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative bg-background rounded-[28px] w-full max-w-sm p-6 shadow-2xl z-10"
      >
        <h2 className="text-[22px] font-normal mb-6 text-text-primary">
          Add application
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="relative">
            <input
              required
              autoFocus
              type="text"
              placeholder="Company Name"
              className="w-full bg-surface border border-border rounded-md px-4 py-3 text-text-primary outline-none focus:border-primary focus:border-b-2 transition-all"
              value={formData.companyName}
              onChange={(e) =>
                setFormData({ ...formData, companyName: e.target.value })
              }
            />
          </div>
          <div className="relative">
            <input
              required
              type="text"
              placeholder="Role Title"
              className="w-full bg-surface border border-border rounded-md px-4 py-3 text-text-primary outline-none focus:border-primary focus:border-b-2 transition-all"
              value={formData.roleTitle}
              onChange={(e) =>
                setFormData({ ...formData, roleTitle: e.target.value })
              }
            />
          </div>
          <div className="relative">
            <input
              type="url"
              placeholder="Job URL (optional)"
              className="w-full bg-surface border border-border rounded-md px-4 py-3 text-text-primary outline-none focus:border-primary focus:border-b-2 transition-all"
              value={formData.jobUrl}
              onChange={(e) =>
                setFormData({ ...formData, jobUrl: e.target.value })
              }
            />
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 text-text-primary font-medium hover:bg-surface rounded-full transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-primary text-white font-medium hover:bg-primary-hover rounded-full transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
