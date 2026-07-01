import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/state-panels";

export default function InterviewPage() {
  return (
    <AppShell
      title="Interview"
      subtitle="Role ve seviyeye gore mock mulakat sorulari al, cevabini yaz ve uygulanabilir feedback gor."
    >
      <EmptyState
        title="Mock mulakat akisi beklemede"
        description="InterviewSession ve AI feedback semasi tamamlandiginda soru-cevap deneyimi burada baslayacak."
      />
    </AppShell>
  );
}
