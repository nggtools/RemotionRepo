import type React from "react";
import {
  Icon,
  mix,
  OnCue,
  useCues,
  useCueStagger,
  useLayout,
} from "../../../lib";
import {
  AddressBar,
  Arrow,
  Card,
  Col,
  FileGlyph,
  FolderGlyph,
  KeyCap,
  Note,
  Pointer,
  Row,
  SceneFrame,
  Steps,
  Tag,
  Terminal,
  Title,
  Verdict,
  Window,
} from "../kit";
import { bodyFont, colors, monoFont, tint } from "../theme";

/** The three words behind an abbreviation, arriving on cues. */
const Abbreviation: React.FC<{
  readonly short: string;
  readonly long: string;
  readonly hebrew: string;
  readonly cues: readonly [string, string, string];
  readonly color?: string;
}> = ({ short, long, hebrew, cues: [a, b, c], color = colors.os }) => (
  <Col gap={6} align="flex-start">
    <OnCue cue={a} from="scale">
      <Title size={96} color={color} ltr>
        {short}
      </Title>
    </OnCue>
    <OnCue cue={b}>
      <Note size={30} color={colors.ink} weight={600} ltr>
        {long}
      </Note>
    </OnCue>
    <OnCue cue={c}>
      <Note size={30} color={colors.muted}>
        {hebrew}
      </Note>
    </OnCue>
  </Col>
);

/** A program icon on a desktop. */
const AppIcon: React.FC<{
  readonly color: string;
  readonly lit?: number;
  readonly size?: number;
}> = ({ color, lit = 0, size = 62 }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        width: px(size),
        height: px(size),
        borderRadius: px(size * 0.26),
        border: `${px(3)}px solid ${color}`,
        backgroundColor: tint(color, mix(18, 70, lit)),
        scale: mix(1, 1.12, lit),
      }}
    />
  );
};

export const P1Gui: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const move = { seconds: 0.55, ease: "inOut" } as const;
  const toIcon = cues.at("icons", move);
  const toFolder = cues.at("folders", move);
  const dragging = cues.at("drag", move);
  const toMenu = cues.at("menus", move);

  // The pointer visits four places, one per action.
  const stops = [
    [440, 250],
    [86, 74],
    [86, 190],
    [300, 190],
    [430, 74],
  ] as const;
  const amounts = [toIcon, toFolder, dragging, toMenu];
  let x: number = stops[0][0];
  let y: number = stops[0][1];
  amounts.forEach((amount, index) => {
    x += (stops[index + 1][0] - stops[index][0]) * amount;
    y += (stops[index + 1][1] - stops[index][1]) * amount;
  });

  return (
    <SceneFrame chapter={2}>
      <Row gap={70}>
        <Abbreviation
          short="GUI"
          long="Graphical User Interface"
          hebrew="ממשק משתמש גרפי"
          cues={["gui", "g", "heb"]}
        />
        <OnCue cue="mouse" from="scale">
          <div
            dir="ltr"
            style={{
              position: "relative",
              width: px(560),
              height: px(320),
              borderRadius: px(18),
              border: `${px(3)}px solid ${colors.ink}`,
              backgroundColor: tint(colors.os, 8),
            }}
          >
            <div style={{ position: "absolute", left: px(40), top: px(34) }}>
              <Row gap={20} ltr>
                <AppIcon color={colors.os} lit={toIcon * (1 - toFolder)} />
                <AppIcon color={colors.ram} />
                <AppIcon color={colors.cpu} />
              </Row>
            </div>
            <div style={{ position: "absolute", left: px(40), top: px(150) }}>
              <FolderGlyph size={84} open={toFolder > 0.6} />
            </div>
            <div
              style={{
                position: "absolute",
                left: px(mix(250, 96, dragging)),
                top: px(150),
              }}
            >
              <FileGlyph size={70} lines={2} />
            </div>
            <div
              style={{
                position: "absolute",
                left: px(380),
                top: px(30),
                width: px(150),
                opacity: toMenu,
                borderRadius: px(10),
                border: `${px(2.5)}px solid ${colors.ink}`,
                backgroundColor: colors.surface,
                padding: px(10),
                display: "flex",
                flexDirection: "column",
                gap: px(9),
              }}
            >
              {[1, 0.7, 0.85, 0.6].map((width, index) => (
                <div
                  key={width}
                  style={{
                    width: `${width * 100}%`,
                    height: px(11),
                    borderRadius: px(6),
                    backgroundColor: index === 0 ? colors.os : colors.line,
                  }}
                />
              ))}
            </div>
            <div style={{ position: "absolute", left: px(x), top: px(y) }}>
              <Pointer size={46} />
            </div>
          </div>
        </OnCue>
      </Row>
    </SceneFrame>
  );
};

