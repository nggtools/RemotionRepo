import type React from "react";
import { ShowcaseCompositions } from "./projects/showcase";
import { NarrationDemoCompositions } from "./projects/narration-demo";
import { CrossDomainLimitsCompositions } from "./projects/cross-domain-limits";
import { RPythonCompositions } from "./projects/r-python";

/**
 * Registers every video project in the workspace.
 *
 * Each project lives in src/projects/<project-id>/ and exports one
 * `<Name>Compositions` component that wraps its compositions in a Studio
 * folder. `npm run new-project` adds new entries between the two markers.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* projects:start */}
      <ShowcaseCompositions />
      <NarrationDemoCompositions />
      <CrossDomainLimitsCompositions />
      <RPythonCompositions />
      {/* projects:end */}
    </>
  );
};
