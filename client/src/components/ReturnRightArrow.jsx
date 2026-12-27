const ReturnRightArrow = ({ className = "h-3.5 w-3.5", ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path d="M5 5v6a4 4 0 0 0 4 4h10" />
    <path d="m15 11 4 4-4 4" />
  </svg>
);

export default ReturnRightArrow;
