import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Save,
  Trash2,
  ExternalLink,
  Calendar,
  Link as LinkIcon,
  Eye,
  Edit3,
} from "lucide-react";
import { format } from "date-fns";

export default function JobDrawer({ job, onClose, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(job);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes("contact-")) {
      const field = name.split("-")[1];
      setFormData({
        ...formData,
        contacts: { ...formData.contacts, [field]: value },
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSave = () => {
    onUpdate(job._id, formData);
    setIsEditing(false); // Switch back to view mode after saving
  };

  const handleCancelEdit = () => {
    setFormData(job); // Reset any unsaved changes
    setIsEditing(false);
  };

  // Helper to render contact blocks in View Mode
  const ContactView = ({ role, name, url }) => {
    if (!name && !url) return null;
    return (
      <div className="bg-background border border-border rounded-lg p-3 flex items-center justify-between group hover:border-border-hover transition-colors">
        <div>
          <p className="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-0.5">
            {role}
          </p>
          <span className="text-sm font-medium text-text-primary">
            {name || "Unnamed Contact"}
          </span>
        </div>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="text-primary hover:bg-primary/10 p-2 rounded-full transition-colors"
          >
            <ExternalLink size={16} />
          </a>
        )}
      </div>
    );
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-text-primary/20 backdrop-blur-[2px]"
        />

        {/* Drawer Panel */}
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="relative w-full max-w-md bg-surface h-full shadow-2xl border-l border-border flex flex-col z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border bg-background">
            {/* The Mode Toggle */}
            <div className="flex bg-surface rounded-full p-1 border border-border">
              <button
                onClick={handleCancelEdit}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${!isEditing ? "bg-background shadow-sm text-primary" : "text-text-secondary hover:text-text-primary"}`}
              >
                <Eye size={16} /> View
              </button>
              <button
                onClick={() => setIsEditing(true)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${isEditing ? "bg-background shadow-sm text-primary" : "text-text-secondary hover:text-text-primary"}`}
              >
                <Edit3 size={16} /> Edit
              </button>
            </div>

            {/* Action Icons */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => onDelete(job._id)}
                className="p-2 text-danger hover:bg-danger/10 rounded-full transition-colors"
                title="Delete"
              >
                <Trash2 size={18} />
              </button>
              <div className="w-px h-5 bg-border mx-1"></div>
              <button
                onClick={onClose}
                className="p-2 text-text-secondary hover:bg-surface rounded-full transition-colors"
                title="Close Drawer"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* ================= VIEW MODE ================= */}
            {!isEditing ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Header Info */}
                <div>
                  <h1 className="text-2xl font-medium text-text-primary mb-1">
                    {job.companyName}
                  </h1>
                  <p className="text-text-secondary text-lg">{job.roleTitle}</p>

                  <div className="flex flex-wrap gap-3 mt-5">
                    {job.jobUrl && (
                      <a
                        href={job.jobUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary bg-primary/10 px-4 py-2 rounded-full hover:bg-primary/20 transition-colors"
                      >
                        <LinkIcon size={16} /> View Job Posting
                      </a>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary bg-background border border-border px-4 py-2 rounded-full shadow-sm">
                      <Calendar size={16} /> Due:{" "}
                      {format(new Date(job.nextActionDate), "MMM do, yyyy")}
                    </span>
                  </div>
                </div>

                {/* Contacts Section */}
                {(job.contacts?.referrerName ||
                  job.contacts?.recruiterName ||
                  job.contacts?.hmName) && (
                  <div>
                    <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-3">
                      Networking Contacts
                    </h3>
                    <div className="grid grid-cols-1 gap-3">
                      <ContactView
                        role="Referrer"
                        name={job.contacts?.referrerName}
                        url={job.contacts?.referrerUrl}
                      />
                      <ContactView
                        role="Recruiter"
                        name={job.contacts?.recruiterName}
                        url={job.contacts?.recruiterUrl}
                      />
                      <ContactView
                        role="Hiring Manager"
                        name={job.contacts?.hmName}
                        url={job.contacts?.hmUrl}
                      />
                    </div>
                  </div>
                )}

                {/* Notes Section */}
                <div>
                  <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-3">
                    Notes & Drafts
                  </h3>
                  <div className="bg-background border border-border rounded-xl p-5 min-h-[150px] whitespace-pre-wrap text-sm text-text-primary shadow-sm leading-relaxed">
                    {job.notes ? (
                      job.notes
                    ) : (
                      <span className="text-text-muted italic">
                        No notes added yet. Toggle 'Edit' to add notes.
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              /* ================= EDIT MODE (Form) ================= */
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6 pb-6"
              >
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest">
                    Core Information
                  </h3>
                  <div>
                    <label className="block text-xs text-text-secondary mb-1 font-medium">
                      Company
                    </label>
                    <input
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      className="w-full bg-background border border-border rounded-md px-3 py-2.5 text-text-primary outline-none focus:border-primary focus:border-b-2 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-text-secondary mb-1 font-medium">
                      Role Title
                    </label>
                    <input
                      name="roleTitle"
                      value={formData.roleTitle}
                      onChange={handleChange}
                      className="w-full bg-background border border-border rounded-md px-3 py-2.5 text-text-primary outline-none focus:border-primary focus:border-b-2 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-text-secondary mb-1 font-medium">
                      Job Posting Link
                    </label>
                    <input
                      name="jobUrl"
                      value={formData.jobUrl}
                      onChange={handleChange}
                      className="w-full bg-background border border-border rounded-md px-3 py-2.5 text-text-primary outline-none focus:border-primary focus:border-b-2 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-text-secondary mb-1 font-medium">
                      Next Action Date
                    </label>
                    <input
                      type="date"
                      name="nextActionDate"
                      value={
                        new Date(formData.nextActionDate)
                          .toISOString()
                          .split("T")[0]
                      }
                      onChange={handleChange}
                      className="w-full bg-background border border-border rounded-md px-3 py-2.5 text-text-primary outline-none focus:border-primary focus:border-b-2 transition-all"
                    />
                  </div>
                </div>

                <hr className="border-border" />

                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest">
                    Networking Contacts
                  </h3>

                  {/* Referrer */}
                  <div className="grid grid-cols-2 gap-3 p-3 bg-background border border-border rounded-lg">
                    <div className="col-span-2 text-xs font-medium text-text-secondary">
                      Referrer
                    </div>
                    <input
                      name="contact-referrerName"
                      value={formData.contacts?.referrerName || ""}
                      onChange={handleChange}
                      className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary"
                      placeholder="Name"
                    />
                    <input
                      name="contact-referrerUrl"
                      value={formData.contacts?.referrerUrl || ""}
                      onChange={handleChange}
                      className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary"
                      placeholder="URL (LinkedIn/Email)"
                    />
                  </div>

                  {/* Recruiter */}
                  <div className="grid grid-cols-2 gap-3 p-3 bg-background border border-border rounded-lg">
                    <div className="col-span-2 text-xs font-medium text-text-secondary">
                      Recruiter
                    </div>
                    <input
                      name="contact-recruiterName"
                      value={formData.contacts?.recruiterName || ""}
                      onChange={handleChange}
                      className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary"
                      placeholder="Name"
                    />
                    <input
                      name="contact-recruiterUrl"
                      value={formData.contacts?.recruiterUrl || ""}
                      onChange={handleChange}
                      className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary"
                      placeholder="URL (LinkedIn/Email)"
                    />
                  </div>

                  {/* Hiring Manager */}
                  <div className="grid grid-cols-2 gap-3 p-3 bg-background border border-border rounded-lg">
                    <div className="col-span-2 text-xs font-medium text-text-secondary">
                      Hiring Manager
                    </div>
                    <input
                      name="contact-hmName"
                      value={formData.contacts?.hmName || ""}
                      onChange={handleChange}
                      className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary"
                      placeholder="Name"
                    />
                    <input
                      name="contact-hmUrl"
                      value={formData.contacts?.hmUrl || ""}
                      onChange={handleChange}
                      className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-primary"
                      placeholder="URL (LinkedIn/Email)"
                    />
                  </div>
                </div>

                <hr className="border-border" />

                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest">
                    Notes & Drafts
                  </h3>
                  <textarea
                    name="notes"
                    value={formData.notes || ""}
                    onChange={handleChange}
                    rows={8}
                    placeholder="Paste job description, email drafts, or interview notes here..."
                    className="w-full bg-background border border-border rounded-xl p-4 text-text-primary outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none shadow-inner"
                  />
                </div>
              </motion.div>
            )}
          </div>

          {/* Footer Actions (Only visible in Edit Mode) */}
          <AnimatePresence>
            {isEditing && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="p-4 border-t border-border bg-background flex justify-end gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]"
              >
                <button
                  onClick={handleCancelEdit}
                  className="px-6 py-2.5 text-sm font-medium text-text-secondary hover:bg-surface-hover rounded-full transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-6 py-2.5 text-sm font-medium bg-primary text-white hover:bg-primary-hover rounded-full transition-colors flex items-center gap-2 shadow-md"
                >
                  <Save size={18} /> Save Changes
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
