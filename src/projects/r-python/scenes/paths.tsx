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
  Bar,
  Card,
  Col,
  FileGlyph,
  FolderGlyph,
  KeyCap,
  Marked,
  Note,
  PathBook,
  Row,
  SceneFrame,
  Tag,
  Term,
  Terminal,
  Title,
  Window,
} from "../kit";
import { colors, monoFont, tint } from "../theme";

const TEXT = colors.terminalText;
const LISTING = "#7CB7FF";

const NODES = {
  c: { x: 320, y: 26, label: "C:", file: false },
  pf: { x: 110, y: 112, label: "Program Files", file: false },
  users: { x: 320, y: 112, label: "Users", file: false },
  win: { x: 530, y: 112, label: "Windows", file: false },
  user: { x: 320, y: 198, label: "user", file: false },
  sys: { x: 530, y: 198, label: "System32", file: false },
  data: { x: 215, y: 286, label: "data.csv", file: true },
  proj: { x: 400, y: 286, label: "my_science_project", file: false },
  calc: { x: 560, y: 286, label: "calc.exe", file: true },
} as const;

type NodeId = keyof typeof NODES;

const EDGES: readonly (readonly [NodeId, NodeId])[] = [
  ["c", "pf"],
  ["c", "users"],
  ["c", "win"],
  ["users", "user"],
  ["win", "sys"],
  ["user", "data"],
  ["user", "proj"],
  ["sys", "calc"],
];

/**
 * The file system as an upside-down tree. `shown` and `lit` give each node
 * a value from 0 to 1; the marker shows where we are standing.
 */
const FsTree: React.FC<{
  readonly shown?: Partial<Record<NodeId, number>>;
  readonly lit?: Partial<Record<NodeId, number>>;
  readonly only?: readonly NodeId[];
  readonly marker?: {
    readonly from: NodeId;
    readonly to?: NodeId;
    readonly amount?: number;
    readonly shown?: number;
  };
  readonly scale?: number;
}> = ({ shown = {}, lit = {}, only, marker, scale = 1 }) => {
  const { px } = useLayout();
  const u = (value: number) => px(value * scale);
  const ids = (Object.keys(NODES) as NodeId[]).filter(
    (id) => !only || only.includes(id),
  );
  const amount = (id: NodeId) => shown[id] ?? 1;
  const markerX = marker
    ? mix(
        NODES[marker.from].x,
        NODES[marker.to ?? marker.from].x,
        marker.amount ?? 0,
      )
    : 0;
  const markerY = marker
    ? mix(
        NODES[marker.from].y,
        NODES[marker.to ?? marker.from].y,
        marker.amount ?? 0,
      )
    : 0;

  return (
    <div
      dir="ltr"
      style={{
        position: "relative",
        width: u(670),
        height: u(320),
        flexShrink: 0,
      }}
    >
      <svg
        viewBox="0 0 670 320"
        width={u(670)}
        height={u(320)}
        style={{ position: "absolute", inset: 0 }}
      >
        {EDGES.filter(([a, b]) => ids.includes(a) && ids.includes(b)).map(
          ([a, b]) => {
            const both = Math.min(lit[a] ?? 0, lit[b] ?? 0);
            return (
              <line
                key={`${a}-${b}`}
                x1={NODES[a].x}
                y1={NODES[a].y + 16}
                x2={NODES[b].x}
                y2={NODES[b].y - 16}
                stroke={both > 0.5 ? colors.os : colors.muted}
                strokeWidth={both > 0.5 ? 5 : 3}
                strokeLinecap="round"
                opacity={amount(b)}
              />
            );
          },
        )}
      </svg>
      {ids.map((id) => {
        const node = NODES[id];
        const on = lit[id] ?? 0;
        const tone = node.file ? colors.ink : colors.storage;
        return (
          <div
            key={id}
            style={{
              position: "absolute",
              left: u(node.x),
              top: u(node.y),
              translate: "-50% -50%",
              display: "flex",
              alignItems: "center",
              gap: u(6),
              padding: `${u(4)}px ${u(10)}px`,
              borderRadius: u(10),
              border: `${u(2.5)}px solid ${on > 0.5 ? colors.os : tone}`,
              backgroundColor:
                on > 0.5 ? tint(colors.os, 22) : tint(tone, node.file ? 0 : 14),
              fontFamily: monoFont,
              fontSize: u(19),
              fontWeight: 700,
              color: colors.ink,
              whiteSpace: "nowrap",
              opacity: Math.min(1, amount(id) * 1.5),
              scale: mix(0.6, 1, amount(id)),
            }}
          >
            {node.label}
          </div>
        );
      })}
      {marker ? (
        <div
          style={{
            position: "absolute",
            left: u(markerX),
            top: u(markerY - 46),
            translate: "-50% -50%",
            opacity: marker.shown ?? 1,
          }}
        >
          <Icon
            icon="location"
            size={u(40)}
            color={colors.os}
            strokeWidth={2.4}
          />
        </div>
      ) : null}
    </div>
  );
};

