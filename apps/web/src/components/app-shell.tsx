import Link from "next/link";
import { appNavigation } from "@/lib/navigation";

type AppShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export function AppShell({ title, subtitle, children }: AppShellProps) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="hidden border-r border-[var(--border)] bg-[var(--surface)] px-4 py-5 lg:block">
        <Link className="mb-8 block rounded-md px-3 py-2 focus:outline-2 focus:outline-[var(--primary)]" href="/dashboard">
          <span className="block text-lg font-semibold">KariyerAI</span>
          <span className="block text-sm text-[var(--muted)]">CV ve kariyer asistani</span>
        </Link>
        <nav aria-label="Ana navigasyon" className="space-y-1">
          {appNavigation.map((item) => (
            <Link
              className="block rounded-md px-3 py-3 text-sm transition hover:bg-[#eef3ff] focus:outline-2 focus:outline-[var(--primary)]"
              href={item.href}
              key={item.href}
            >
              <span className="block font-medium">{item.label}</span>
              <span className="block text-xs text-[var(--muted)]">{item.description}</span>
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex min-h-screen flex-col">
        <header className="border-b border-[var(--border)] bg-[var(--surface)] px-5 py-4 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-[var(--accent)]">AI destekli kariyer platformu</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-normal md:text-3xl">{title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{subtitle}</p>
            </div>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--primary-dark)] focus:outline-2 focus:outline-offset-2 focus:outline-[var(--primary)]"
              href="/cv"
            >
              CV analizi baslat
            </Link>
          </div>
        </header>
        <main className="flex-1 px-5 py-6 lg:px-8">{children}</main>
        <nav
          aria-label="Mobil ana navigasyon"
          className="grid grid-cols-5 border-t border-[var(--border)] bg-[var(--surface)] lg:hidden"
        >
          {appNavigation.map((item) => (
            <Link className="px-1 py-3 text-center text-xs font-medium" href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
