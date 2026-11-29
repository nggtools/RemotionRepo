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
  Arrow,
  Bar,
  BitCell,
  Card,
  Col,
  FileGlyph,
  HwTile,
  KeyCap,
  Note,
  Row,
  SceneFrame,
  Tag,
  Term,
  Title,
  Window,
} from "../kit";
import { colors, headingFont, monoFont, tint } from "../theme";

const CHAIN = ["חומרה", "מערכת הפעלה", "קבצים", "טרמינל", "קוד"] as const;

export const P1Intro: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const stagger = useCueStagger();
  const first = cues.at("hardware");
  const last = cues.at("code");

  return (
    <SceneFrame chapter={0}>
      <Col gap={30}>
        <Row gap={26}>
          <OnCue cue="open">
            <Tag color={colors.ink} size={26}>
              <Icon icon="layers" size={px(28)} color={colors.ink} />
              פותחים תוכנה
            </Tag>
          </OnCue>
          <OnCue cue="file">
            <Tag color={colors.ink} size={26}>
              <Icon icon="document" size={px(28)} color={colors.ink} />
              לוחצים על קובץ
            </Tag>
          </OnCue>
          <OnCue cue="type">
            <Tag color={colors.ink} size={26}>
              <Icon icon="message" size={px(28)} color={colors.ink} />
              מקלידים
            </Tag>
          </OnCue>
        </Row>
        <Arrow to="down" length={46} amount={cues.at("chain")} />
        <Row gap={0}>
          {CHAIN.map((station, index) => {
            const shown = stagger("chain", index, 0.22);
            const lit =
              index === 0 ? first : index === CHAIN.length - 1 ? last : 0;
            return (
              <Row key={station} gap={0}>
                {index > 0 ? (
                  <div
                    style={{
                      width: px(44),
                      height: px(5),
                      backgroundColor: colors.os,
                      opacity: shown,
                    }}
                  />
                ) : null}
                <div
                  style={{
                    padding: `${px(14)}px ${px(24)}px`,
                    borderRadius: px(16),
                    border: `${px(3)}px solid ${colors.os}`,
                    backgroundColor: tint(colors.os, mix(10, 100, lit)),
                    color: lit > 0.5 ? colors.surface : colors.ink,
                    fontFamily: headingFont,
                    fontSize: px(30),
                    fontWeight: 700,
                    opacity: Math.min(1, shown * 1.5),
                    scale: mix(0.7, 1, shown),
                  }}
                >
                  {station}
                </div>
              </Row>
            );
          })}
        </Row>
        <OnCue cue="lesson">
          <Title size={56}>מהחומרה ועד הקוד הראשון</Title>
        </OnCue>
        <OnCue cue="noprior" from="scale">
          <Tag color={colors.ram} solid size={28}>
            לא צריך ידע מוקדם בתכנות
          </Tag>
        </OnCue>
      </Col>
    </SceneFrame>
  );
};

export const P1Kitchen: React.FC = () => {
  const cues = useCues();
  const stagger = useCueStagger();
  const kinds = [
    ["storage", "pantry"],
    ["ram", "worktop"],
    ["cpu", "cook"],
  ] as const;

  return (
    <SceneFrame chapter={0}>
      <Col gap={26}>
        <OnCue cue="kitchen">
          <Note size={34} color={colors.ink} weight={600}>
            דמיינו מטבח שיש בו שלושה דברים
          </Note>
        </OnCue>
        <Row gap={34}>
          {kinds.map(([kind, cue], index) => {
            const shown = cues.at(cue);
            return (
              <HwTile
                key={kind}
                kind={kind}
                width={300}
                glyph={150}
                shown={shown}
                kitchen={shown}
                tech={stagger("hardware", index, 0.25)}
              />
            );
          })}
        </Row>
      </Col>
    </SceneFrame>
  );
};

