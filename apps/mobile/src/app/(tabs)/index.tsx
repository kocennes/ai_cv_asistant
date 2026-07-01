import type React from "react";

import { ScreenScaffold } from "../../components/screen-scaffold";

export default function DashboardScreen(): React.ReactElement {
  return (
    <ScreenScaffold
      eyebrow="Today"
      primaryAction="Upload CV"
      secondaryAction="Add job post"
      summary="Start with a CV or job post to get focused, evidence-based guidance."
      title="Dashboard"
      sections={[
        {
          title: "Next actions",
          items: ["Upload or paste your latest CV", "Run the first CV analysis", "Add one target job posting"],
        },
        {
          title: "Snapshot",
          items: ["No active analysis yet", "Roadmap waits for your target role", "Mock interview can start after role setup"],
        },
      ]}
    />
  );
}
