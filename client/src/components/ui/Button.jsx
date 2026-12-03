const VARIANTS = {
  primary: "bg-primary text-bg hover:bg-primary-hover",
  secondary: "bg-surface text-text ring-1 ring-border hover:bg-bg",
  ghost: "text-text hover:bg-border/50",
  danger: "bg-danger text-white hover:opacity-90",
};

const SIZES = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

export default function Button({ variant = "primary", size = "md", loading = false, className = "", children, disabled, ...rest }) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 active:scale-[0.98] disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}
      {children}
    </button>
  );
}
