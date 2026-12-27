import { useCallback, useEffect, useState } from "react";
import {
  AlertCircleIcon,
  DeleteDustbin01Icon,
  PencilEditIcon,
  PlusIcon,
} from "../icons";
import {
  getCachedNotes,
  getNotes,
  createNote,
  updateNote,
  deleteNote,
} from "../../services/noteService";
import { NotesTabSkeleton } from "../Skeletons";
import ConfirmDialog from "../ConfirmDialog";
import { ActionBtn, Textarea } from "./shared";
import toast from "../../utils/toast.js";

const NotesTab = ({ projectId, userRole }) => {
  const cachedNotes = getCachedNotes(projectId);
  const [notes, setNotes] = useState(() => cachedNotes || []);
  const [loading, setLoading] = useState(() => cachedNotes === null);
  const [error, setError] = useState("");
  const [editingNote, setEditingNote] = useState(null); // null | { _id, content } | 'new'
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const isAdmin = userRole === "admin";

  const loadNotes = useCallback(async (force = false) => {
    try {
      const res = await getNotes(projectId, { force });
      setNotes(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setError("Unable to load notes");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    let active = true;
    getNotes(projectId)
      .then((response) => {
        if (active)
          setNotes(Array.isArray(response?.data) ? response.data : []);
      })
      .catch(() => {
        if (active) setError("Unable to load notes");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  const handleSave = async () => {
    if (!draft.trim()) return;
    setSubmitting(true);
    try {
      if (editingNote === "new") {
        await createNote(projectId, { content: draft.trim() });
      } else {
        await updateNote(projectId, editingNote._id, { content: draft.trim() });
      }
      setEditingNote(null);
      setDraft("");
      await loadNotes(true);
      toast.success(editingNote === "new" ? "Note created" : "Note updated");
    } catch {
      toast.error("Failed to save note");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!noteToDelete) return;
    setDeleting(true);
    try {
      await deleteNote(projectId, noteToDelete._id);
      setNotes((prev) => prev.filter((n) => n._id !== noteToDelete._id));
      setNoteToDelete(null);
      toast.success("Note deleted");
    } catch {
      toast.error("Failed to delete note");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <NotesTabSkeleton />;

  return (
    <div>
      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-[#fecaca] bg-[#fff5f5] px-3 py-2 text-xs text-[#c50000]">
          <AlertCircleIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </div>
      )}

      {isAdmin && editingNote === null && (
        <div className="mb-4">
          <ActionBtn
            onClick={() => {
              setEditingNote("new");
              setDraft("");
            }}
          >
            <PlusIcon className="h-3.5 w-3.5" aria-hidden />
            New Note
          </ActionBtn>
        </div>
      )}

      {/* Edit/Create form */}
      {editingNote !== null && (
        <div className="mb-4 rounded-md border border-[#ebebeb] bg-white p-4 space-y-3">
          <p className="text-sm font-semibold text-[#171717]">
            {editingNote === "new" ? "New Note" : "Edit Note"}
          </p>
          <Textarea
            id="note-draft"
            placeholder="Write your note..."
            rows={5}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="flex gap-2">
            <ActionBtn loading={submitting} onClick={handleSave}>
              Save
            </ActionBtn>
            <ActionBtn
              variant="secondary"
              onClick={() => {
                setEditingNote(null);
                setDraft("");
              }}
            >
              Cancel
            </ActionBtn>
          </div>
        </div>
      )}

      {notes.length === 0 && editingNote === null ? (
        <div className="rounded-md border border-[#ebebeb] bg-white px-4 py-10 text-center">
          <p className="text-sm font-medium text-[#171717]">No notes yet</p>
          <p className="mt-1 text-xs text-[#8f8f8f]">
            {isAdmin
              ? "Add the first project note."
              : "Notes will appear here once created by an admin."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => (
            <div
              key={note._id}
              className="rounded-md border border-[#ebebeb] bg-white p-4"
            >
              <p className="text-sm text-[#4d4d4d] leading-relaxed whitespace-pre-wrap">
                {note.content}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-xs text-[#8f8f8f]">
                  {note.createdBy?.fullName || note.createdBy?.username}
                  {note.updatedAt &&
                    note.updatedAt !== note.createdAt &&
                    " · edited"}
                </p>
                {isAdmin && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNote(note);
                        setDraft(note.content);
                      }}
                      aria-label="Edit note"
                      title="Edit note"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ebebeb] bg-gray-100/50 text-[#171717] transition-colors hover:border-[#171717] hover:text-[#171717] cursor-pointer"
                    >
                      <PencilEditIcon className="h-4 w-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => setNoteToDelete(note)}
                      aria-label="Delete note"
                      title="Delete note"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ffdada] text-[#ff2d3d] transition-colors hover:bg-[#fff5f5] hover:border-[#ffb8b8] cursor-pointer"
                    >
                      <DeleteDustbin01Icon className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(noteToDelete)}
        title="Delete note"
        message="Are you sure you want to delete this note? This action cannot be undone."
        confirmLabel="Delete"
        loadingLabel="Deleting..."
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setNoteToDelete(null)}
      />
    </div>
  );
};

export default NotesTab;
