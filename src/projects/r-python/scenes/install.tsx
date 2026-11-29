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
  FolderGlyph,
  KeyCap,
  Note,
  PathBook,
  Row,
  SceneFrame,
  Steps,
  Tag,
  Terminal,
  Title,
  Verdict,
  Window,
} from "../kit";
import { colors, headingFont, monoFont, tint } from "../theme";

const TEXT = colors.terminalText;
const R_BIN = "/c/Program Files/R/R-x.y.z/bin";
const BOOK = [
  "/mingw64/bin",
  "/usr/bin",
  "/c/Windows/System32",
  "/c/Windows",
] as const;

/** The name of a language as a large badge. */
const Badge: React.FC<{
  readonly name: string;
  readonly color: string;
  readonly size?: number;
}> = ({ name, color, size = 120 }) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        minWidth: px(size),
        height: px(size),
        boxSizing: "border-box",
        padding: `0 ${px(size * 0.22)}px`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: px(size * 0.3),
        backgroundColor: color,
        color: colors.surface,
        fontFamily: headingFont,
        fontSize: px(size * 0.58),
        fontWeight: 700,
      }}
    >
      {name}
    </div>
  );
};

export const P2RInstall: React.FC = () => {
  const cues = useCues();

  return (
    <SceneFrame chapter={5}>
      <Row gap={40}>
        <Col gap={14}>
          <OnCue cue="r" from="scale">
            <Badge name="R" color={colors.rlang} />
          </OnCue>
          <Row gap={8}>
            <OnCue cue="data">
              <Tag color={colors.rlang} size={22}>
                נתונים
              </Tag>
            </OnCue>
            <OnCue cue="stats">
              <Tag color={colors.rlang} size={22}>
                סטטיסטיקה
              </Tag>
            </OnCue>
            <OnCue cue="sci">
              <Tag color={colors.rlang} size={22}>
                מחקר מדעי
              </Tag>
            </OnCue>
          </Row>
          <OnCue cue="interp">
            <Note size={24} color={colors.ink} style={{ textAlign: "center" }}>
              מתקינים את התוכנה
              <br />
              שקוראת ומריצה קוד R
            </Note>
          </OnCue>
        </Col>
        <Col gap={18} align="flex-start">
          <OnCue cue="cran">
            <Row gap={14}>
              <AddressBar size={28}>CRAN</AddressBar>
              <Note size={24} color={colors.ink}>
                המאגר הרשמי של R
              </Note>
            </Row>
          </OnCue>
          <Steps
            ltr
            size={22}
            items={[
              { label: "Download R for Windows", cue: "dl" },
              { label: "base", cue: "base" },
            ]}
          />
          <OnCue cue="defaults">
            <Tag color={colors.ink} size={22}>
              התקנה עם הגדרות ברירת המחדל
            </Tag>
          </OnCue>
          <OnCue cue="reopen">
            <Row gap={14} align="flex-end">
              <Terminal
                width={430}
                height={140}
                size={30}
                lines={[{ cmd: "R", cue: "type", where: "~" }]}
              />
              <OnCue cue="enter" from="scale">
                <KeyCap
                  label="Enter"
                  pressed={cues.at("enter", { seconds: 0.2 })}
                />
              </OnCue>
            </Row>
          </OnCue>
        </Col>
      </Row>
    </SceneFrame>
  );
};

export const P2RNotFound: React.FC = () => {
  const cues = useCues();
  const scan = cues.at("installer", { seconds: 3.4, ease: "inOut" });

  return (
    <SceneFrame chapter={5}>
      <Row gap={40}>
        <Col gap={12} align="flex-start">
          <PathBook
            shown={cues.at("path")}
            scan={scan}
            width={480}
            size={22}
            entries={BOOK.map((text) => ({ text }))}
          />
          <OnCue cue="installer" from="scale">
            <Row gap={10}>
              <Verdict ok={false} size={30} />
              <Note size={24} color={colors.ink} weight={600}>
                תוכנת ההתקנה לא הוסיפה את התיקייה של R
              </Note>
            </Row>
          </OnCue>
        </Col>
        <Col gap={14}>
          <Terminal
            width={560}
            height={190}
            size={28}
            lines={[
              { cmd: "R", where: "~" },
              {
                out: "bash: R: command not found",
                cue: "err",
                color: colors.error,
              },
            ]}
          />
          <OnCue cue="but">
            <Note size={28} color={colors.ink} weight={700}>
              אבל הרגע התקנו את R!
            </Note>
          </OnCue>
          <OnCue cue="fix" from="scale">
            <Tag color={colors.os} solid size={26}>
              נפתור את זה בעצמנו
            </Tag>
          </OnCue>
        </Col>
      </Row>
    </SceneFrame>
  );
};

