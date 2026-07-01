import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/state-panels";

const nextActions = [
  "CV'ni yukle veya metin olarak ekle.",
  "Hedef rolunu ve deneyim seviyeni belirle.",
  "Ilk analizden sonra en onemli 3 duzeltmeyi uygula.",
];

export default function DashboardPage() {
  return (
    <AppShell
      title="Dashboard"
      subtitle="CV analizi, ilan eslesmesi, roadmap ve mock mulakat akislari icin baslangic noktasi."
    >
      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="text-xl font-semibold">Siradaki en iyi adim</h2>
          <ol className="mt-4 space-y-3">
            {nextActions.map((action, index) => (
              <li className="flex gap-3 text-sm leading-6" key={action}>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e8f0ff] font-semibold text-[var(--primary)]">
                  {index + 1}
                </span>
                <span>{action}</span>
              </li>
            ))}
          </ol>
        </section>
        <EmptyState
          title="Henuz analiz yok"
          description="Ilk CV analizini baslattiginda burada skor, oncelikli sorunlar ve onerilen aksiyonlar gorunecek."
          action={
            <Link
              className="inline-flex min-h-11 items-center rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white"
              href="/cv"
            >
              CV ekle
            </Link>
          }
        />
      </div>
    </AppShell>
  );
}