export const P1Cli: React.FC = () => {
  const cues = useCues();

  return (
    <SceneFrame chapter={2}>
      <Row gap={50}>
        <Col gap={18} align="flex-start">
          <OnCue cue="text">
            <Note size={28} color={colors.ink} weight={600}>
              לפני הממשקים הגרפיים: פקודות טקסט
            </Note>
          </OnCue>
          <Abbreviation
            short="CLI"
            long="Command Line Interface"
            hebrew="ממשק שורת פקודה"
            cues={["cli", "c", "heb"]}
          />
        </Col>
        <Col gap={16}>
          <Row gap={16}>
            <OnCue cue="name">
              <Row gap={10}>
                <AppIcon color={colors.os} size={54} />
                <Pointer size={36} />
              </Row>
            </OnCue>
            <Arrow length={80} amount={cues.at("name")} label="במקום" />
            <OnCue cue="name">
              <Terminal
                width={560}
                size={28}
                title="Terminal"
                lines={[{ cmd: "calc", cue: "name" }]}
              />
            </OnCue>
          </Row>
          <Row gap={16}>
            <OnCue cue="folder">
              <Row gap={10}>
                <FolderGlyph size={60} />
                <Pointer size={36} />
              </Row>
            </OnCue>
            <Arrow length={80} amount={cues.at("cmd")} label="במקום" />
            <OnCue cue="cmd">
              <Terminal
                width={560}
                size={28}
                title="Terminal"
                lines={[{ cmd: "mkdir my_science_project", cue: "cmd" }]}
              />
            </OnCue>
          </Row>
        </Col>
      </Row>
    </SceneFrame>
  );
};

/** Fifty marks at fixed, scattered positions. */
const CLICK_SPOTS = Array.from({ length: 50 }, (_, index) => ({
  left: ((index * 37) % 97) / 97,
  top: ((index * 53) % 89) / 89,
}));

export const P1Reproducibility: React.FC = () => {
  const { px } = useLayout();
  const stagger = useCueStagger();

  return (
    <SceneFrame chapter={2}>
      <Col gap={18}>
        <OnCue cue="psych">
          <Note size={28} color={colors.ink} weight={600}>
            במחקר חשוב שנוכל לשחזר את הפעולות שביצענו
          </Note>
        </OnCue>
        <Row gap={26} align="stretch">
          <OnCue cue="clicks">
            <Card color={colors.cpu} pad={18} width={470} height={250}>
              <Col gap={10}>
                <Title size={30} color={colors.cpu}>
                  50 פעולות בעכבר
                </Title>
                <div
                  style={{
                    position: "relative",
                    width: px(400),
                    height: px(110),
                  }}
                >
                  {CLICK_SPOTS.map((spot, index) => (
                    <div
                      key={index}
                      style={{
                        position: "absolute",
                        left: `${spot.left * 96}%`,
                        top: `${spot.top * 88}%`,
                        width: px(13),
                        height: px(13),
                        borderRadius: px(7),
                        backgroundColor: colors.cpu,
                        opacity: stagger("clicks", index, 0.03, 0.2) * 0.75,
                      }}
                    />
                  ))}
                </div>
                <OnCue cue="hard" from="scale">
                  <Tag color={colors.cpu} solid size={22}>
                    קשה לתעד ולשחזר בדיוק
                  </Tag>
                </OnCue>
              </Col>
            </Card>
          </OnCue>
          <OnCue cue="cmds">
            <Card color={colors.ram} pad={18} width={640} height={250}>
              <Col gap={12}>
                <Title size={30} color={colors.ram}>
                  50 פקודות טקסט
                </Title>
                <Row gap={24}>
                  <FileGlyph size={104} lines={5} color={colors.ram} />
                  <Col gap={8} align="flex-start">
                    {(
                      [
                        ["save", "שומרים בקובץ"],
                        ["send", "שולחים לחוקר אחר"],
                        ["rerun", "מריצים שוב"],
                      ] as const
                    ).map(([cue, label]) => (
                      <OnCue key={cue} cue={cue}>
                        <Row gap={10}>
                          <Icon icon="check" size={px(28)} color={colors.ram} />
                          <Note size={28} color={colors.ink} weight={600}>
                            {label}
                          </Note>
                        </Row>
                      </OnCue>
                    ))}
                  </Col>
                </Row>
              </Col>
            </Card>
          </OnCue>
        </Row>
        <Row gap={18} style={{ height: px(64) }}>
          <OnCue cue="term" from="scale">
            <Title size={48} color={colors.os}>
              רפרודוקטיביות
            </Title>
          </OnCue>
          <OnCue cue="heb" from="scale">
            <Tag color={colors.os} solid size={32}>
              שחזוריות
            </Tag>
          </OnCue>
        </Row>
      </Col>
    </SceneFrame>
  );
};

