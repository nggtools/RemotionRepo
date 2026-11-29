import type React from "react";
import { AbsoluteFill } from "remotion";
import { AnimatedCaptions, NarrationPart, NarrationScene } from "../../lib";
import type { RPythonProps } from "./narration";
import { Outro } from "./Outro";
import {
  P1Intro,
  P1Kitchen,
  P1Storage,
  P1Ram,
  P1Cpu,
  P1Os,
  P1Process,
  P1MemoryVsFile,
  P1TaskManager,
  P1Basis,
} from "./scenes/hardware";
import {
  P1Bits,
  P1Encoding,
  P1Utf8,
  P1FileTypes,
  P1Extensions,
  P1ExcelExperiment,
  P1NotepadResult,
  P1PlainTextResearch,
} from "./scenes/files";
import {
  P1Gui,
  P1Cli,
  P1Reproducibility,
  P1TerminalShell,
  P1Bash,
  P1GitInstall,
  P1Prompt,
  P1FirstCommands,
} from "./scenes/terminal";
import {
  P2Calc,
  P2PathQuestion,
  P2Which,
  P2NotFound,
  P2FileTree,
  P2SlashesHome,
  P2WorkingDir,
  P2PwdLs,
  P2Mkdir,
  P2Cd,
  P2Explorer,
  P2CdUp,
} from "./scenes/paths";
import {
  P2MachineCode,
  P2Language,
  P2Compiler,
  P2Interpreter,
  P2Details,
  P2BashIsLanguage,
} from "./scenes/languages";
import {
  P2RInstall,
  P2RNotFound,
  P2RFolder,
  P2EnvVars,
  P3PythonIntro,
  P3PythonInstall,
  P3InstallManager,
  P3PythonCheck,
  P3PythonRepl,
  P3Winpty,
  P3NameError,
  P3Prompts,
} from "./scenes/install";
import { P3ScriptIdea, P3ScriptCreate, P3ScriptCode } from "./scenes/script";
import { bodyFont, colors } from "./theme";

const Captions: React.FC = () => (
  <AnimatedCaptions
    variant="highlight"
    fontFamily={bodyFont}
    fontSize={36}
    color={colors.surface}
    panelColor={colors.ink}
    activeColor={colors.os}
    maxChars={40}
    maxWords={8}
  />
);

/**
 * A lesson in three recordings, played one after another. Every recording
 * has its own storyboard; each scene is placed by its id.
 */
