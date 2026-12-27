import { useEffect, useId } from "react";
import { AnimatePresence, motion as Motion } from "motion/react";
import { MultipleCrossCancelIcon, RefreshIcon } from "./icons";
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from "../utils/motion";

const ConfirmDialog = ({
  isOpen,
  title,
  message,
  confirmLabel = "Delete",
  loadingLabel,
  loading = false,
  onConfirm,
  onCancel,
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) {
        onCancel();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <Motion.div
          {...MODAL_BACKDROP_MOTION}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4 backdrop-blur-[1px]"
          onClick={(e) => e.target === e.currentTarget && !loading && onCancel()}
        >
          <Motion.section
            {...MODAL_PANEL_MOTION}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="w-full max-w-sm overflow-hidden rounded-xl border border-[#ebebeb] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.10)]"
          >
            <div className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
              <h2 id={titleId} className="text-sm font-semibold text-[#171717]">
                {title}
              </h2>
              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                className="rounded-md p-1 text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717] disabled:opacity-50"
                aria-label={`Close ${title.toLowerCase()} dialog`}
              >
                <MultipleCrossCancelIcon className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <div className="p-5">
              <p className="text-sm leading-5 text-[#4d4d4d]">{message}</p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={onCancel}
                  className="inline-flex h-9 items-center rounded-md border border-[#ebebeb] bg-white px-3.5 text-sm font-medium text-[#171717] transition-colors hover:bg-[#fafafa] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={onConfirm}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[#ee0000] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#c50000] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading && (
                    <RefreshIcon
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden
                    />
                  )}
                  {loading && loadingLabel ? loadingLabel : confirmLabel}
                </button>
              </div>
            </div>
          </Motion.section>
        </Motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDialog;
