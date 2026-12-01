import type { Profile } from "@prisma/client";

export function socialLinks(p: Profile) {
  return [
    { label: "Email", href: p.email ? `mailto:${p.email}` : "" },
    { label: "LinkedIn", href: p.linkedin },
    { label: "GitHub", href: p.github },
    { label: "Instagram", href: p.instagram },
  ].filter((l) => l.href);
}

export default function Footer({ p }: { p: Profile }) {
  return (
    <footer className="border-t border-line py-10">
      <div className="wrap flex flex-col gap-4 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {p.name}
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {socialLinks(p).map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noreferrer" className="link-draw inline-flex min-h-11 items-center hover:text-ink">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
