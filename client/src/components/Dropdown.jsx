import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion as Motion } from "motion/react";
import { ChevronDownIcon } from "./icons";
import { DROPDOWN_MOTION } from "../utils/motion";

const Dropdown = ({
  id,
  value,
  onChange,
  onBlur,
  options,
  placeholder = "Select an option",
  disabled = false,
  align = "left",
  ariaLabel,
  ariaInvalid,
  ariaDescribedBy,
  className = "",
  buttonClassName = "",
  menuClassName = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const wasOpenRef = useRef(false);

  const selectedOption = options.find((option) => option.value === value);
  const hasDots = options.some((option) => Boolean(option.dotClass));

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (onBlur) onBlur();
    }
  }, [isOpen, onBlur]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutsideClick = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className={`relative ${isOpen ? "z-30" : ""} ${className}`}
    >
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 text-left transition-colors focus:outline-none focus:ring-0 disabled:cursor-not-allowed ${buttonClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selectedOption?.dotClass && (
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${selectedOption.dotClass}`}
            />
          )}
          <span
            className={`truncate ${selectedOption ? "" : "text-[#a1a1a1]"}`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        {!disabled && (
          <ChevronDownIcon
            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
              isOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <Motion.div
            {...DROPDOWN_MOTION}
            role="listbox"
            aria-label={ariaLabel || placeholder}
            className={`absolute top-full z-30 mt-2 max-h-60 min-w-full overflow-y-auto rounded-xl border border-[#ebebeb] bg-white p-1 shadow-[0_8px_24px_rgba(0,0,0,0.08)] ${
              align === "right" ? "right-0" : "left-0"
            } ${menuClassName}`}
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={String(option.value)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(option.value)}
                  className={`flex w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-[#f2f2f2] ${
                    isSelected
                      ? "bg-[#fafafa] font-medium text-[#171717]"
                      : "text-[#171717]"
                  }`}
                >
                  {hasDots && (
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        option.dotClass || "bg-transparent"
                      }`}
                    />
                  )}
                  <span className="truncate">{option.label}</span>
                </button>
              );
            })}
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dropdown;