export const P2RFolder: React.FC = () => {
  const stagger = useCueStagger();

  return (
    <SceneFrame chapter={5}>
      <Col gap={18}>
        <OnCue cue="explorer" from="scale">
          <Window title="File Explorer" width={980} height={210}>
            <Col gap={20} align="flex-start">
              <Steps
                ltr
                mono
                size={26}
                color={colors.storage}
                items={[
                  { label: "C:", cue: "c" },
                  { label: "Program Files", cue: "pf" },
                  { label: "R", cue: "r" },
                  { label: "R-x.y.z", cue: "ver" },
                  { label: "bin", cue: "bin" },
                ]}
              />
              <Row gap={18} ltr>
                {(["c", "pf", "r", "ver", "bin"] as const).map((cue) => (
                  <FolderGlyph
                    key={cue}
                    size={62}
                    shown={stagger(cue, 0)}
                    open={cue === "bin"}
                  />
                ))}
              </Row>
            </Col>
          </Window>
        </OnCue>
        <Row gap={24}>
          <OnCue cue="alt">
            <Card pad={12} dashed>
              <Col gap={2} align="flex-start">
                <Note size={22}>הותקן ללא הרשאות מנהל? ייתכן שכאן:</Note>
                <OnCue cue="appdata" from="none">
                  <Note size={22} mono color={colors.ink} weight={700}>
                    {"AppData\\Local\\Programs\\R"}
                  </Note>
                </OnCue>
              </Col>
            </Card>
          </OnCue>
          <OnCue cue="copy" from="scale">
            <Row gap={12}>
              <Tag color={colors.storage} solid size={22}>
                מעתיקים את הנתיב המלא
              </Tag>
              <Tag color={colors.storage} mono size={22}>
                {"C:\\Program Files\\R\\R-x.y.z\\bin"}
              </Tag>
            </Row>
          </OnCue>
        </Row>
      </Col>
    </SceneFrame>
  );
};

/** A button of a dialog. */
const DialogButton: React.FC<{
  readonly label: string;
  readonly lit: number;
}> = ({ label, lit }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        padding: `${px(5)}px ${px(20)}px`,
        borderRadius: px(8),
        border: `${px(2.5)}px solid ${lit > 0.5 ? colors.os : colors.muted}`,
        backgroundColor: tint(colors.os, mix(0, 30, lit)),
        fontFamily: monoFont,
        fontSize: px(21),
        fontWeight: 700,
        color: colors.ink,
        scale: mix(1, 1.08, lit),
      }}
    >
      {label}
    </div>
  );
};

