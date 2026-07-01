import type React from "react";

import { ScreenScaffold } from "../../components/screen-scaffold";

export default function RoadmapScreen(): React.ReactElement {
  return (
    <ScreenScaffold
      eyebrow="Roadmap"
      primaryAction="Set target role"
      secondaryAction="Review gaps"
      summary="Plan skills by target role, priority, duration, and resource type."
      title="Learning roadmap"
      sections={[
        {
          title: "Plan shape",
          items: ["Target role context", "Skill gaps from CV and jobs", "Weekly learning steps"],
        },
        {
          title: "Progress signals",
          items: ["Portfolio evidence", "Interview readiness", "Application confidence"],
        },
      ]}
    />
  );
}
