import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/state-panels";

export default function RoadmapPage() {
  return (
    <AppShell
      title="Roadmap"
      subtitle="Hedef role gore skill gap, oncelik, sure ve kaynak tiplerini tek planda takip et."
    >
      <EmptyState
        title="Roadmap henuz olusturulmadi"
        description="CV analizi ve hedef rol bilgisi tamamlandiginda AI destekli kariyer yol haritasi burada yer alacak."
      />
    </AppShell>
  );
}
