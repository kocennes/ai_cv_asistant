import type React from "react";

import { ScreenScaffold } from "../../components/screen-scaffold";

export default function CvScreen(): React.ReactElement {
  return (
    <ScreenScaffold
      eyebrow="CV"
      primaryAction="Paste text"
      secondaryAction="Choose file"
      summary="Add a CV version, then review the top three improvements before deeper details."
      title="CV workspace"
      sections={[
        {
          title: "Supported inputs",
          items: ["Text paste for the MVP flow", "PDF and DOCX after extraction limits are finished", "Version history per upload"],
        },
        {
          title: "Review focus",
          items: ["Impact clarity", "Evidence for skills", "ATS readability"],
        },
      ]}
    />
  );
}
