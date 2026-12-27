import { useState } from "react";
import {
  FileIcon,
  LinkSlantIcon,
  MultipleCrossCancelIcon,
} from "../../icons";
import Dropdown from "../../Dropdown";
import { ActionBtn, Input, Textarea } from "../shared";
import { MAX_ATTACHMENT_SIZE, formatFileSize } from "./taskHelpers";

const INITIAL_TASK = {
  title: "",
  description: "",
  assignedTo: "",
};

const NewTaskForm = ({ members, submitting, onSubmit, onCancel }) => {
  const [form, setForm] = useState(INITIAL_TASK);
  const [attachments, setAttachments] = useState([]);
  const [attachmentError, setAttachmentError] = useState("");

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const validFiles = [];
    const oversizedFiles = [];
    for (const file of selectedFiles) {
      if (file.size > MAX_ATTACHMENT_SIZE) {
        oversizedFiles.push(file.name);
      } else {
        validFiles.push(file);
      }
    }

    setAttachmentError(
      oversizedFiles.length > 0
        ? `Skipped files larger than 1 MB: ${oversizedFiles.join(", ")}`
        : "",
    );

    if (validFiles.length > 0) {
      setAttachments((prev) => [...prev, ...validFiles]);
    }
    e.target.value = "";
  };

  const handleRemoveFile = (removeIndex) => {
    setAttachments((prev) => prev.filter((_, index) => index !== removeIndex));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const created = await onSubmit(form, attachments);
    if (created) {
      setForm(INITIAL_TASK);
      setAttachments([]);
      setAttachmentError("");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-md border border-[#ebebeb] bg-white p-4"
    >
      <p className="text-sm font-semibold text-[#171717]">New Task</p>
      <Input
        id="new-task-title"
        placeholder="Task title"
        value={form.title}
        onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
        required
      />
      <Textarea
        id="new-task-desc"
        placeholder="Description (optional)"
        rows={2}
        value={form.description}
        onChange={(e) =>
          setForm((p) => ({ ...p, description: e.target.value }))
        }
      />
      <div>
        <label
          htmlFor="new-task-assignee"
          className="mb-1.5 block text-sm font-medium text-[#171717]"
        >
          Assign to
        </label>
        <Dropdown
          id="new-task-assignee"
          value={form.assignedTo}
          onChange={(value) => setForm((p) => ({ ...p, assignedTo: value }))}
          options={[
            { value: "", label: "Unassigned" },
            ...members.map((m) => ({
              value: m.user._id,
              label: m.user.fullName || m.user.username,
            })),
          ]}
          ariaLabel="Assign to"
          buttonClassName="h-9 rounded-md border border-[#ebebeb] bg-white px-3 text-sm text-[#171717] hover:border-[#d9d9d9]"
        />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="new-task-attachments"
            className="block text-sm font-medium text-[#171717]"
          >
            Attachments{" "}
            <span className="font-normal text-[#8f8f8f]">(optional)</span>
          </label>
          <span className="text-xs text-[#8f8f8f]">Max 1 MB per file</span>
        </div>
        <label
          htmlFor="new-task-attachments"
          className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-[#d9d9d9] bg-[#fafafa] px-3.5 py-2.5 text-sm text-[#4d4d4d] transition-colors hover:border-[#171717] hover:text-[#171717]"
        >
          <LinkSlantIcon className="h-4 w-4 shrink-0" aria-hidden />
          <span>Choose files to attach</span>
        </label>
        <input
          id="new-task-attachments"
          type="file"
          multiple
          onChange={handleFileSelect}
          className="sr-only"
        />
        {attachmentError && (
          <p role="alert" className="mt-1.5 text-xs text-[#ee0000]">
            {attachmentError}
          </p>
        )}
        {attachments.length > 0 && (
          <ul className="mt-2 space-y-1.5">
            {attachments.map((file, index) => (
              <li
                key={`${file.name}-${file.size}-${index}`}
                className="flex items-center gap-2.5 rounded-md border border-[#ebebeb] bg-white px-3 py-2 text-sm"
              >
                <FileIcon
                  className="h-4 w-4 shrink-0 text-[#8f8f8f]"
                  aria-hidden
                />
                <span className="min-w-0 flex-1 truncate text-[#171717]">
                  {file.name}
                </span>
                <span className="shrink-0 font-mono text-xs text-[#8f8f8f]">
                  {formatFileSize(file.size)}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveFile(index)}
                  aria-label={`Remove ${file.name}`}
                  className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#a1a1a1] transition-colors hover:bg-[#fff5f5] hover:text-[#ee0000]"
                >
                  <MultipleCrossCancelIcon
                    className="h-3.5 w-3.5"
                    aria-hidden
                  />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex gap-2 pt-1">
        <ActionBtn type="submit" loading={submitting}>
          Create
        </ActionBtn>
        <ActionBtn variant="secondary" onClick={onCancel}>
          Cancel
        </ActionBtn>
      </div>
    </form>
  );
};

export default NewTaskForm;
