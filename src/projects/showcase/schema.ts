import { zColor } from "@remotion/zod-types";
import { z } from "zod";

/**
 * Input props of the Showcase compositions. They are editable in the Studio
 * sidebar and can be overridden at render time with `--props`.
 */
export const showcaseSchema = z.object({
  headline: z.string(),
  /** A word of the headline to render in the accent colour. */
  highlight: z.string(),
  accentColor: zColor(),
});

export type ShowcaseProps = z.infer<typeof showcaseSchema>;