/** The words behind a command, with their initials picked out. */
const Initials: React.FC<{
  readonly command: string;
  readonly words: readonly string[];
  readonly size?: number;
}> = ({ command, words, size = 34 }) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: px(14),
        fontSize: px(size),
        fontWeight: 600,
        color: colors.ink,
      }}
    >
      <span
        style={{
          fontFamily: monoFont,
          fontWeight: 700,
          color: colors.os,
        }}
      >
        {command}
      </span>
      <span style={{ color: colors.muted }}>=</span>
      {words.map((word) => (
        <span key={word}>
          <span style={{ color: colors.os, fontWeight: 800 }}>
            {word.charAt(0)}
          </span>
          {word.slice(1)}
        </span>
      ))}
    </div>
  );
};

export const P2Calc: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const opened = cues.at("open") * (1 - cues.at("close", { seconds: 0.4 }));
  const listed = cues.at("row") * (1 - cues.at("end", { seconds: 0.4 }));
  const freed = cues.at("free", { seconds: 0.8 });

  return (
    <SceneFrame chapter={3}>
      <Row gap={24} align="flex-start">
        <OnCue cue="tm">
          <Window title="Task Manager" width={430} height={300} pad={16}>
            <Col gap={10} align="stretch">
              <Note size={20} mono>
                Processes
              </Note>
              {[0.7, 0.5].map((width) => (
                <div
                  key={width}
                  style={{
                    width: `${width * 100}%`,
                    height: px(18),
                    borderRadius: px(9),
                    backgroundColor: colors.line,
                  }}
                />
              ))}
              <div
                style={{
                  padding: `${px(6)}px ${px(12)}px`,
                  borderRadius: px(10),
                  border: `${px(2.5)}px solid ${colors.os}`,
                  backgroundColor: tint(colors.os, 14),
                  fontFamily: monoFont,
                  fontSize: px(24),
                  fontWeight: 700,
                  color: colors.ink,
                  opacity: listed,
                  scale: `1 ${mix(0.4, 1, listed)}`,
                }}
              >
                Calculator
              </div>
              <Row gap={12} justify="space-between">
                <Bar
                  amount={0.46 + 0.16 * listed}
                  color={colors.ram}
                  width={210}
                />
                <div dir="rtl">
                  <Note size={20} color={colors.ink}>
                    זיכרון בשימוש
                  </Note>
                </div>
              </Row>
              <div dir="rtl" style={{ opacity: freed }}>
                <Tag color={colors.ram} size={20}>
                  הזיכרון שוחרר
                </Tag>
              </div>
            </Col>
          </Window>
        </OnCue>
        <div style={{ opacity: opened, scale: mix(0.7, 1, opened) }}>
          <Window title="Calculator" width={230} height={300} pad={14}>
            <div
              style={{
                height: px(54),
                marginBottom: px(10),
                borderRadius: px(8),
                backgroundColor: tint(colors.ink, 8),
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                padding: `0 ${px(12)}px`,
                fontFamily: monoFont,
                fontSize: px(34),
                fontWeight: 700,
                color: colors.ink,
              }}
            >
              0
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: px(6),
              }}
            >
              {Array.from({ length: 16 }, (_, index) => (
                <div
                  key={index}
                  style={{
                    height: px(34),
                    borderRadius: px(6),
                    backgroundColor:
                      index % 4 === 3 ? tint(colors.os, 35) : colors.line,
                  }}
                />
              ))}
            </div>
          </Window>
        </div>
        <Col gap={14}>
          <Terminal
            width={420}
            height={170}
            size={30}
            lines={[{ cmd: "calc", cue: "type", where: "~" }]}
          />
          <OnCue cue="enter" from="scale">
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

