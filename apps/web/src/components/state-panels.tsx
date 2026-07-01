type StatePanelProps = {
  title: string;
  description: string;
  action?: React.ReactNode;
};

export function EmptyState({ title, description, action }: StatePanelProps) {
  return (
    <section className="rounded-md border border-dashed border-[var(--border)] bg-[var(--surface)] p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </section>
  );
}

export function LoadingState({ title, description }: StatePanelProps) {
  return (
    <section aria-live="polite" className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="h-2 w-28 rounded-full bg-[var(--primary)]" />
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{description}</p>
    </section>
  );
}

export function ErrorState({ title, description, action }: StatePanelProps) {
  return (
    <section role="alert" className="rounded-md border border-[#f3c78a] bg-[#fff8ed] p-6">
      <h2 className="text-lg font-semibold text-[var(--warning)]">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#7a4b13]">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </section>
  );
}