export const P2EnvVars: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const selected = cues.at("sel");
  const pasted = cues.at("paste");
  const added = cues.at("book");
  const pulse = (cue: string) =>
    cues.at(cue, { seconds: 0.25 }) * (1 - cues.at(cue, { seconds: 1.4 }) ** 4);

  return (
    <SceneFrame chapter={5}>
      <Row gap={22} align="flex-start">
        <Col gap={12} align="flex-start">
          <OnCue cue="what">
            <Title size={30} color={colors.os}>
              מה עשינו?
            </Title>
          </OnCue>
          <PathBook
            shown={added}
            width={430}
            size={19}
            entries={[
              ...BOOK.map((text) => ({ text })),
              { text: R_BIN, shown: added, lit: added, color: colors.rlang },
            ]}
          />
          <OnCue cue="reopen" from="scale">
            <Tag color={colors.os} solid size={21}>
              סוגרים ופותחים מחדש את Git Bash
            </Tag>
          </OnCue>
        </Col>
        <OnCue cue="user" from="scale">
          <Window
            title="Environment Variables"
            width={440}
            height={330}
            pad={14}
          >
            <Col gap={10} align="stretch">
              <Note size={20} mono color={colors.ink} weight={700}>
                User variables
              </Note>
              <OnCue cue="path" from="none">
                <div
                  style={{
                    padding: `${px(5)}px ${px(12)}px`,
                    borderRadius: px(8),
                    border: `${px(2.5)}px solid ${selected > 0.5 ? colors.os : colors.line}`,
                    backgroundColor: tint(colors.os, mix(0, 18, selected)),
                    fontFamily: monoFont,
                    fontSize: px(24),
                    fontWeight: 700,
                    color: colors.ink,
                  }}
                >
                  Path
                </div>
              </OnCue>
              <div
                style={{
                  width: "55%",
                  height: px(16),
                  borderRadius: px(8),
                  backgroundColor: colors.line,
                }}
              />
              <Row gap={10} ltr>
                <DialogButton label="Edit" lit={pulse("ed")} />
                <DialogButton label="New" lit={pulse("new")} />
                <DialogButton label="OK" lit={pulse("ok")} />
              </Row>
              <div
                style={{
                  marginTop: px(4),
                  padding: `${px(6)}px ${px(10)}px`,
                  borderRadius: px(8),
                  border: `${px(2.5)}px dashed ${colors.rlang}`,
                  fontFamily: monoFont,
                  fontSize: px(18),
                  fontWeight: 700,
                  color: colors.ink,
                  opacity: cues.at("new"),
                  minHeight: px(28),
                }}
              >
                <span style={{ opacity: pasted }}>
                  {"C:\\Program Files\\R\\R-x.y.z\\bin"}
                </span>
              </div>
            </Col>
          </Window>
        </OnCue>
        <Col gap={12} align="flex-start" style={{ width: px(330) }}>
          <OnCue cue="start">
            <Note size={22}>תפריט ההתחלה של Windows</Note>
          </OnCue>
          <OnCue cue="search" from="scale">
            <AddressBar icon="search" size={21}>
              environment variables
            </AddressBar>
          </OnCue>
          <OnCue cue="edit">
            <Note size={20} mono color={colors.ink} weight={700}>
              Edit environment variables for your account
            </Note>
          </OnCue>
          <OnCue cue="def">
            <Card color={colors.os} fill={10} pad={12}>
              <Note size={22} color={colors.ink}>
                משתני סביבה: הגדרות שתוכנות מקבלות כשהן מתחילות לפעול
              </Note>
            </Card>
          </OnCue>
        </Col>
      </Row>
    </SceneFrame>
  );
};

const PYTHON_USES = [
  ["data", "ניתוח נתונים"],
  ["auto", "אוטומציה"],
  ["research", "מחקר"],
  ["ai", "בינה מלאכותית"],
] as const;

export const P3PythonIntro: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  return (
    <SceneFrame chapter={5}>
      <Row gap={56}>
        <Col gap={18}>
          <Row gap={16}>
            <Badge name="R" color={colors.rlang} size={64} />
            <Arrow length={60} amount={cues.at("py")} color={colors.os} />
            <OnCue cue="py" from="scale">
              <Badge name="Python" color={colors.python} />
            </OnCue>
          </Row>
          <Row gap={10} wrap justify="center" style={{ width: px(420) }}>
            {PYTHON_USES.map(([cue, label]) => (
              <OnCue key={cue} cue={cue}>
                <Tag color={colors.python} size={24}>
                  {label}
                </Tag>
              </OnCue>
            ))}
          </Row>
        </Col>
        <Col gap={20} align="flex-start">
          <OnCue cue="site" from="scale">
            <AddressBar size={32}>python.org</AddressBar>
          </OnCue>
          <Steps
            ltr
            size={26}
            color={colors.python}
            items={[
              { label: "Downloads", cue: "dl" },
              { label: "Windows", cue: "win" },
            ]}
          />
        </Col>
      </Row>
    </SceneFrame>
  );
};

/** A checkbox that is ticked as `checked` goes from 0 to 1. */
const Checkbox: React.FC<{ readonly checked: number }> = ({ checked }) => {
  const { px } = useLayout();
  return (
    <svg viewBox="0 0 24 24" width={px(40)} height={px(40)}>
      <rect
        x={2}
        y={2}
        width={20}
        height={20}
        rx={4}
        fill={checked > 0.5 ? colors.ram : colors.surface}
        stroke={checked > 0.5 ? colors.ram : colors.ink}
        strokeWidth={2.4}
      />
      <path
        d="M6.5 12.5l3.6 3.6L17.5 8.5"
        fill="none"
        stroke={colors.surface}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={checked}
      />
    </svg>
  );
};