const BOOK = [
  "/mingw64/bin",
  "/usr/bin",
  "/c/Windows/System32",
  "/c/Windows",
] as const;

export const P2PathQuestion: React.FC = () => {
  const cues = useCues();
  const stagger = useCueStagger();
  const scan =
    cues.at("search", { seconds: 4.2, ease: "inOut" }) *
    (cues.passed("found") ? 0 : 1);
  const found = cues.at("found");

  return (
    <SceneFrame chapter={3}>
      <Row gap={50}>
        <Col gap={16} align="flex-start">
          <OnCue cue="how">
            <Title size={38}>איך Bash ידעה איפה המחשבון?</Title>
          </OnCue>
          <OnCue cue="name">
            <Row gap={12}>
              <Tag color={colors.ink} mono size={28}>
                calc
              </Tag>
              <Note size={26} color={colors.ink}>
                רק השם, בלי הכתובת של הקובץ
              </Note>
            </Row>
          </OnCue>
          <Row gap={16} align="baseline">
            <OnCue cue="path" from="scale">
              <Title size={84} color={colors.os} ltr>
                PATH
              </Title>
            </OnCue>
            <OnCue cue="env">
              <Note size={28} color={colors.ink} weight={600}>
                משתנה סביבה
              </Note>
            </OnCue>
          </Row>
          <OnCue cue="run" from="scale">
            <Tag color={colors.os} solid size={24}>
              נמצאה: מערכת ההפעלה מריצה אותה
            </Tag>
          </OnCue>
        </Col>
        <PathBook
          shown={cues.at("list")}
          title={cues.at("book")}
          scan={scan}
          stopAt={2}
          entries={BOOK.map((text, index) => ({
            text,
            shown: stagger("list", index, 0.18),
            lit: index === 2 ? found : 0,
          }))}
        />
      </Row>
    </SceneFrame>
  );
};

export const P2Which: React.FC = () => {
  return (
    <SceneFrame chapter={3}>
      <Row gap={30}>
        <Col gap={18} align="flex-start" style={{ flexShrink: 0 }}>
          <OnCue cue="shows">
            <Col gap={2} align="flex-start">
              <Tag color={colors.os} mono size={26}>
                which
              </Tag>
              <Note size={24} color={colors.ink}>
                איפה Bash מצאה את התוכנה
              </Note>
            </Col>
          </OnCue>
          <OnCue cue="colons">
            <Col gap={2} align="flex-start">
              <Tag color={colors.storage} mono size={26}>
                :
              </Tag>
              <Note size={24} color={colors.ink}>
                נקודתיים מפרידות בין התיקיות
              </Note>
            </Col>
          </OnCue>
          <OnCue cue="val">
            <Col gap={2} align="flex-start">
              <Tag color={colors.ram} mono size={26}>
                $PATH
              </Tag>
              <Note size={24} color={colors.ink}>
                הדולר מבקש את הערך של המשתנה
              </Note>
            </Col>
          </OnCue>
        </Col>
        <Terminal
          width={800}
          height={340}
          size={27}
          lines={[
            { cmd: "which calc", cue: "which", where: "~" },
            {
              out: "/c/WINDOWS/system32/calc",
              cue: "shows",
              color: TEXT,
              marks: [{ match: "system32", cue: "sys" }],
            },
            {
              cmd: "echo $PATH",
              cue: "echo",
              marks: [{ match: "$PATH", cue: "val", color: colors.prompt }],
            },
            {
              out: "/mingw64/bin:/usr/bin:/c/Users/user/bin:\n/c/WINDOWS/system32:/c/WINDOWS:...",
              cue: "list",
              color: TEXT,
              marks: [{ match: ":", all: true, cue: "colons" }],
            },
          ]}
        />
      </Row>
    </SceneFrame>
  );
};

