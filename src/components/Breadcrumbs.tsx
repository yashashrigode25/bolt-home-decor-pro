export function Breadcrumbs({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <nav className="text-xs text-[#9c8d79] flex items-center gap-1.5 flex-wrap">
      <a href="#/" className="hover:text-[#80634D] transition-colors">
        Home
      </a>
      {trail.map((t, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <span>/</span>
          {t.href ? (
            <a href={t.href} className="hover:text-[#80634D] transition-colors">
              {t.label}
            </a>
          ) : (
            <span className="text-[#80634D]">{t.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
