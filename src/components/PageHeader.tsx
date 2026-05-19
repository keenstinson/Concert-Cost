export function PageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <header className="page-enter space-y-1">
      <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
      <p className="text-sm text-base-content/70">{subtitle}</p>
    </header>
  );
}