export const P1Storage: React.FC = () => {
  const cues = useCues();
  const contents = [
    ["files", "קבצים"],
    ["photos", "תמונות"],
    ["apps", "תוכנות"],
    ["data", "נתונים"],
  ] as const;

  return (
    <SceneFrame chapter={0}>
      <Row gap={60}>
        <HwTile
          kind="storage"
          width={380}
          glyph={230}
          kitchen={cues.at("pantry")}
          active={cues.at("pantry")}
        />
        <Col gap={22} align="flex-start">
          <Row gap={14}>
            <OnCue cue="ssd" from="scale">
              <Tag color={colors.storage} size={28} ltr>
                SSD
              </Tag>
            </OnCue>
            <OnCue cue="disk" from="scale">
              <Tag color={colors.storage} size={28}>
                דיסק קשיח
              </Tag>
            </OnCue>
          </Row>
          <Row gap={12}>
            {contents.map(([cue, label]) => (
              <OnCue key={cue} cue={cue}>
                <Tag color={colors.ink} size={26}>
                  {label}
                </Tag>
              </OnCue>
            ))}
          </Row>
          <OnCue cue="size">
            <Row gap={14} align="baseline">
              <Title size={44} color={colors.storage}>
                מאות גיגה-בייטים
              </Title>
              <OnCue cue="tb" from="none">
                <Note size={30} color={colors.ink}>
                  ועד כמה טרה-בייטים
                </Note>
              </OnCue>
            </Row>
          </OnCue>
          <OnCue cue="off">
            <Card color={colors.storage} fill={12} pad={16}>
              <Note size={30} color={colors.ink} weight={600}>
                נשמר גם כשהמחשב כבוי
              </Note>
            </Card>
          </OnCue>
        </Col>
      </Row>
    </SceneFrame>
  );
};

export const P1Ram: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const size = cues.at("size", { seconds: 0.8 });
  const erased = cues.at("erased", { seconds: 0.7 });

  return (
    <SceneFrame chapter={0}>
      <Row gap={60}>
        <HwTile
          kind="ram"
          width={380}
          glyph={230}
          kitchen={cues.at("worktop")}
          active={cues.at("worktop")}
        />
        <Col gap={22} align="flex-start">
          <OnCue cue="size">
            <Col gap={10} align="flex-start">
              <Row gap={14}>
                <Bar amount={size} color={colors.storage} width={430} />
                <Note size={24}>אחסון: מאות גיגה-בייטים</Note>
              </Row>
              <Row gap={14}>
                <Bar amount={size * 0.09} color={colors.ram} width={430} />
                <Note size={24} color={colors.ink} weight={700}>
                  זיכרון עבודה: 8 עד 32 גיגה-בייטים
                </Note>
              </Row>
            </Col>
          </OnCue>
          <OnCue cue="fast" from="scale">
            <Tag color={colors.ram} solid size={30}>
              גישה מהירה בהרבה
            </Tag>
          </OnCue>
          <OnCue cue="off">
            <Row gap={16}>
              <Note size={30} color={colors.ink} weight={600}>
                מכבים את המחשב
              </Note>
              <Arrow length={70} amount={cues.at("erased")} />
              <div
                style={{
                  display: "flex",
                  gap: px(8),
                  padding: px(10),
                  borderBottom: `${px(6)}px solid ${colors.ram}`,
                }}
              >
                {[0, 1, 2].map((index) => (
                  <div
                    key={index}
                    style={{
                      width: px(46),
                      height: px(34),
                      borderRadius: px(8),
                      backgroundColor: colors.ram,
                      opacity: 1 - erased,
                      translate: `${-erased * px(40 + index * 20)}px 0px`,
                    }}
                  />
                ))}
              </div>
              <OnCue cue="erased" from="none">
                <Note size={30} color={colors.cpu} weight={700}>
                  המידע נמחק
                </Note>
              </OnCue>
            </Row>
          </OnCue>
        </Col>
      </Row>
    </SceneFrame>
  );
};

const OPERATIONS = [
  ["add", "חיבור", "2 + 3"],
  ["compare", "השוואה", "7 > 4"],
  ["move", "העברה", "A → B"],
] as const;

const MACHINE_CODE = "1011000001100001".split("");

export const P1Cpu: React.FC = () => {
  const cues = useCues();
  const stagger = useCueStagger();

  return (
    <SceneFrame chapter={0}>
      <Row gap={60}>
        <HwTile
          kind="cpu"
          width={380}
          glyph={230}
          kitchen={cues.at("cook")}
          active={cues.at("cook")}
        />
        <Col gap={22} align="flex-start">
          <Row gap={14}>
            {OPERATIONS.map(([cue, label, sample]) => (
              <OnCue key={cue} cue={cue}>
                <Card color={colors.cpu} pad={14} width={170}>
                  <Col gap={4}>
                    <Note size={24}>{label}</Note>
                    <Note size={34} color={colors.ink} weight={700} mono>
                      {sample}
                    </Note>
                  </Col>
                </Card>
              </OnCue>
            ))}
          </Row>
          <OnCue cue="billions" from="scale">
            <Title size={46} color={colors.cpu}>
              מיליארדי פעולות בשנייה
            </Title>
          </OnCue>
          <Col gap={10} align="flex-start">
            <OnCue cue="machine">
              <Term he="שפת מכונה" en="Machine Code" size={34} />
            </OnCue>
            <Row gap={5} ltr>
              {MACHINE_CODE.map((bit, index) => (
                <BitCell
                  key={index}
                  value={bit}
                  size={34}
                  shown={stagger("bits", index, 0.05, 0.3)}
                />
              ))}
            </Row>
          </Col>
        </Col>
      </Row>
    </SceneFrame>
  );
};