export const RPython: React.FC<RPythonProps> = ({ parts }) => {
  if (!parts) {
    return null;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: colors.canvas }}>
      <NarrationPart part={parts[0]} name="Recording 1">
        <NarrationScene id="p1-intro">
          <P1Intro />
        </NarrationScene>
        <NarrationScene id="p1-kitchen">
          <P1Kitchen />
        </NarrationScene>
        <NarrationScene id="p1-storage">
          <P1Storage />
        </NarrationScene>
        <NarrationScene id="p1-ram">
          <P1Ram />
        </NarrationScene>
        <NarrationScene id="p1-cpu">
          <P1Cpu />
        </NarrationScene>
        <NarrationScene id="p1-os">
          <P1Os />
        </NarrationScene>
        <NarrationScene id="p1-process">
          <P1Process />
        </NarrationScene>
        <NarrationScene id="p1-memory-vs-file">
          <P1MemoryVsFile />
        </NarrationScene>
        <NarrationScene id="p1-task-manager">
          <P1TaskManager />
        </NarrationScene>
        <NarrationScene id="p1-basis">
          <P1Basis />
        </NarrationScene>
        <NarrationScene id="p1-bits">
          <P1Bits />
        </NarrationScene>
        <NarrationScene id="p1-encoding">
          <P1Encoding />
        </NarrationScene>
        <NarrationScene id="p1-utf8">
          <P1Utf8 />
        </NarrationScene>
        <NarrationScene id="p1-file-types">
          <P1FileTypes />
        </NarrationScene>
        <NarrationScene id="p1-extensions">
          <P1Extensions />
        </NarrationScene>
        <NarrationScene id="p1-excel-experiment">
          <P1ExcelExperiment />
        </NarrationScene>
        <NarrationScene id="p1-notepad-result">
          <P1NotepadResult />
        </NarrationScene>
        <NarrationScene id="p1-plain-text-research">
          <P1PlainTextResearch />
        </NarrationScene>
        <NarrationScene id="p1-gui">
          <P1Gui />
        </NarrationScene>
        <NarrationScene id="p1-cli">
          <P1Cli />
        </NarrationScene>
        <NarrationScene id="p1-reproducibility">
          <P1Reproducibility />
        </NarrationScene>
        <NarrationScene id="p1-terminal-shell">
          <P1TerminalShell />
        </NarrationScene>
        <NarrationScene id="p1-bash">
          <P1Bash />
        </NarrationScene>
        <NarrationScene id="p1-git-install">
          <P1GitInstall />
        </NarrationScene>
        <NarrationScene id="p1-prompt">
          <P1Prompt />
        </NarrationScene>
        <NarrationScene id="p1-first-commands">
          <P1FirstCommands />
        </NarrationScene>
        <Captions />
      </NarrationPart>
      <NarrationPart part={parts[1]} name="Recording 2">
        <NarrationScene id="p2-calc">
          <P2Calc />
        </NarrationScene>
        <NarrationScene id="p2-path-question">
          <P2PathQuestion />
        </NarrationScene>
        <NarrationScene id="p2-which">
          <P2Which />
        </NarrationScene>
        <NarrationScene id="p2-not-found">
          <P2NotFound />
        </NarrationScene>
        <NarrationScene id="p2-file-tree">
          <P2FileTree />
        </NarrationScene>
        <NarrationScene id="p2-slashes-home">
          <P2SlashesHome />
        </NarrationScene>
        <NarrationScene id="p2-working-dir">
          <P2WorkingDir />
        </NarrationScene>
        <NarrationScene id="p2-pwd-ls">
          <P2PwdLs />
        </NarrationScene>
        <NarrationScene id="p2-mkdir">
          <P2Mkdir />
        </NarrationScene>
        <NarrationScene id="p2-cd">
          <P2Cd />
        </NarrationScene>
        <NarrationScene id="p2-explorer">
          <P2Explorer />
        </NarrationScene>
        <NarrationScene id="p2-cd-up">
          <P2CdUp />
        </NarrationScene>
        <NarrationScene id="p2-machine-code">
          <P2MachineCode />
        </NarrationScene>
        <NarrationScene id="p2-language">
          <P2Language />
        </NarrationScene>
        <NarrationScene id="p2-compiler">
          <P2Compiler />
        </NarrationScene>
        <NarrationScene id="p2-interpreter">
          <P2Interpreter />
        </NarrationScene>
        <NarrationScene id="p2-details">
          <P2Details />
        </NarrationScene>
        <NarrationScene id="p2-bash-is-language">
          <P2BashIsLanguage />
        </NarrationScene>
        <NarrationScene id="p2-r-install">
          <P2RInstall />
        </NarrationScene>
        <NarrationScene id="p2-r-not-found">
          <P2RNotFound />
        </NarrationScene>
        <NarrationScene id="p2-r-folder">
          <P2RFolder />
        </NarrationScene>
        <NarrationScene id="p2-env-vars">
          <P2EnvVars />
        </NarrationScene>
        <Captions />
      </NarrationPart>
      <NarrationPart part={parts[2]} name="Recording 3">
        <NarrationScene id="p3-python-intro">
          <P3PythonIntro />
        </NarrationScene>
        <NarrationScene id="p3-python-install">
          <P3PythonInstall />
        </NarrationScene>
        <NarrationScene id="p3-install-manager">
          <P3InstallManager />
        </NarrationScene>
        <NarrationScene id="p3-python-check">
          <P3PythonCheck />
        </NarrationScene>
        <NarrationScene id="p3-python-repl">
          <P3PythonRepl />
        </NarrationScene>
        <NarrationScene id="p3-winpty">
          <P3Winpty />
        </NarrationScene>
        <NarrationScene id="p3-name-error">
          <P3NameError />
        </NarrationScene>
        <NarrationScene id="p3-prompts">
          <P3Prompts />
        </NarrationScene>
        <NarrationScene id="p3-script-idea">
          <P3ScriptIdea />
        </NarrationScene>
        <NarrationScene id="p3-script-create">
          <P3ScriptCreate />
        </NarrationScene>
        <NarrationScene id="p3-script-code">
          <P3ScriptCode />
        </NarrationScene>
        <Captions />
      </NarrationPart>
      <Outro />
    </AbsoluteFill>
  );
};
