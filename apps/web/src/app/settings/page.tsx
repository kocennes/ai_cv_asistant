import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/state-panels";

export default function SettingsPage() {
  return (
    <AppShell
      title="Settings"
      subtitle="Profil, guvenlik, veri izinleri, plan ve kota ayarlarini yonet."
    >
      <EmptyState
        title="Ayarlar yapisi hazirlanacak"
        description="Clerk entegrasyonu ve internal user modeli tamamlandiktan sonra profil ve veri silme aksiyonlari burada yer alacak."
      />
    </AppShell>
  );
}
