import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import type React from "react";
import { AbsoluteFill } from "remotion";

type ZoomFadeProps = {
  /** How far each scene scales during the handover. 0.08 is subtle. */
  readonly amount: number;
};

const ZoomFadePresentation: React.FC<
  TransitionPresentationComponentProps<ZoomFadeProps>
> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const entering = presentationDirection === "entering";
  // The outgoing scene grows slightly as it fades; the incoming scene
  // settles from slightly small. Together they read as one forward push.
  const scale = entering
    ? 1 - passedProps.amount * (1 - presentationProgress)
    : 1 + passedProps.amount * presentationProgress;
  const opacity = entering ? presentationProgress : 1 - presentationProgress;

  return <AbsoluteFill style={{ opacity, scale }}>{children}</AbsoluteFill>;
};

/**
 * Custom presentation: a cross-fade with a gentle forward zoom.
 * Also serves as the template for writing further custom transitions.
 */
export const zoomFade = (
  props: Partial<ZoomFadeProps> = {},
): TransitionPresentation<ZoomFadeProps> => ({
  component: ZoomFadePresentation,
  props: { amount: props.amount ?? 0.08 },
});
