// Small monospace index and label, used above every section heading
export default function SectionLabel({ index, children }) {
  return (
    <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-muted">
      {index && <span className="text-text">{index}</span>}
      <span className="h-px w-8 bg-border" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