const DUTIES = [
  ["d1", "מנהלת את זיכרון העבודה"],
  ["d2", "מחלקת את זמן המעבד בין התוכנות"],
  ["d3", "קוראת וכותבת קבצים"],
  ["d4", "מעבירה את ההקלדה לתוכנה הנכונה"],
] as const;

export const P1Os: React.FC = () => {
  const { px } = useLayout();
  const stagger = useCueStagger();

  return (
    <SceneFrame chapter={0}>
      <Row gap={44} align="stretch">
        <Col gap={12} style={{ width: px(690) }}>
          <Row gap={14} style={{ height: px(50) }}>
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                style={{ opacity: stagger("mediate", index, 0.12) }}
              >
                <Tag color={colors.ink} size={24}>
                  תוכנה
                </Tag>
              </div>
            ))}
          </Row>
          <div style={{ position: "relative", width: "100%", height: px(104) }}>
            <OnCue
              cue="who"
              until="os"
              from="scale"
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Title size={40} color={colors.os}>
                מי מנהל את המטבח?
              </Title>
            </OnCue>
            <OnCue cue="os" style={{ position: "absolute", inset: 0 }}>
              <Card
                color={colors.os}
                fill={14}
                pad={12}
                style={{ width: "100%", height: "100%" }}
              >
                <Col gap={6}>
                  <Row gap={12} align="baseline">
                    <Title size={36} color={colors.os}>
                      מערכת ההפעלה
                    </Title>
                    <Note size={24} ltr>
                      Operating System
                    </Note>
                    <OnCue cue="short" from="scale">
                      <Tag color={colors.os} solid size={20} ltr>
                        OS
                      </Tag>
                    </OnCue>
                  </Row>
                  <Row gap={10} ltr>
                    {(
                      [
                        ["win", "Windows"],
                        ["mac", "macOS"],
                        ["linux", "Linux"],
                      ] as const
                    ).map(([cue, name]) => (
                      <OnCue key={cue} cue={cue} from="scale">
                        <Tag color={colors.os} size={20} ltr>
                          {name}
                        </Tag>
                      </OnCue>
                    ))}
                  </Row>
                </Col>
              </Card>
            </OnCue>
          </div>
          <Row gap={14}>
            {(["storage", "ram", "cpu"] as const).map((kind, index) => (
              <HwTile
                key={kind}
                kind={kind}
                width={222}
                glyph={70}
                compact
                shown={stagger("trio", index, 0.5)}
              />
            ))}
          </Row>
        </Col>
        <Col gap={14} align="flex-start" justify="center">
          <OnCue cue="mediate">
            <Note size={30} color={colors.os} weight={700}>
              מתווכת בין התוכנות לחומרה
            </Note>
          </OnCue>
          {DUTIES.map(([cue, label]) => (
            <OnCue key={cue} cue={cue}>
              <Row gap={12}>
                <Icon icon="check" size={px(30)} color={colors.os} />
                <Note size={28} color={colors.ink}>
                  {label}
                </Note>
              </Row>
            </OnCue>
          ))}
        </Col>
      </Row>
    </SceneFrame>
  );
};

/** A program or data file as it sits inside a hardware tile. */
const Held: React.FC<{
  readonly label: string;
  readonly shown?: number;
  readonly color?: string;
  readonly children?: React.ReactNode;
}> = ({ label, shown = 1, color = colors.ink, children }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: px(10),
        padding: `${px(8)}px ${px(12)}px`,
        borderRadius: px(12),
        border: `${px(2.5)}px solid ${color}`,
        backgroundColor: colors.surface,
        opacity: Math.min(1, shown * 1.5),
        scale: mix(0.6, 1, shown),
      }}
    >
      {children}
      <Note size={22} color={colors.ink} weight={600}>
        {label}
      </Note>
    </div>
  );
};