const REASONS = [
  ["r1", "שגיאת הקלדה בשם התוכנה"],
  ["r2", "התוכנה לא מותקנת במחשב"],
  ["r3", "מותקנת, אבל התיקייה שלה לא ב-PATH"],
] as const;

export const P2NotFound: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const third = cues.at("notin");

  return (
    <SceneFrame chapter={3}>
      <Col gap={20}>
        <Row gap={36} align="flex-start">
          <Col gap={12} align="flex-start">
            <OnCue cue="three">
              <Note size={26} color={colors.ink} weight={600}>
                שלוש סיבות נפוצות להודעה:
              </Note>
            </OnCue>
            {REASONS.map(([cue, label], index) => (
              <OnCue key={cue} cue={cue}>
                <Row gap={12}>
                  <div
                    style={{
                      width: px(44),
                      height: px(44),
                      borderRadius: px(22),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor:
                        index === 2 && third > 0.5 ? colors.cpu : colors.ink,
                      color: colors.surface,
                      fontSize: px(26),
                      fontWeight: 700,
                    }}
                  >
                    {index + 1}
                  </div>
                  <Note
                    size={28}
                    color={colors.ink}
                    weight={index === 2 && third > 0.5 ? 700 : 500}
                  >
                    {label}
                  </Note>
                </Row>
              </OnCue>
            ))}
            <OnCue cue="later" from="scale">
              <Tag color={colors.cpu} size={22}>
                בשלישית ניתקל כשנתקין את R
              </Tag>
            </OnCue>
          </Col>
          <Terminal
            width={600}
            height={220}
            size={28}
            lines={[
              { cmd: "calcc", cue: "type", where: "~" },
              {
                out: "bash: calcc: command not found",
                cue: "err",
                color: colors.error,
              },
            ]}
          />
        </Row>
        <OnCue cue="takeaway">
          <Card color={colors.os} fill={12} pad={14}>
            <Row gap={12}>
              <Title size={30} color={colors.os} ltr>
                PATH
              </Title>
              <Note size={28} color={colors.ink} weight={600}>
                מפעילים תוכנה לפי השם, בלי הכתובת המלאה
              </Note>
            </Row>
          </Card>
        </OnCue>
      </Col>
    </SceneFrame>
  );
};

export const P2FileTree: React.FC = () => {
  const cues = useCues();
  const stagger = useCueStagger();
  const trace = cues.at("loc");

  return (
    <SceneFrame chapter={3}>
      <Row gap={30}>
        <Col gap={14} align="flex-start">
          <OnCue cue="tree">
            <Title size={44}>עץ הפוך</Title>
          </OnCue>
          <OnCue cue="root">
            <Note size={28} color={colors.ink}>
              השורש למעלה: בדרך כלל כונן C
            </Note>
          </OnCue>
          <OnCue cue="folders">
            <Note size={28} color={colors.ink}>
              תיקיות בתוך תיקיות
            </Note>
          </OnCue>
          <OnCue cue="leaves">
            <Note size={28} color={colors.ink}>
              ובקצוות: הקבצים
            </Note>
          </OnCue>
          <OnCue cue="addr">
            <Col gap={6} align="flex-start">
              <Row gap={12} align="baseline">
                <Note size={26}>לכל קובץ יש כתובת:</Note>
                <OnCue cue="path" from="scale">
                  <Term he="נתיב" en="Path" color={colors.os} size={38} />
                </OnCue>
              </Row>
              <OnCue cue="loc">
                <Tag color={colors.os} mono size={24}>
                  C:\Windows\System32\calc.exe
                </Tag>
              </OnCue>
            </Col>
          </OnCue>
        </Col>
        <FsTree
          only={["c", "pf", "users", "win", "user", "sys", "data", "calc"]}
          shown={{
            c: cues.at("root"),
            pf: stagger("folders", 0, 0.15),
            users: stagger("folders", 1, 0.15),
            win: stagger("folders", 2, 0.15),
            user: stagger("sub", 0, 0.15),
            sys: stagger("sub", 1, 0.15),
            data: stagger("leaves", 0, 0.15),
            calc: stagger("leaves", 1, 0.15),
          }}
          lit={{ c: trace, win: trace, sys: trace, calc: trace }}
        />
      </Row>
    </SceneFrame>
  );
};

