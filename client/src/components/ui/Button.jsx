const VARIANTS = {
  primary: "bg-primary text-white",
  secondary: "bg-transparent text-text ring-1 ring-text/20 hover:ring-text hover:bg-text/5",
  ghost: "bg-transparent text-text hover:bg-text/5",
  danger: "bg-danger text-white hover:opacity-90",
};

const SIZES = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-base",
};

export default function Button({ variant = "primary", size = "md", loading = false, className = "", children, disabled, ...rest }) {
  const primary = variant === "primary";
  return (
    <button
      disabled={disabled || loading}
      className={`group relative isolate inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full font-medium tracking-tight transition-colors duration-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {primary && (
        <span aria-hidden="true" className="absolute inset-0 -z-10 origin-left scale-x-0 bg-text transition-transform duration-500 ease-out group-hover:scale-x-100" />
      )}
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}
      <span className={`flex items-center gap-2 transition-colors duration-500 ${primary ? "group-hover:text-bg" : ""}`}>{children}</span>
    </button>
  );
}