export const P3PythonInstall: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const focus = cues.at("box");
  const ticked = cues.at("tick", { seconds: 0.3 });
  const adds = cues.at("adds");

  return (
    <SceneFrame chapter={5}>
      <Row gap={36}>
        <Col gap={14} align="flex-start">
          <OnCue cue="meaning">
            <Note size={26} color={colors.ink} weight={600}>
              עכשיו ברור מה התיבה מבקשת:
            </Note>
          </OnCue>
          <PathBook
            shown={cues.at("meaning")}
            width={470}
            size={20}
            entries={[
              { text: "/c/Windows/System32" },
              {
                text: R_BIN,
                lit: cues.at("manual"),
                color: colors.rlang,
              },
              {
                text: ".../Python/",
                shown: adds,
                lit: adds,
                color: colors.python,
              },
            ]}
          />
          <Row gap={10}>
            <OnCue cue="adds" from="scale">
              <Tag color={colors.python} solid size={21}>
                Python: תוכנת ההתקנה מוסיפה
              </Tag>
            </OnCue>
            <OnCue cue="manual" from="scale">
              <Tag color={colors.rlang} size={21}>
                R: הוספנו ידנית
              </Tag>
            </OnCue>
          </Row>
        </Col>
        <Col gap={12}>
          <OnCue cue="classic" from="scale">
            <Window title="Python 3 Setup" width={560} height={290} pad={20}>
              <Col gap={22} align="stretch">
                <div
                  style={{
                    alignSelf: "flex-start",
                    padding: `${px(12)}px ${px(30)}px`,
                    borderRadius: px(12),
                    border: `${px(3)}px solid ${colors.python}`,
                    backgroundColor: tint(colors.python, 16),
                    fontFamily: headingFont,
                    fontSize: px(32),
                    fontWeight: 700,
                    color: colors.ink,
                    opacity: mix(1, 0.4, focus * (1 - ticked)),
                  }}
                >
                  Install Now
                </div>
                <div style={{ flex: 1 }} />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: px(14),
                    padding: px(10),
                    borderRadius: px(12),
                    border: `${px(3)}px solid color-mix(in srgb, ${colors.ram} ${Math.round(focus * 100)}%, transparent)`,
                    backgroundColor: tint(colors.ram, mix(0, 14, focus)),
                    fontFamily: monoFont,
                    fontSize: px(25),
                    fontWeight: 700,
                    color: colors.ink,
                    opacity: cues.at("box") > 0 ? 1 : 0.55,
                  }}
                >
                  <Checkbox checked={ticked} />
                  Add python.exe to PATH
                </div>
              </Col>
            </Window>
          </OnCue>
          <OnCue cue="before" until="meaning" from="scale">
            <Tag color={colors.cpu} solid size={24}>
              לפני שלוחצים על Install Now
            </Tag>
          </OnCue>
        </Col>
      </Row>
    </SceneFrame>
  );
};

export const P3InstallManager: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();

  return (
    <SceneFrame chapter={5}>
      <Col gap={22}>
        <Row gap={22}>
          <Col gap={14} align="stretch">
            <Card pad={14}>
              <Note size={26} color={colors.ink} weight={600}>
                קובץ ההתקנה הקלאסי
              </Note>
            </Card>
            <OnCue cue="mgr">
              <Card color={colors.python} fill={10} pad={14}>
                <Col gap={4} align="flex-start">
                  <Title size={30} color={colors.python} ltr>
                    Python install manager
                  </Title>
                  <OnCue cue="also" from="none">
                    <Note size={22} color={colors.ink}>
                      אפשר להשתמש גם בו
                    </Note>
                  </OnCue>
                  <OnCue cue="confirm" from="none">
                    <Note size={22} color={colors.ink} weight={700}>
                      ולאשר את ההוספה ל-PATH, אם האפשרות מופיעה
                    </Note>
                  </OnCue>
                </Col>
              </Card>
            </OnCue>
          </Col>
          <Arrow length={100} amount={cues.at("goal")} color={colors.os} />
          <OnCue cue="goal" from="scale">
            <Card color={colors.os} fill={14} pad={22}>
              <Col gap={8}>
                <Note size={24}>המטרה בשני המקרים</Note>
                <Row gap={12} ltr>
                  <Tag color={colors.ink} solid size={28} ltr>
                    Bash
                  </Tag>
                  <Icon icon="search" size={px(44)} color={colors.os} />
                  <Tag color={colors.python} solid size={28} ltr>
                    Python
                  </Tag>
                </Row>
              </Col>
            </Card>
          </OnCue>
        </Row>
        <OnCue cue="env">
          <Row gap={12}>
            <Note size={26} color={colors.ink}>
              בחלון משתני הסביבה אפשר לראות
            </Note>
            <OnCue cue="added" from="scale">
              <Tag color={colors.ram} size={24}>
                את הנתיבים שנוספו
              </Tag>
            </OnCue>
          </Row>
        </OnCue>
      </Col>
    </SceneFrame>
  );
};