/** A path in large type, with its separators marked on a cue. */
const BigPath: React.FC<{
  readonly text: string;
  readonly match: string;
  readonly cue: string;
  readonly color: string;
}> = ({ text, match, cue, color }) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        fontFamily: monoFont,
        fontSize: px(50),
        fontWeight: 700,
        color: colors.ink,
        whiteSpace: "pre",
      }}
    >
      <Marked text={text} marks={[{ match, all: true, cue, color }]} />
    </div>
  );
};

export const P2SlashesHome: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();

  return (
    <SceneFrame chapter={3}>
      <Col gap={22} align="flex-start">
        <OnCue cue="win">
          <Row gap={22}>
            <div style={{ width: px(170) }}>
              <Tag color={colors.ink} size={26} ltr>
                Windows
              </Tag>
            </div>
            <BigPath
              text={"C:\\Users\\user"}
              match={"\\"}
              cue="back"
              color={colors.storage}
            />
            <OnCue cue="back">
              <Note size={26} color={colors.ink}>
                לוכסן הפוך
              </Note>
            </OnCue>
          </Row>
        </OnCue>
        <OnCue cue="bash">
          <Row gap={22}>
            <div style={{ width: px(170) }}>
              <Tag color={colors.os} size={26} ltr>
                Git Bash
              </Tag>
            </div>
            <BigPath
              text="/c/Users/user"
              match="/"
              cue="fwd"
              color={colors.prompt}
            />
            <OnCue cue="fwd">
              <Note size={26} color={colors.ink}>
                לוכסן רגיל
              </Note>
            </OnCue>
            <OnCue cue="c" from="scale">
              <Tag color={colors.os} mono size={24}>
                /c = C:
              </Tag>
            </OnCue>
          </Row>
        </OnCue>
        <OnCue cue="home">
          <Card color={colors.ram} fill={10} pad={16}>
            <Row gap={20}>
              <svg viewBox="0 0 24 24" width={px(54)} height={px(54)}>
                <path
                  d="M3 11.5L12 4l9 7.5M6 10v9.5h12V10M10 19.5v-5.5h4v5.5"
                  fill="none"
                  stroke={colors.ram}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <Term
                he="תיקיית הבית"
                en="Home Directory"
                color={colors.ram}
                size={36}
                enShown={cues.at("home")}
              />
              <OnCue cue="tilde" from="scale">
                <Row gap={14} ltr>
                  <Title size={64} color={colors.ram} ltr>
                    ~
                  </Title>
                  <Note size={28} mono color={colors.ink} weight={700}>
                    = /c/Users/user
                  </Note>
                </Row>
              </OnCue>
            </Row>
          </Card>
        </OnCue>
      </Col>
    </SceneFrame>
  );
};

