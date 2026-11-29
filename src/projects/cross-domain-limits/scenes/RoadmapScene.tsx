import type React from "react";
import { StepFlow, useCues, useLayout } from "../../../lib";
import { Pop, SceneFrame, Tag } from "../kit";
import { colors } from "../theme";

/** The five parts of the review as a route. */
export const RoadmapScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();

  return (
    <SceneFrame chapter={-1}>
      <div style={{ position: "relative", width: "100%" }}>
        <StepFlow
          accentColor={colors.central}
          textColor={colors.text}
          mutedColor={colors.muted}
          style={{ width: "100%" }}
          steps={[
            {
              title: "רקע ומוטיבציה",
              icon: "book",
              delay: cues.frame("background"),
            },
            {
              title: "מתודולוגיה",
              icon: "layers",
              delay: cues.frame("method"),
            },
            { title: "תוצאות", icon: "chart", delay: cues.frame("results") },
            {
              title: "ניתוח ביקורתי",
              icon: "search",
              delay: cues.frame("critique"),
            },
            {
              title: "סיכום למטלה",
              icon: "document",
              delay: cues.frame("summary"),
            },
          ]}
        />
        <Pop
          cue="important"
          from="scale"
          ease="springBouncy"
          style={{
            position: "absolute",
            insetInlineStart: "60%",
            width: "20%",
            top: "100%",
            marginTop: px(22),
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Tag color={colors.critique} solid size={26}>
            החלק הכי חשוב
          </Tag>
        </Pop>
      </div>
    </SceneFrame>
  );
};