export const P1TerminalShell: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();

  return (
    <SceneFrame chapter={2}>
      <Row gap={26} align="flex-start">
        <Col gap={14}>
          <OnCue cue="term" from="scale">
            <Window dark title="Terminal" width={470} height={210}>
              <OnCue cue="window" from="none">
                <div dir="rtl" style={{ fontFamily: bodyFont }}>
                  <Note size={28} color={colors.terminalText} weight={600}>
                    החלון שבו מקלידים ורואים את התשובות
                  </Note>
                </div>
              </OnCue>
            </Window>
          </OnCue>
          <div
            style={{
              position: "relative",
              width: "100%",
              height: px(50),
              display: "flex",
              justifyContent: "center",
            }}
          >
            <OnCue
              cue="not"
              until="phone"
              from="scale"
              style={{ position: "absolute" }}
            >
              <Row gap={10}>
                <Verdict ok={false} size={32} />
                <Note size={26} color={colors.ink} weight={600}>
                  לא מבין את הפקודות בעצמו
                </Note>
              </Row>
            </OnCue>
            <OnCue cue="phone" from="scale" style={{ position: "absolute" }}>
              <Tag color={colors.ink} size={26}>
                <Icon icon="message" size={px(30)} color={colors.ink} />
                קו הטלפון
              </Tag>
            </OnCue>
          </div>
        </Col>
        <div style={{ paddingTop: px(84) }}>
          <Arrow length={110} amount={cues.at("shell")} color={colors.os} />
        </div>
        <Col gap={14}>
          <OnCue cue="shell" from="scale">
            <Card color={colors.os} fill={10} pad={18} width={520} height={210}>
              <Col gap={12}>
                <Title size={52} color={colors.os} ltr>
                  Shell
                </Title>
                <Steps
                  size={22}
                  items={[
                    { label: "מקבלת את הטקסט", cue: "recv" },
                    { label: "מפרשת", cue: "interp" },
                    { label: "מבצעת", cue: "exec" },
                  ]}
                />
              </Col>
            </Card>
          </OnCue>
          <OnCue cue="operator" from="scale">
            <Tag color={colors.os} size={26}>
              <Icon icon="people" size={px(30)} color={colors.os} />
              המוקדנית שבצד השני
            </Tag>
          </OnCue>
        </Col>
      </Row>
    </SceneFrame>
  );
};