/** A switch that slides off as `off` goes from 0 to 1. */
const Switch: React.FC<{ readonly label: string; readonly off: number }> = ({
  label,
  off,
}) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: px(18),
        fontFamily: monoFont,
        fontSize: px(21),
        fontWeight: 600,
        color: colors.ink,
      }}
    >
      <span>{label}</span>
      <div
        style={{
          width: px(58),
          height: px(30),
          borderRadius: px(15),
          backgroundColor: off > 0.5 ? colors.line : colors.ram,
          position: "relative",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: px(4),
            left: px(mix(32, 4, off)),
            width: px(22),
            height: px(22),
            borderRadius: px(11),
            backgroundColor: colors.surface,
          }}
        />
      </div>
    </div>
  );
};

export const P3PythonCheck: React.FC = () => {
  const stagger = useCueStagger();

  return (
    <SceneFrame chapter={5}>
      <Row gap={30} align="flex-start">
        <OnCue cue="store">
          <Card color={colors.cpu} pad={18} width={500}>
            <Col gap={12} align="flex-start">
              <Title size={28} color={colors.cpu}>
                נפתחה Microsoft Store במקום Python?
              </Title>
              <OnCue cue="settings">
                <Note size={24} color={colors.ink}>
                  בהגדרות של Windows מחפשים:
                </Note>
              </OnCue>
              <OnCue cue="alias" from="scale">
                <Tag color={colors.ink} size={21} ltr>
                  Manage app execution aliases
                </Tag>
              </OnCue>
              <OnCue cue="off" style={{ width: "100%" }}>
                <Col gap={8} align="stretch">
                  <Switch
                    label="App Installer  python.exe"
                    off={stagger("off", 1, 0.5)}
                  />
                  <Switch
                    label="App Installer  python3.exe"
                    off={stagger("off", 2, 0.5)}
                  />
                </Col>
              </OnCue>
            </Col>
          </Card>
        </OnCue>
        <OnCue cue="reopen">
          <Terminal
            width={640}
            height={300}
            size={27}
            lines={[
              { cmd: "which python", cue: "which", where: "~" },
              {
                out: "/c/Users/user/.../Python/python",
                cue: "path",
                color: TEXT,
              },
              { cmd: "python --version", cue: "ver" },
              { out: "Python 3.x.x", cue: "shows", color: TEXT },
            ]}
          />
        </OnCue>
      </Row>
    </SceneFrame>
  );
};

export const P3PythonRepl: React.FC = () => {
  return (
    <SceneFrame chapter={5}>
      <Row gap={36}>
        <Col gap={16} align="flex-start">
          <OnCue cue="sign" from="scale">
            <Card
              color={colors.terminal}
              pad={14}
              style={{ backgroundColor: colors.terminal }}
            >
              <Title
                size={76}
                color={colors.path}
                ltr
                style={{ fontFamily: monoFont }}
              >
                {">>>"}
              </Title>
            </Card>
          </OnCue>
          <OnCue cue="three">
            <Note size={26} color={colors.ink} weight={600}>
              שלושה סימני &quot;גדול מ&quot;
            </Note>
          </OnCue>
          <OnCue cue="recv">
            <Note size={26} color={colors.ink}>
              המפרש של Python מקבל את ההוראות
            </Note>
          </OnCue>
          <OnCue cue="proc" from="scale">
            <Row gap={10}>
              <Tag color={colors.os} mono size={22}>
                python.exe
              </Tag>
              <Note size={22}>תהליך במנהל המשימות</Note>
            </Row>
          </OnCue>
        </Col>
        <Terminal
          width={640}
          height={370}
          size={27}
          lines={[
            { cmd: "python", cue: "type", where: "~" },
            { out: "Python 3.x.x ...", cue: "enter" },
            { cmd: "2 + 2", cue: "sum", prompt: ">>>", promptCue: "enter" },
            { out: "4", cue: "four", color: TEXT },
            { cmd: 'print("Hello Python")', cue: "print", prompt: ">>>" },
            { out: "Hello Python", cue: "got", color: TEXT },
          ]}
        />
      </Row>
    </SceneFrame>
  );
};

