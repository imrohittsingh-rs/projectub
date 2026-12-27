import { FileIcon } from "../../icons";
import { formatFileSize, getAttachmentLabel } from "./taskHelpers";

const TaskAttachments = ({ attachments }) => {
  if (!attachments || attachments.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-[#e2e2e2] bg-[#fafafa] px-4 py-6 text-center text-sm text-[#8f8f8f]">
        No attachments added to this task.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {attachments.map((attachment, index) => {
        const isImage = attachment?.mimetype?.startsWith("image/");
        const label = getAttachmentLabel(attachment, index);

        return (
          <a
            key={attachment._id || attachment.url || index}
            href={attachment.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-w-0 items-center gap-3 rounded-lg border border-[#ebebeb] bg-white p-3 transition-colors hover:border-[#d9d9d9] hover:bg-[#fafafa]"
          >
            {isImage ? (
              <img
                src={attachment.url}
                alt={label}
                className="h-10 w-10 shrink-0 rounded-md border border-[#ebebeb] object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#ebebeb] bg-[#fafafa] text-[#8f8f8f]">
                <FileIcon className="h-4 w-4" aria-hidden />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-[#171717]">
                {label}
              </span>
              <span className="block font-mono text-xs text-[#8f8f8f]">
                {formatFileSize(attachment.size)}
              </span>
            </span>
          </a>
        );
      })}
    </div>
  );
};

export default TaskAttachments;
