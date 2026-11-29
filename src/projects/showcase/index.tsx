import type React from "react";
import { Composition, Folder } from "remotion";
import { showcaseSchema } from "./schema";
import { Showcase } from "./Showcase";

/**
 * The Showcase project: one video registered in the three delivery formats.
 * Metadata and default props stay inline on each registration so Remotion
 * Studio can edit and save them.
 */
export const ShowcaseCompositions: React.FC = () => {
  return (
    <Folder name="Showcase">
      <Composition
        id="Showcase-Landscape"
        component={Showcase}
        schema={showcaseSchema}
        durationInFrames={456}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          headline: "Produce video in the cloud.",
          highlight: "cloud",
          accentColor: "#6C8CFF",
        }}
      />
      <Composition
        id="Showcase-Portrait"
        component={Showcase}
        schema={showcaseSchema}
        durationInFrames={456}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          headline: "Produce video in the cloud.",
          highlight: "cloud",
          accentColor: "#6C8CFF",
        }}
      />
      <Composition
        id="Showcase-Square"
        component={Showcase}
        schema={showcaseSchema}
        durationInFrames={456}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{
          headline: "Produce video in the cloud.",
          highlight: "cloud",
          accentColor: "#6C8CFF",
        }}
      />
    </Folder>
  );
};