export const P3Winpty: React.FC = () => {
  const { px } = useLayout();
  return (
    <SceneFrame chapter={5}>
      <Col gap={22}>
        <OnCue cue="if">
          <Row gap={14}>
            <Icon icon="idea" size={px(50)} color={colors.storage} />
            <Title size={36}>שורת ההנחיה לא מופיעה ב-Git Bash?</Title>
          </Row>
        </OnCue>
        <Row gap={22}>
          <OnCue cue="opt2">
            <Terminal
              width={470}
              height={130}
              size={30}
              lines={[{ cmd: "winpty python", cue: "opt2" }]}
            />
          </OnCue>
          <OnCue cue="opt2" from="none">
            <Note size={30} color={colors.ink} weight={700}>
              או
            </Note>
          </OnCue>
          <OnCue cue="opt1">
            <Terminal
              width={470}
              height={130}
              size={30}
              lines={[{ cmd: "python -i", cue: "opt1" }]}
            />
          </OnCue>
        </Row>
      </Col>
    </SceneFrame>
  );
};

export const P3NameError: React.FC = () => {
  return (
    <SceneFrame chapter={5}>
      <Row gap={30}>
        <Col gap={16} align="flex-start">
          <OnCue cue="bash">
            <Row gap={12}>
              <Tag color={colors.ink} solid size={26} ltr>
                Bash
              </Tag>
              <Verdict ok size={34} />
              <Note size={26} color={colors.ink}>
                מכירה את pwd
              </Note>
            </Row>
          </OnCue>
          <OnCue cue="py">
            <Row gap={12}>
              <Tag color={colors.python} solid size={26} ltr>
                Python
              </Tag>
              <Verdict ok={false} size={34} />
              <OnCue cue="unknown" from="none">
                <Note size={26} color={colors.ink}>
                  שם שהיא לא מכירה
                </Note>
              </OnCue>
            </Row>
          </OnCue>
          <OnCue cue="each" from="scale">
            <Card color={colors.os} fill={12} pad={14}>
              <Note size={26} color={colors.ink} weight={700}>
                לכל מפרש השפה שלו והחוקים שלו
              </Note>
            </Card>
          </OnCue>
          <OnCue cue="back" from="scale">
            <Tag color={colors.ram} size={24}>
              שוב עובדים מול Bash
            </Tag>
          </OnCue>
        </Col>
        <Terminal
          width={680}
          height={300}
          size={26}
          lines={[
            { cmd: "pwd", cue: "pwd", prompt: ">>>" },
            {
              out: "NameError: name 'pwd' is not defined",
              cue: "err",
              color: colors.error,
            },
            { cmd: "exit()", cue: "exit", prompt: ">>>" },
            { cmd: "", cue: "dollar", where: "~" },
          ]}
        />
      </Row>
    </SceneFrame>
  );
};

const PROMPTS = [
  ["bash", "$", "Bash", colors.prompt],
  ["r", ">", "R", "#7CB7FF"],
  ["py", ">>>", "Python", colors.path],
] as const;

export const P3Prompts: React.FC = () => {
  const { px } = useLayout();
  return (
    <SceneFrame chapter={5}>
      <Col gap={26}>
        <OnCue cue="who">
          <Title size={42}>שורת ההנחיה מגלה מי מקבל את ההוראות</Title>
        </OnCue>
        <Row gap={24} ltr>
          {PROMPTS.map(([cue, sign, name, color]) => (
            <OnCue key={cue} cue={cue} from="scale">
              <div
                style={{
                  width: px(300),
                  height: px(220),
                  borderRadius: px(20),
                  backgroundColor: colors.terminal,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: px(12),
                }}
              >
                <div
                  dir="ltr"
                  style={{
                    fontFamily: monoFont,
                    fontSize: px(92),
                    fontWeight: 700,
                    lineHeight: 1,
                    color,
                  }}
                >
                  {sign}
                </div>
                <div
                  dir="ltr"
                  style={{
                    fontFamily: headingFont,
                    fontSize: px(38),
                    fontWeight: 700,
                    color: colors.terminalText,
                  }}
                >
                  {name}
                </div>
              </div>
            </OnCue>
          ))}
        </Row>
      </Col>
    </SceneFrame>
  );
};
