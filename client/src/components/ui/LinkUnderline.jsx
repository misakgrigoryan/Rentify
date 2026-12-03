// Text link with an underline that sweeps in from the left on hover
export default function LinkUnderline({ children, className = "", ...rest }) {
  return (
    <span className={`group relative inline-block ${className}`}>
      {children}
      <span aria-hidden="true" className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-500 ease-out group-hover:scale-x-100" />
    </span>
  );
}