export const P2WorkingDir: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const relative = cues.at("rel");

  return (
    <SceneFrame chapter={3}>
      <Row gap={30}>
        <Col gap={16} align="flex-start">
          <OnCue cue="wd">
            <Col gap={0} align="flex-start">
              <Title size={46} color={colors.os}>
                תיקיית העבודה
              </Title>
              <Note size={28} ltr>
                Working Directory
              </Note>
            </Col>
          </OnCue>
          <OnCue cue="stand">
            <Row gap={10}>
              <Icon icon="location" size={px(36)} color={colors.os} />
              <Note size={28} color={colors.ink} weight={600}>
                התיקייה שבה אנחנו עומדים
              </Note>
            </Row>
          </OnCue>
          <OnCue cue="open">
            <Row gap={12}>
              <Tag color={colors.ink} mono size={26}>
                data.csv
              </Tag>
              <Note size={26} color={colors.ink}>
                בלי כתובת מלאה
              </Note>
            </Row>
          </OnCue>
          <OnCue cue="rel" from="scale">
            <Tag color={colors.os} solid size={24}>
              הקובץ מחופש ביחס לתיקייה הזאת
            </Tag>
          </OnCue>
        </Col>
        <FsTree
          only={["c", "pf", "users", "win", "user", "sys", "data", "calc"]}
          lit={{ user: Math.max(relative, cues.at("stand")), data: relative }}
          marker={{ from: "user", shown: cues.at("stand") }}
        />
      </Row>
    </SceneFrame>
  );
};

export const P2PwdLs: React.FC = () => {
  return (
    <SceneFrame chapter={3}>
      <Row gap={36}>
        <Col gap={22} align="flex-start">
          <OnCue cue="p">
            <Initials command="pwd" words={["Print", "Working", "Directory"]} />
          </OnCue>
          <OnCue cue="shows">
            <Note size={28} color={colors.ink}>
              מציגה את הנתיב של תיקיית העבודה
            </Note>
          </OnCue>
          <OnCue cue="list">
            <Row gap={12}>
              <Tag color={colors.os} mono size={28}>
                ls
              </Tag>
              <Note size={28} color={colors.ink}>
                מה יש בתיקייה הנוכחית
              </Note>
            </Row>
          </OnCue>
        </Col>
        <Terminal
          width={600}
          height={300}
          size={28}
          lines={[
            { cmd: "pwd", cue: "pwd", where: "~" },
            { out: "/c/Users/user", cue: "shows", color: TEXT },
            { cmd: "ls", cue: "ls" },
            {
              out: "Desktop/    Documents/\nDownloads/  Pictures/",
              cue: "list",
              color: LISTING,
            },
          ]}
        />
      </Row>
    </SceneFrame>
  );
};

export const P2Mkdir: React.FC = () => {
  return (
    <SceneFrame chapter={3}>
      <Row gap={30}>
        <Col gap={18} align="flex-start">
          <OnCue cue="make">
            <Initials command="mkdir" words={["Make", "Directory"]} />
          </OnCue>
          <OnCue cue="english">
            <Note size={26} color={colors.ink} weight={600}>
              שמות באנגלית, קו תחתון במקום רווח
            </Note>
          </OnCue>
          <OnCue cue="space">
            <Col gap={8} align="flex-start">
              <Note size={24}>רווח מפריד בין חלקי הפקודה:</Note>
              <Row gap={10} ltr>
                <Tag color={colors.os} mono size={24}>
                  mkdir
                </Tag>
                <Tag color={colors.storage} mono size={24}>
                  my_science_project
                </Tag>
              </Row>
            </Col>
          </OnCue>
        </Col>
        <Terminal
          width={660}
          height={320}
          size={27}
          lines={[
            {
              cmd: "mkdir my_science_project",
              cue: "mkdir",
              where: "~",
              marks: [{ match: "_", all: true, cue: "under" }],
            },
            { cmd: "ls", cue: "ls" },
            {
              out: "Desktop/    Documents/\nDownloads/  Pictures/\nmy_science_project/",
              cue: "appears",
              color: LISTING,
              marks: [
                {
                  match: "my_science_project/",
                  cue: "appears",
                  color: colors.prompt,
                },
              ],
            },
          ]}
        />
      </Row>
    </SceneFrame>
  );
};

const BRANCH = ["c", "users", "user", "proj"] as const;

