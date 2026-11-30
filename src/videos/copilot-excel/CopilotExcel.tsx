import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Backdrop, Header, ProgressBar, SourcePill} from '../../components/chrome/Chrome';
import {loadSeriesFonts} from '../../design/fonts';
import {SceneAt} from '../../design/time';
import {FormulaCardScene} from './scenes/FormulaCardScene';
import {IntroScene} from './scenes/IntroScene';
import {ModesScene} from './scenes/ModesScene';
import {OpenExcelScene} from './scenes/OpenExcelScene';
import {SaveScene} from './scenes/SaveScene';
import {SummaryScene} from './scenes/SummaryScene';
import {TipsScene} from './scenes/TipsScene';
import {VerifyScene} from './scenes/VerifyScene';
import {ExcelStage} from './stage/ExcelStage';
import {AUDIO, SCENES, SECTION_OVERRIDES, SERIES, lastScene} from './timeline';

loadSeriesFonts();

export type CopilotExcelProps = {
  readonly audioDuration: number;
};

const SOURCE_LABEL = {
  ui: 'שחזור של ממשק Excel להמחשה · לא צילום מסך',
  concept: 'המחשה רעיונית · לא צילום מסך של המוצר',
  none: '',
} as const;

const sceneFor = (id: string) => {
  switch (id) {
    case 'intro':
      return <IntroScene />;
    case 'open':
      return <OpenExcelScene />;
    case 'tips':
      return <TipsScene />;
    case 'modes':
      return <ModesScene />;
    case 'formulaCard':
      return <FormulaCardScene />;
    case 'verify':
      return <VerifyScene />;
    case 'save':
      return <SaveScene />;
    case 'summary':
      return <SummaryScene />;
    default:
      return <ExcelStage />;
  }
};

export const CopilotExcel: React.FC<CopilotExcelProps> = ({audioDuration}) => {
  const total = Math.max(audioDuration + AUDIO.tailHold, lastScene.end);
  const sections = [
    ...SCENES.map((s) => ({from: s.start + 0.25, label: s.section})),
    ...SECTION_OVERRIDES.map((s) => ({from: s.from, label: s.section})),
  ].sort((a, b) => a.from - b.from);
  sections[0].from = 0;
  const sources = SCENES.map((s) => ({from: s.start + 0.2, label: SOURCE_LABEL[s.source]}));
  sources[0].from = 0;

  return (
    <AbsoluteFill style={{direction: 'ltr'}}>
      <Backdrop />
      {SCENES.map((s) => (
        <SceneAt
          key={s.id}
          name={s.id}
          start={s.start}
          end={s.end}
          fadeIn={s.start === 0 ? 0 : 0.4}
          fadeOut={s === lastScene ? 0 : 0.4}
        >
          {sceneFor(s.id)}
        </SceneAt>
      ))}
      <Header series={`${SERIES.name} · ${SERIES.unit} · ${SERIES.nugget}`} sections={sections} />
      <SourcePill items={sources} />
      <ProgressBar total={total} />
      <Audio src={staticFile(AUDIO.src)} />
    </AbsoluteFill>
  );
};