export const P1Process: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const loaded = cues.at("load", { seconds: 0.8 });
  const running = cues.at("run");
  const isProcess = cues.at("process");

  return (
    <SceneFrame chapter={0}>
      <Col gap={22}>
        <Row gap={16} style={{ height: px(56) }}>
          <OnCue cue="what">
            <Title size={40}>תוכנה</Title>
          </OnCue>
          <OnCue cue="instr">
            <Title size={40} color={colors.os}>
              = אוסף של הוראות
            </Title>
          </OnCue>
        </Row>
        <Row gap={16}>
          <HwTile
            kind="storage"
            width={290}
            glyph={84}
            active={cues.at("stored")}
          >
            <Held label="המחשבון" shown={cues.at("calc")}>
              <FileGlyph size={46} lines={3} />
            </Held>
            <Note size={20} style={{ opacity: cues.at("idle") }}>
              לא פועלת: רק קובץ
            </Note>
          </HwTile>
          <Col gap={34}>
            <OnCue cue="click" from="scale">
              <Tag color={colors.ink} size={20}>
                לחיצה על האייקון
              </Tag>
            </OnCue>
            <Arrow
              length={120}
              amount={loaded}
              label="טעינה"
              color={colors.os}
            />
          </Col>
          <HwTile kind="ram" width={290} glyph={84} active={loaded}>
            <Held
              label={isProcess > 0.5 ? "תהליך · Process" : "המחשבון"}
              shown={loaded}
              color={isProcess > 0.5 ? colors.os : colors.ink}
            >
              <FileGlyph
                size={46}
                lines={3}
                color={isProcess > 0.5 ? colors.os : colors.ink}
              />
            </Held>
            <Note size={20} style={{ opacity: running }}>
              בהרצה
            </Note>
          </HwTile>
          <Arrow length={120} amount={running} label="הרצה" color={colors.os} />
          <HwTile kind="cpu" width={290} glyph={84} active={running}>
            <Note size={20} style={{ opacity: running }}>
              מבצע את ההוראות
            </Note>
          </HwTile>
        </Row>
      </Col>
    </SceneFrame>
  );
};