export const P2Cd: React.FC = () => {
  const cues = useCues();
  const moved = cues.at("name", { seconds: 0.8, ease: "inOut" });

  return (
    <SceneFrame chapter={3}>
      <Row gap={10}>
        <Col gap={10}>
          <OnCue cue="change">
            <Initials command="cd" words={["Change", "Directory"]} />
          </OnCue>
          <FsTree
            only={BRANCH}
            scale={0.92}
            lit={{ proj: moved, user: 1 - moved }}
            marker={{ from: "user", to: "proj", amount: moved }}
          />
        </Col>
        <Terminal
          width={660}
          height={300}
          size={26}
          lines={[
            { cmd: "cd my_science_project", cue: "cd", where: "~" },
            { cmd: "pwd", cue: "pwd", where: "~/my_science_project" },
            {
              out: "/c/Users/user/my_science_project",
              cue: "changed",
              color: TEXT,
              marks: [
                {
                  match: "/my_science_project",
                  cue: "inside",
                  color: colors.prompt,
                },
              ],
            },
          ]}
        />
      </Row>
    </SceneFrame>
  );
};

export const P2Explorer: React.FC = () => {
  return (
    <SceneFrame chapter={3}>
      <Col gap={20}>
        <Row gap={30} align="flex-start">
          <OnCue cue="opens" from="scale">
            <Window title="File Explorer" width={500} height={230}>
              <Col gap={18} align="flex-start">
                <Tag color={colors.ink} mono size={22}>
                  user › my_science_project
                </Tag>
                <Row gap={14}>
                  <FolderGlyph size={76} open />
                  <FileGlyph size={54} lines={2} shown={0} />
                </Row>
              </Col>
            </Window>
          </OnCue>
          <Col gap={12}>
            <Terminal
              width={560}
              height={150}
              size={28}
              lines={[
                {
                  cmd: "explorer .",
                  cue: "cmd",
                  where: "~/my_science_project",
                  marks: [{ match: " .", cue: "dot" }],
                },
              ]}
            />
            <OnCue cue="means">
              <Row gap={10}>
                <Tag color={colors.storage} mono size={30}>
                  .
                </Tag>
                <Note size={26} color={colors.ink} weight={600}>
                  הנקודה: תיקיית העבודה הנוכחית
                </Note>
              </Row>
            </OnCue>
          </Col>
        </Row>
        <Row gap={14}>
          <OnCue cue="same" from="scale">
            <Tag color={colors.os} solid size={28}>
              אותה תיקייה, אותו מחשב
            </Tag>
          </OnCue>
          <OnCue cue="two" from="scale">
            <Tag color={colors.os} size={28}>
              שני ממשקים שונים
            </Tag>
          </OnCue>
        </Row>
      </Col>
    </SceneFrame>
  );
};

export const P2CdUp: React.FC = () => {
  const cues = useCues();
  const up =
    cues.at("dots", { seconds: 0.8, ease: "inOut" }) -
    cues.at("back", { seconds: 0.8, ease: "inOut" });

  return (
    <SceneFrame chapter={3}>
      <Col gap={14}>
        <Row gap={10}>
          <FsTree
            only={BRANCH}
            scale={0.8}
            lit={{ user: up, proj: 1 - up }}
            marker={{ from: "proj", to: "user", amount: up }}
          />
          <Terminal
            width={640}
            height={290}
            size={25}
            lines={[
              {
                cmd: "cd ..",
                cue: "dots",
                where: "~/my_science_project",
                marks: [{ match: "..", cue: "dots" }],
              },
              { cmd: "pwd", cue: "pwd", where: "~" },
              { out: "/c/Users/user", cue: "parent", color: TEXT },
              { cmd: "cd my_science_project", cue: "back", where: "~" },
            ]}
          />
        </Row>
        <Row gap={12}>
          <OnCue cue="start">
            <Tag color={colors.ink} size={21}>
              Git Bash חדש נפתח בתיקיית הבית
            </Tag>
          </OnCue>
          <OnCue cue="rpy">
            <Tag color={colors.os} size={21}>
              גם ב-R וב-Python יש תיקיית עבודה
            </Tag>
          </OnCue>
          <OnCue cue="err" from="scale">
            <Tag color={colors.cpu} solid size={21}>
              קובץ לא נמצא? בודקים שאנחנו בתיקייה הנכונה
            </Tag>
          </OnCue>
        </Row>
      </Col>
    </SceneFrame>
  );
};
