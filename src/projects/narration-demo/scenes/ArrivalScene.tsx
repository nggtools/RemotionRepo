import type React from "react";
import { StepFlow, useCueFrame, useLayout } from "../../../lib";
import { colors } from "../theme";
import { SceneFrame } from "./SceneFrame";

/**
 * "When I first arrived in a foreign country, people were patient and
 * understanding, knowing that travellers need to acclimatise."
 * A four-step path; each step appears on the word that names it.
 */
export const ArrivalScene: React.FC = () => {
  const { format } = useLayout();

  return (
    <SceneFrame>
      <StepFlow
        orientation={format === "portrait" ? "column" : "row"}
        size={format === "portrait" ? 1.45 : 1}
        accentColor={colors.accent}
        textColor={colors.text}
        mutedColor={colors.muted}
        style={format === "portrait" ? undefined : { width: "100%" }}
        steps={[
          { title: "הגעה", icon: "location", delay: useCueFrame("arrive") },
          { title: "סבלנות", icon: "heart", delay: useCueFrame("patient") },
          { title: "הבנה", icon: "message", delay: useCueFrame("understand") },
          { title: "הסתגלות", icon: "growth", delay: useCueFrame("adapt") },
        ]}
      />
    </SceneFrame>
  );
};
