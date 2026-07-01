import type React from "react";

import { ScreenScaffold } from "../../components/screen-scaffold";

export default function InterviewScreen(): React.ReactElement {
  return (
    <ScreenScaffold
      eyebrow="Interview"
      primaryAction="Start session"
      secondaryAction="Practice answer"
      summary="Practice role-aware questions, get feedback, and retry without losing context."
      title="Mock interview"
      sections={[
        {
          title: "Session flow",
          items: ["Question", "Your answer", "Feedback", "Try again"],
        },
        {
          title: "Feedback focus",
          items: ["Specificity", "Evidence", "Structure"],
        },
      ]}
    />
  );
}
