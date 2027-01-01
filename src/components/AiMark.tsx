export function AiMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Crisp monoline compass-spark mark */}
      <path
        d="M12 3.2C12.7 8.4 15.6 11.3 20.8 12C15.6 12.7 12.7 15.6 12 20.8C11.3 15.6 8.4 12.7 3.2 12C8.4 11.3 11.3 8.4 12 3.2Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}
