export default function SectionHead({ n, label, title, children }: { n: string; label: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-8 grid gap-4 md:mb-16 md:gap-6 md:grid-cols-[1fr_1fr] md:items-end">
      <div>
        <p className="eyebrow mb-4">
          {n} — {label}
        </p>
        <h2 className="font-serif text-[clamp(2rem,4vw,3.25rem)] leading-[1.02]">{title}</h2>
      </div>
      {children ? <div className="max-w-md text-muted md:justify-self-end">{children}</div> : null}
    </div>
  );
}
