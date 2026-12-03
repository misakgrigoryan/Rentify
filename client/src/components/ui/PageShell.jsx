import Reveal from "./Reveal.jsx";

// Shared page wrapper: large title, muted subtitle, then the page content
export default function PageShell({ title, subtitle, children }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24 pt-12 md:pt-20">
      <Reveal>
        <h1 className="text-4xl font-medium leading-[1.05] tracking-[-0.035em] md:text-6xl">{title}</h1>
      </Reveal>
      {subtitle && (
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{subtitle}</p>
        </Reveal>
      )}
      <Reveal delay={0.2} className="mt-12">
        {children}
      </Reveal>
    </section>
  );
}