export const P1Bash: React.FC = () => {
  const cues = useCues();

  return (
    <SceneFrame chapter={2}>
      <Col gap={26}>
        <Row gap={30}>
          <OnCue cue="bash" from="scale">
            <Card
              color={colors.terminal}
              pad={18}
              style={{ backgroundColor: colors.terminal }}
            >
              <Row gap={14} ltr>
                <Title size={72} color={colors.prompt} ltr>
                  $
                </Title>
                <Title
                  size={72}
                  color={colors.terminalText}
                  ltr
                  style={{ fontFamily: monoFont }}
                >
                  Bash
                </Title>
              </Row>
            </Card>
          </OnCue>
          <Col gap={10} align="flex-start">
            <OnCue cue="research">
              <Tag color={colors.ram} size={26}>
                סביבות מחקר
              </Tag>
            </OnCue>
            <OnCue cue="servers">
              <Tag color={colors.ram} size={26}>
                שרתי Linux
              </Tag>
            </OnCue>
            <OnCue cue="hpc">
              <Tag color={colors.ram} size={26}>
                מחשבי-על
              </Tag>
            </OnCue>
          </Col>
        </Row>
        <Row gap={18}>
          <OnCue cue="win">
            <Card color={colors.cpu} fill={8} pad={16}>
              <Row gap={12}>
                <Title size={32} ltr>
                  Windows
                </Title>
                <Verdict ok={false} size={34} />
                <Note size={26} color={colors.ink}>
                  בלי Bash כברירת מחדל
                </Note>
              </Row>
            </Card>
          </OnCue>
          <Arrow length={90} amount={cues.at("git")} />
          <OnCue cue="git" from="scale">
            <Card color={colors.os} fill={14} pad={16}>
              <Row gap={12}>
                <Note size={26} color={colors.ink}>
                  נתקין
                </Note>
                <Title size={34} color={colors.os} ltr>
                  Git for Windows
                </Title>
              </Row>
            </Card>
          </OnCue>
        </Row>
      </Col>
    </SceneFrame>
  );
};

export const P1GitInstall: React.FC = () => {
  return (
    <SceneFrame chapter={2}>
      <Col gap={22}>
        <Row gap={24}>
          <OnCue cue="site" from="scale">
            <AddressBar size={30}>git-scm.com</AddressBar>
          </OnCue>
          <Steps
            size={22}
            items={[
              { label: "התקנה עבור Windows", cue: "win" },
              { label: "64-bit", cue: "b64" },
              { label: "הפעלה", cue: "run" },
              { label: "הגדרות ברירת המחדל", cue: "defaults" },
            ]}
          />
        </Row>
        <Row gap={20} align="stretch">
          <OnCue cue="git">
            <Card color={colors.muted} pad={18} width={380} height={170}>
              <Col gap={8}>
                <Title size={48} ltr>
                  Git
                </Title>
                <Note size={24}>נכיר בהמשך הקורס</Note>
              </Col>
            </Card>
          </OnCue>
          <OnCue cue="gitbash">
            <Card color={colors.os} fill={14} pad={18} width={380} height={170}>
              <Col gap={8}>
                <Title size={48} color={colors.os} ltr>
                  Git Bash
                </Title>
                <Tag color={colors.os} solid size={22}>
                  נשתמש בו עכשיו
                </Tag>
              </Col>
            </Card>
          </OnCue>
          <OnCue cue="start">
            <Col gap={10} justify="center" style={{ height: "100%" }}>
              <Note size={24}>תפריט ההתחלה של Windows</Note>
              <OnCue cue="search" from="scale">
                <AddressBar icon="search" size={28}>
                  Git Bash
                </AddressBar>
              </OnCue>
            </Col>
          </OnCue>
        </Row>
      </Col>
    </SceneFrame>
  );
};

const PROMPT_PARTS = [
  ["user", "user", "שם המשתמש", colors.prompt],
  ["host", "@pc", "שם המחשב", colors.prompt],
  ["mingw", "MINGW64", "הסביבה שמריצה Bash ב-Windows", colors.env],
  ["tilde", "~", "תיקיית הבית", colors.path],
] as const;

