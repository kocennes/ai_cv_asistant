import { AppShell } from "@/components/app-shell";
import { JobPostingForm } from "./job-posting-form";

export default function JobsPage() {
  return (
    <AppShell
      title="Jobs"
      subtitle="Is ilanlarini ekle, CV ile eslesme bosluklarini gor ve basvuru metnini iyilestir."
    >
      <JobPostingForm />
    </AppShell>
  );
}
