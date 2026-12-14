export default function SectionHead({ n, label, title, children, center = false }: { n: string; label: string; title: React.ReactNode; children?: React.ReactNode; center?: boolean }) {
  return (
    <div className={`mb-8 grid gap-4 md:mb-16 md:gap-6 ${center ? "justify-items-center text-center" : "md:grid-cols-[1fr_1fr] md:items-end"}`}>
      <div>
        <p className="eyebrow mb-4">
          {n} — {label}
        </p>
        <h2 className="h-section">{title}</h2>
      </div>
      {children ? <div className="max-w-md text-muted md:justify-self-end">{children}</div> : null}
    </div>
  );
}
