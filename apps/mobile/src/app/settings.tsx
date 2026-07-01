import type React from "react";

import { ScreenScaffold } from "../components/screen-scaffold";

export default function SettingsScreen(): React.ReactElement {
  return (
    <ScreenScaffold
      eyebrow="Secondary"
      primaryAction="Edit profile"
      secondaryAction="Data settings"
      summary="Profile, security, plan, data permissions, help, and legal items live outside the main tab bar."
      title="Settings"
      sections={[
        {
          title: "Account",
          items: ["Profile and preferences", "Security settings", "Plan and usage"],
        },
        {
          title: "Support",
          items: ["Help center", "Data permissions", "Legal documents"],
        },
      ]}
    />
  );
}