/** A tiny table of data. `changed` colours one cell. */
const MiniTable: React.FC<{ readonly changed?: number }> = ({
  changed = 0,
}) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(3, ${px(30)}px)`,
        gap: px(3),
      }}
    >
      {Array.from({ length: 9 }, (_, index) => (
        <div
          key={index}
          style={{
            height: px(16),
            borderRadius: px(3),
            backgroundColor:
              index === 4
                ? `color-mix(in srgb, ${colors.cpu} ${Math.round(changed * 100)}%, ${colors.line})`
                : index < 3
                  ? colors.muted
                  : colors.line,
          }}
        />
      ))}
    </div>
  );
};

export const P1MemoryVsFile: React.FC = () => {
  const cues = useCues();
  const loaded = cues.at("load", { seconds: 0.8 });
  const changed = cues.at("change");
  const saved = cues.at("save", { seconds: 0.8 });

  return (
    <SceneFrame chapter={0}>
      <Col gap={20}>
        <OnCue cue="research" from="scale">
          <Tag color={colors.os} solid size={26}>
            חשוב במיוחד במחקר
          </Tag>
        </OnCue>
        <Row gap={24}>
          <HwTile kind="storage" width={330} glyph={84} active={saved}>
            <Held label="קובץ הנתונים">
              <MiniTable changed={saved} />
            </Held>
            <OnCue cue="original" until="save" from="none">
              <Tag color={colors.storage} size={20}>
                המקור לא השתנה
              </Tag>
            </OnCue>
          </HwTile>
          <Col gap={26}>
            <Arrow
              length={170}
              amount={loaded}
              label="טעינה לזיכרון"
              color={colors.os}
            />
            <Arrow
              to="right"
              length={170}
              amount={saved}
              label="כתיבה / שמירה"
              color={colors.cpu}
            />
          </Col>
          <HwTile kind="ram" width={330} glyph={84} active={loaded}>
            <Held label="הנתונים בזיכרון" shown={loaded}>
              <MiniTable changed={changed} />
            </Held>
            <OnCue cue="change" from="none">
              <Tag color={colors.cpu} size={20}>
                שינוי בזיכרון
              </Tag>
            </OnCue>
          </HwTile>
        </Row>
      </Col>
    </SceneFrame>
  );
};

const METERS = [
  ["cpu", "CPU", "מעבד", colors.cpu, 0.34],
  ["mem", "Memory", "זיכרון עבודה", colors.ram, 0.62],
  ["disk", "Disk", "אחסון", colors.storage, 0.18],
] as const;

const PROCESS_ROWS = [0.55, 0.32, 0.74, 0.2] as const;

export const P1TaskManager: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const stagger = useCueStagger();
  const usage = cues.at("usage", { seconds: 1 });
  const onProcesses = cues.passed("procs");
  const memory = cues.at("memcol", { seconds: 0.8 });

  const tab = (label: string, active: boolean) => (
    <div
      style={{
        padding: `${px(4)}px ${px(16)}px`,
        borderRadius: px(8),
        backgroundColor: active ? colors.ink : "transparent",
        color: active ? colors.surface : colors.muted,
        fontFamily: monoFont,
        fontSize: px(20),
        fontWeight: 600,
      }}
    >
      {label}
    </div>
  );

  return (
    <SceneFrame chapter={0}>
      <Row gap={50}>
        <Col gap={18}>
          <Row gap={10} ltr>
            <KeyCap label="Ctrl" pressed={cues.at("keys", { seconds: 0.2 })} />
            <KeyCap
              label="Shift"
              pressed={cues.at("shift", { seconds: 0.2 })}
            />
            <KeyCap label="Esc" pressed={cues.at("esc", { seconds: 0.2 })} />
          </Row>
          <OnCue cue="esc">
            <Note size={26}>שלושת המקשים בו-זמנית</Note>
          </OnCue>
          <OnCue cue="side" from="scale">
            <Tag color={colors.os} size={24}>
              נשאיר פתוח בצד
            </Tag>
          </OnCue>
        </Col>
        <OnCue cue="tm" from="scale">
          <Window title="Task Manager" width={680} height={350} pad={16}>
            <div style={{ display: "flex", gap: px(8), marginBottom: px(14) }}>
              <OnCue cue="perf" from="none">
                {tab("Performance", !onProcesses)}
              </OnCue>
              <OnCue cue="procs" from="none">
                {tab("Processes", onProcesses)}
              </OnCue>
            </div>
            {onProcesses ? (
              <Col gap={12} align="stretch">
                <Row gap={16} justify="space-between">
                  <Note size={20} mono>
                    Name
                  </Note>
                  <Note size={20} mono color={colors.ram} weight={700}>
                    Memory
                  </Note>
                </Row>
                {PROCESS_ROWS.map((amount, index) => (
                  <div
                    key={amount}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      opacity: stagger("procs", index, 0.15),
                    }}
                  >
                    <div
                      style={{
                        width: px(150 + index * 22),
                        height: px(16),
                        borderRadius: px(8),
                        backgroundColor: colors.line,
                      }}
                    />
                    <Bar
                      amount={amount * memory}
                      color={colors.ram}
                      width={250}
                      height={16}
                    />
                  </div>
                ))}
              </Col>
            ) : (
              <Col gap={16} align="stretch">
                {METERS.map(([cue, name, hebrew, color, amount]) => (
                  <OnCue key={cue} cue={cue}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: px(14),
                      }}
                    >
                      <Note
                        size={26}
                        mono
                        color={color}
                        weight={700}
                        style={{ width: px(120) }}
                      >
                        {name}
                      </Note>
                      <Bar
                        amount={amount * usage}
                        color={color}
                        width={290}
                        height={22}
                      />
                      <div dir="rtl" style={{ width: px(170) }}>
                        <Note size={24} color={colors.ink} weight={600}>
                          {hebrew}
                        </Note>
                      </div>
                    </div>
                  </OnCue>
                ))}
              </Col>
            )}
          </Window>
        </OnCue>
      </Row>
    </SceneFrame>
  );
};

export const P1Basis: React.FC = () => {
  const cues = useCues();
  const store = cues.at("store");
  const load = cues.at("os", { seconds: 0.8 });
  const ram = cues.at("ram");
  const cpu = cues.at("cpu");

  return (
    <SceneFrame chapter={0}>
      <Row gap={18}>
        <HwTile kind="storage" width={250} glyph={110} active={store}>
          <Note size={24} color={colors.ink} style={{ opacity: store }}>
            המידע נשמר
          </Note>
        </HwTile>
        <Arrow
          length={240}
          amount={load}
          label="מערכת ההפעלה טוענת"
          color={colors.os}
        />
        <HwTile kind="ram" width={250} glyph={110} active={ram}>
          <Note size={24} color={colors.ink} style={{ opacity: ram }}>
            נטען לעבודה
          </Note>
        </HwTile>
        <Arrow length={150} amount={cpu} color={colors.os} />
        <HwTile kind="cpu" width={250} glyph={110} active={cpu}>
          <Note size={24} color={colors.ink} style={{ opacity: cpu }}>
            מבצע את הפעולות
          </Note>
        </HwTile>
      </Row>
    </SceneFrame>
  );
};
