import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "motion/react";
import { MultipleCrossCancelIcon, RefreshIcon } from "./icons";
import { createProject } from "../services/projectService";
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from "../utils/motion";

const CreateProjectModal = ({ isOpen, onClose, onCreated }) => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !creating) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, creating, onClose]);

  const handleClose = () => {
    if (creating) return;
    setError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setError("");
    try {
      const res = await createProject({
        name: name.trim(),
        description: description.trim(),
      });
      const created = res?.data?.project || res?.data;
      setName("");
      setDescription("");
      onClose();
      if (onCreated) await onCreated(created);
      if (created?._id) navigate(`/projects/${created._id}`);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create project");
    } finally {
      setCreating(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Motion.div
          {...MODAL_BACKDROP_MOTION}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4 backdrop-blur-[1px]"
          onClick={(e) => e.target === e.currentTarget && handleClose()}
        >
          <Motion.section
            {...MODAL_PANEL_MOTION}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-project-title"
            className="w-full max-w-md overflow-hidden rounded-xl border border-[#ebebeb] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.10)]"
          >
        <div className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
          <h2
            id="create-project-title"
            className="text-sm font-semibold text-[#171717]"
          >
            New Project
          </h2>
          <button
            type="button"
            disabled={creating}
            onClick={handleClose}
            className="rounded-md p-1 text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717] disabled:opacity-50"
            aria-label="Close create project dialog"
          >
            <MultipleCrossCancelIcon className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && <p className="text-xs text-[#ee0000]">{error}</p>}
          <div>
            <label
              htmlFor="new-proj-name"
              className="mb-1.5 block text-sm font-medium text-[#171717]"
            >
              Project name
            </label>
            <input
              id="new-proj-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Backend API Redesign"
              className="h-9 w-full rounded-md border border-[#ebebeb] bg-white px-3 text-sm text-[#171717] placeholder:text-[#a1a1a1] transition-colors focus:border-[#171717] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="new-proj-desc"
              className="mb-1.5 block text-sm font-medium text-[#171717]"
            >
              Description{" "}
              <span className="font-normal text-[#8f8f8f]">(optional)</span>
            </label>
            <textarea
              id="new-proj-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this project about?"
              className="w-full resize-none rounded-md border border-[#ebebeb] bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#a1a1a1] transition-colors focus:border-[#171717] focus:outline-none"
            />
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={creating || !name.trim()}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[#171717] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#4d4d4d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creating && (
                <RefreshIcon className="h-3.5 w-3.5 animate-spin" aria-hidden />
              )}
              Create Project
            </button>
            <button
              type="button"
              disabled={creating}
              onClick={handleClose}
              className="inline-flex h-9 items-center rounded-md border border-[#ebebeb] bg-white px-3.5 text-sm font-medium text-[#171717] transition-colors hover:bg-[#fafafa] disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </Motion.section>
    </Motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreateProjectModal;