export const P1Prompt: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const dollar = cues.at("dollar");

  return (
    <SceneFrame chapter={2}>
      <OnCue cue="welcome" from="scale">
        <Window
          dark
          title="MINGW64: Git Bash"
          width={980}
          height={400}
          pad={26}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: px(30),
              fontFamily: monoFont,
            }}
          >
            {PROMPT_PARTS.map(([cue, text, label, color], index) => {
              const shown = cues.at(cue, { seconds: 0.4 });
              return (
                <div
                  key={cue}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: px(8),
                  }}
                >
                  <div
                    style={{
                      fontSize: px(46),
                      fontWeight: 700,
                      color,
                      padding: `0 ${px(6)}px`,
                      borderBottom: `${px(5)}px solid color-mix(in srgb, ${color} ${Math.round(shown * 100)}%, transparent)`,
                    }}
                  >
                    {text}
                  </div>
                  <div
                    dir="rtl"
                    style={{
                      maxWidth: px(index === 2 ? 330 : 190),
                      textAlign: "center",
                      fontFamily: bodyFont,
                      fontSize: px(24),
                      fontWeight: 600,
                      lineHeight: 1.25,
                      color: colors.terminalText,
                      opacity: shown,
                      translate: `0px ${(1 - shown) * px(12)}px`,
                    }}
                  >
                    {label}
                  </div>
                </div>
              );
            })}
          </div>
          <div
            style={{
              marginTop: px(30),
              display: "flex",
              alignItems: "center",
              gap: px(22),
            }}
          >
            <div
              style={{
                fontFamily: monoFont,
                fontSize: px(64),
                fontWeight: 700,
                color: colors.prompt,
                padding: `0 ${px(14)}px`,
                borderRadius: px(12),
                backgroundColor: `color-mix(in srgb, ${colors.prompt} ${Math.round(dollar * 22)}%, transparent)`,
                opacity: Math.max(0.25, dollar),
              }}
            >
              $
            </div>
            <div
              style={{
                width: px(26),
                height: px(58),
                backgroundColor: colors.terminalText,
                opacity: 0.75 * dollar,
              }}
            />
            <div
              dir="rtl"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: px(8),
                fontFamily: bodyFont,
              }}
            >
              <OnCue cue="wait">
                <Note size={30} color={colors.terminalText} weight={700}>
                  Bash ממתינה לפקודה
                </Note>
              </OnCue>
              <Row gap={14}>
                <OnCue cue="prompt" from="scale">
                  <Tag color={colors.prompt} size={24}>
                    Prompt · שורת הנחיה
                  </Tag>
                </OnCue>
                <OnCue cue="notype">
                  <Note size={24} color={colors.terminalDim}>
                    את סימן הדולר לא מקלידים
                  </Note>
                </OnCue>
              </Row>
            </div>
          </div>
        </Window>
      </OnCue>
    </SceneFrame>
  );
};

export const P1FirstCommands: React.FC = () => {
  const cues = useCues();

  return (
    <SceneFrame chapter={2}>
      <Row gap={50}>
        <Col gap={8}>
          <OnCue cue="loop" from="scale">
            <Tag color={colors.os} size={28}>
              כותבים פקודה
            </Tag>
          </OnCue>
          <Arrow
            to="down"
            length={46}
            amount={cues.at("ans")}
            color={colors.os}
          />
          <OnCue cue="ans" from="scale">
            <Tag color={colors.os} size={28}>
              מקבלים תשובה
            </Tag>
          </OnCue>
          <Arrow
            to="down"
            length={46}
            amount={cues.at("wait")}
            color={colors.os}
          />
          <OnCue cue="wait" from="scale">
            <Tag color={colors.os} solid size={28}>
              Bash ממתינה לפקודה הבאה
            </Tag>
          </OnCue>
        </Col>
        <Col gap={14}>
          <Terminal
            width={640}
            height={390}
            size={28}
            lines={[
              { cmd: "echo hello", cue: "echo", where: "~" },
              { out: "hello", cue: "enter", color: colors.terminalText },
              { cmd: "date", cue: "date" },
              {
                out: "Mon Oct 12 09:30:15 IDT 2026",
                cue: "dateout",
                color: colors.terminalText,
              },
              { cmd: "whoami", cue: "whoami" },
              { out: "user", cue: "whoout", color: colors.terminalText },
            ]}
          />
          <OnCue cue="enter" until="date" from="scale">
            <KeyCap
              label="Enter"
              pressed={cues.at("enter", { seconds: 0.2 })}
            />
          </OnCue>
        </Col>
      </Row>
    </SceneFrame>
  );
};
