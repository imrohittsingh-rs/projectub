import { CheckTickCircleSolidIcon } from "./icons";

const PasswordChecklist = ({
  id,
  checks,
  lengthLabel = "8 characters",
  className = "mt-2.5 space-y-1.5 rounded-md border border-[#ebebeb] bg-[#fafafa] p-2.5 text-xs text-[#4d4d4d]",
}) => {
  const requirements = [
    ["length", lengthLabel],
    ["uppercase", "Uppercase letter"],
    ["lowercase", "Lowercase letter"],
    ["number", "Number"],
    ["special", "Special character"],
  ];

  return (
    <div id={id} className={className}>
      {requirements.map(([key, label]) => (
        <div key={key} className="flex items-center gap-1.5">
          <CheckTickCircleSolidIcon
            aria-hidden="true"
            className={`h-3.5 w-3.5 shrink-0 transition-colors ${
              checks[key] ? "text-emerald-500" : "text-gray-300"
            }`}
          />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
};

export default PasswordChecklist;
