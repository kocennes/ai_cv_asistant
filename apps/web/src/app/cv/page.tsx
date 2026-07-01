import { AppShell } from "@/components/app-shell";
import { CvUploadForm } from "./cv-upload-form";

export default function CvPage() {
  return (
    <AppShell
      title="CV"
      subtitle="CV dosyani yukle, metin olarak ekle ve hedef role gore analiz sonucunu takip et."
    >
      <CvUploadForm />
    </AppShell>
  );
}
