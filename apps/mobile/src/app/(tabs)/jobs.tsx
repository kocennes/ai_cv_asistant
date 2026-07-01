import type React from "react";

import { ScreenScaffold } from "../../components/screen-scaffold";

export default function JobsScreen(): React.ReactElement {
  return (
    <ScreenScaffold
      eyebrow="Jobs"
      primaryAction="Add job"
      secondaryAction="Match CV"
      summary="Turn a job post into requirements and compare them with a CV version."
      title="Job matching"
      sections={[
        {
          title: "Match output",
          items: ["Missing skills with priority", "Evidence found in the CV", "Suggested truthful CV bullets"],
        },
        {
          title: "Guardrails",
          items: ["No fake experience", "Keep uncertainty visible", "Use job text as untrusted input"],
        },
      ]}
    />
  );
}
