import {ALL_FORMATS, Input, UrlSource} from 'mediabunny';
import React from 'react';
import {CalculateMetadataFunction, Composition, Folder, staticFile} from 'remotion';
import {CopilotExcel, CopilotExcelProps} from './videos/copilot-excel/CopilotExcel';
import {AUDIO} from './videos/copilot-excel/timeline';

const FPS = 30;

/** Duration = real narration length + a short final hold (≤ 2 s). */
const calculateCopilotExcelMetadata: CalculateMetadataFunction<CopilotExcelProps> = async () => {
  const input = new Input({formats: ALL_FORMATS, source: new UrlSource(staticFile(AUDIO.src))});
  const audioDuration = await input.computeDuration();
  input.dispose();
  return {
    durationInFrames: Math.ceil((audioDuration + AUDIO.tailHold) * FPS),
    props: {audioDuration},
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="Copilot-Essentials">
      <Composition
        id="CopilotExcel"
        component={CopilotExcel}
        durationInFrames={Math.ceil((297.4 + 1.6) * FPS)}
        fps={FPS}
        width={1280}
        height={720}
        defaultProps={{audioDuration: 297.4}}
        calculateMetadata={calculateCopilotExcelMetadata}
      />
    </Folder>
  );
};
