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
  Marked,
  Note,
  Notepad,
  Row,
  SceneFrame,
  Steps,
  Tag,
  Term,
  Title,
  Verdict,
  Window,
} from "../kit";
import { colors, monoFont, tint } from "../theme";

const FILE_KINDS = [
  ["image", "תמונה"],
  ["doc", "מסמך"],
  ["video", "סרטון"],
  ["table", "טבלה"],
] as const;

const RAW_BITS = "010011010110100111010010".split("");
const BYTE_LOW = "00000000".split("");
const BYTE_HIGH = "11111111".split("");

const SCALE = [
  ["kb", "קילו-בייט", "KB", "כאלף בייטים"],
  ["mb", "מגה-בייט", "MB", "מיליון בייטים"],
  ["gb", "גיגה-בייט", "GB", "מיליארד בייטים"],
] as const;

export const P1Bits: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const stagger = useCueStagger();
  const raw = cues.at("raw");
  const bit = cues.at("bit");
  const full = cues.passed("range");

  return (
    <SceneFrame chapter={1}>
      <Col gap={20}>
        <Row gap={40} style={{ height: px(104) }}>
          <Row gap={22} style={{ opacity: mix(1, 0.3, bit) }}>
            {FILE_KINDS.map(([cue, label]) => (
              <OnCue key={cue} cue={cue}>
                <Col gap={4}>
                  <FileGlyph size={64} lines={2} />
                  <Note size={22} color={colors.ink}>
                    {label}
                  </Note>
                </Col>
              </OnCue>
            ))}
          </Row>
          <Arrow length={80} amount={raw} />
          <Row gap={3} ltr wrap style={{ width: px(390) }}>
            {RAW_BITS.map((value, index) => (
              <BitCell
                key={index}
                value={value}
                size={24}
                shown={stagger("raw", index, 0.03, 0.3)}
              />
            ))}
          </Row>
        </Row>
        <Row gap={36} style={{ height: px(120) }}>
          <OnCue cue="bit" from="scale">
            <Row gap={14}>
              <BitCell value={cues.passed("eight") ? 1 : 0} size={56} lit />
              <Col gap={0} align="flex-start">
                <Title size={40}>ביט</Title>
                <Note size={22}>0 או 1</Note>
              </Col>
            </Row>
          </OnCue>
          <OnCue cue="eight">
            <Card color={colors.os} fill={8} pad={12}>
              <Row gap={16}>
                <Row gap={4} ltr>
                  {(full ? BYTE_HIGH : BYTE_LOW).map((value, index) => (
                    <BitCell
                      key={index}
                      value={value}
                      size={36}
                      color={colors.os}
                      shown={stagger("eight", index, 0.06, 0.3)}
                    />
                  ))}
                </Row>
                <OnCue cue="byte" from="none">
                  <Col gap={0} align="flex-start">
                    <Title size={36} color={colors.os}>
                      בייט
                    </Title>
                    <Note size={22}>8 ביטים</Note>
                  </Col>
                </OnCue>
              </Row>
            </Card>
          </OnCue>
          <OnCue cue="values">
            <Col gap={0} align="flex-start">
              <Title size={38}>256 ערכים</Title>
              <OnCue cue="range" from="none">
                <Note size={26} color={colors.ink}>
                  מ-0 ועד 255
                </Note>
              </OnCue>
            </Col>
          </OnCue>
        </Row>
        <Row gap={18}>
          {SCALE.map(([cue, name, short, amount], index) => (
            <OnCue key={cue} cue={cue}>
              <Card color={colors.storage} fill={8 + index * 8} pad={14}>
                <Row gap={12} align="baseline">
                  <Title size={30} color={colors.storage}>
                    {name}
                  </Title>
                  <Note size={22} mono color={colors.storage} weight={700}>
                    {short}
                  </Note>
                  <Note size={24} color={colors.ink}>
                    {amount}
                  </Note>
                </Row>
              </Card>
            </OnCue>
          ))}
        </Row>
      </Col>
    </SceneFrame>
  );
};

const LETTER_A = "01000001".split("");

/** One cell of the encoding dictionary. */
const Glyph: React.FC<{
  readonly children: React.ReactNode;
  readonly color?: string;
  readonly size?: number;
}> = ({ children, color = colors.ink, size = 64 }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        minWidth: px(size * 1.25),
        height: px(size * 1.25),
        boxSizing: "border-box",
        padding: `0 ${px(size * 0.2)}px`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: px(size * 0.25),
        border: `${px(3)}px solid ${color}`,
        backgroundColor: tint(color, 10),
        fontFamily: monoFont,
        fontSize: px(size * 0.7),
        fontWeight: 700,
        color,
      }}
    >
      {children}
    </div>
  );
};

export const P1Encoding: React.FC = () => {
  const cues = useCues();
  const stagger = useCueStagger();

  return (
    <SceneFrame chapter={1}>
      <Col gap={20}>
        <Row gap={24}>
          <OnCue cue="how">
            <Title size={40}>איך מספרים הופכים לאותיות?</Title>
          </OnCue>
          <OnCue cue="enc" from="scale">
            <Term he="קידוד" en="Encoding" color={colors.os} size={40} />
          </OnCue>
        </Row>
        <OnCue cue="dict">
          <Card pad={22} color={colors.os}>
            <Col gap={18}>
              <Row gap={14}>
                <Note size={26} color={colors.ink} weight={600}>
                  מילון מוסכם: איזה רצף של בייטים מייצג איזה תו
                </Note>
                <OnCue cue="ascii" from="scale">
                  <Tag color={colors.os} solid size={22} ltr>
                    ASCII
                  </Tag>
                </OnCue>
              </Row>
              <Row gap={18} ltr>
                <Row gap={4} ltr>
                  {LETTER_A.map((value, index) => (
                    <BitCell
                      key={index}
                      value={value}
                      size={34}
                      shown={stagger("ascii", index, 0.05, 0.3)}
                    />
                  ))}
                </Row>
                <Arrow to="right" length={60} amount={cues.at("n65")} />
                <OnCue cue="n65" from="scale">
                  <Glyph>65</Glyph>
                </OnCue>
                <Arrow to="right" length={60} amount={cues.at("a")} />
                <OnCue cue="a" from="scale">
                  <Glyph color={colors.os}>A</Glyph>
                </OnCue>
              </Row>
            </Col>
          </Card>
        </OnCue>
        <OnCue cue="problem">
          <Row gap={18}>
            <Note size={28} color={colors.ink} weight={600}>
              נועד בעיקר לאנגלית
            </Note>
            <OnCue cue="hebrew" from="scale">
              <Row gap={12}>
                <Glyph size={44} color={colors.cpu}>
                  א
                </Glyph>
                <Verdict ok={false} size={36} />
                <Note size={28} color={colors.cpu} weight={700}>
                  אין אותיות בעברית
                </Note>
              </Row>
            </OnCue>
          </Row>
        </OnCue>
      </Col>
    </SceneFrame>
  );
};

const SCRIPTS = ["A", "א", "Ж", "Ω", "é"] as const;

/** A smiling face, drawn so that it does not depend on an emoji font. */
const Smiley: React.FC<{ readonly size?: number }> = ({ size = 56 }) => {
  const { px } = useLayout();
  return (
    <svg viewBox="0 0 24 24" width={px(size)} height={px(size)}>
      <circle
        cx={12}
        cy={12}
        r={10.5}
        fill="#FFD75E"
        stroke={colors.ink}
        strokeWidth={1.6}
      />
      <circle cx={8.5} cy={9.5} r={1.4} fill={colors.ink} />
      <circle cx={15.5} cy={9.5} r={1.4} fill={colors.ink} />
      <path
        d="M7.5 14c1.2 2 2.8 3 4.5 3s3.3-1 4.5-3"
        fill="none"
        stroke={colors.ink}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </svg>
  );
};

/** A byte, as a labelled block. */
const ByteBlock: React.FC<{ readonly shown: number }> = ({ shown }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        padding: `${px(8)}px ${px(18)}px`,
        borderRadius: px(10),
        backgroundColor: colors.os,
        color: colors.surface,
        fontSize: px(24),
        fontWeight: 700,
        opacity: Math.min(1, shown * 1.5),
        scale: mix(0.5, 1, shown),
      }}
    >
      בייט
    </div>
  );
};

export const P1Utf8: React.FC = () => {
  const cues = useCues();
  const stagger = useCueStagger();

  return (
    <SceneFrame chapter={1}>
      <Col gap={22}>
        <Row gap={30}>
          <OnCue cue="utf" from="scale">
            <Title size={72} color={colors.os} ltr>
              UTF-8
            </Title>
          </OnCue>
          <Row gap={10} ltr>
            {SCRIPTS.map((letter, index) => (
              <div
                key={letter}
                style={{
                  opacity: stagger("langs", index, 0.14),
                  scale: mix(0.5, 1, stagger("langs", index, 0.14)),
                }}
              >
                <Glyph size={46}>{letter}</Glyph>
              </div>
            ))}
            <OnCue cue="emoji" from="scale">
              <Smiley size={58} />
            </OnCue>
          </Row>
        </Row>
        <Row gap={60}>
          <OnCue cue="en">
            <Row gap={14}>
              <Glyph size={50}>A</Glyph>
              <Note size={26} color={colors.ink}>
                אות אנגלית
              </Note>
              <ByteBlock shown={cues.at("one")} />
            </Row>
          </OnCue>
          <OnCue cue="he">
            <Row gap={14}>
              <Glyph size={50}>א</Glyph>
              <Note size={26} color={colors.ink}>
                אות עברית
              </Note>
              <Row gap={6}>
                <ByteBlock shown={stagger("two", 0, 0.2)} />
                <ByteBlock shown={stagger("two", 1, 0.2)} />
              </Row>
            </Row>
          </OnCue>
        </Row>
        <OnCue cue="wrong">
          <Row gap={18}>
            <Card pad={14}>
              <Title size={40}>שלום</Title>
            </Card>
            <Arrow
              length={190}
              amount={cues.at("wrong", { seconds: 1 })}
              label="נקרא בקידוד אחר"
              color={colors.cpu}
            />
            <OnCue cue="gib" from="scale">
              <Row gap={14}>
                <Card pad={14} color={colors.cpu}>
                  <Title size={40} color={colors.cpu} ltr>
                    ×©×œ×•×
                  </Title>
                </Card>
                <Tag color={colors.cpu} solid size={26}>
                  ג&apos;יבריש
                </Tag>
              </Row>
            </OnCue>
          </Row>
        </OnCue>
      </Col>
    </SceneFrame>
  );
};

const LAYERS = [
  ["excel", "נתונים"],
  ["colors", "צבעים"],
  ["fonts", "גופנים"],
  ["formulas", "נוסחאות"],
  ["sheets", "גיליונות"],
  ["settings", "הגדרות"],
] as const;

export const P1FileTypes: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();

  return (
    <SceneFrame chapter={1}>
      <Row gap={26} align="stretch">
        <OnCue cue="plain">
          <Card color={colors.ram} pad={22} width={560} height={330}>
            <Col gap={26}>
              <Term
                he="טקסט גולמי"
                en="Plain text"
                color={colors.ram}
                size={40}
              />
              <Row gap={26}>
                <FileGlyph
                  ext=".txt"
                  color={colors.ram}
                  size={100}
                  shown={cues.at("txt")}
                />
                <FileGlyph
                  ext=".csv"
                  color={colors.ram}
                  size={100}
                  shown={cues.at("csv")}
                />
                <FileGlyph
                  ext=".py"
                  color={colors.ram}
                  size={100}
                  shown={cues.at("code")}
                />
                <FileGlyph
                  ext=".R"
                  color={colors.ram}
                  size={100}
                  shown={cues.at("code")}
                />
              </Row>
              <Note size={24}>טקסט בלבד, בלי עיצוב</Note>
            </Col>
          </Card>
        </OnCue>
        <OnCue cue="complex">
          <Card color={colors.storage} pad={22} width={640} height={330}>
            <Col gap={18}>
              <Title size={40} color={colors.storage}>
                פורמט מורכב
              </Title>
              <Row gap={22}>
                <FileGlyph
                  ext=".xlsx"
                  color={colors.storage}
                  size={84}
                  shown={cues.at("excel")}
                />
                <FileGlyph
                  ext=".docx"
                  color={colors.storage}
                  size={84}
                  shown={cues.at("word")}
                />
                <Row gap={8} wrap style={{ width: px(300) }}>
                  {LAYERS.map(([cue, label]) => (
                    <OnCue key={cue} cue={cue} from="scale">
                      <Tag color={colors.storage} size={21}>
                        {label}
                      </Tag>
                    </OnCue>
                  ))}
                </Row>
              </Row>
              <OnCue cue="zip" from="scale">
                <Tag color={colors.storage} solid size={24}>
                  קובץ אקסל: חבילה דחוסה של כמה קבצים
                </Tag>
              </OnCue>
            </Col>
          </Card>
        </OnCue>
      </Row>
    </SceneFrame>
  );
};

/** A file name whose extension appears and is marked on cues. */
const FileRow: React.FC<{
  readonly name: string;
  readonly ext: string;
  readonly cue: string;
}> = ({ name, ext, cue }) => {
  const { px } = useLayout();
  const cues = useCues();
  const shown = cues.at("full", { seconds: 0.4 });
  const marked = cues.at(cue, { seconds: 0.3 });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: px(12),
        fontFamily: monoFont,
        fontSize: px(30),
        fontWeight: 600,
        color: colors.ink,
      }}
    >
      <FileGlyph size={40} lines={2} />
      <span>
        {name}
        <span
          style={{
            opacity: shown,
            borderRadius: px(6),
            padding: `0 ${px(4)}px`,
            backgroundColor: `color-mix(in srgb, ${colors.os} ${Math.round(marked * 100)}%, transparent)`,
            color: marked > 0.5 ? colors.surface : colors.os,
          }}
        >
          {ext}
        </span>
      </span>
    </div>
  );
};

export const P1Extensions: React.FC = () => {
  const { px } = useLayout();
  return (
    <SceneFrame chapter={1}>
      <Row gap={44}>
        <OnCue cue="explorer" from="scale">
          <Window title="File Explorer" width={620} height={330}>
            <Col gap={26} align="flex-start">
              <Steps
                ltr
                size={22}
                items={[
                  { label: "View", cue: "view" },
                  { label: "Show", cue: "show" },
                  { label: "File name extensions", cue: "ext" },
                ]}
              />
              <FileRow name="data" ext=".csv" cue="csv" />
              <FileRow name="data" ext=".xlsx" cue="xlsx" />
            </Col>
          </Window>
        </OnCue>
        <Col gap={20} align="flex-start">
          <OnCue cue="end">
            <Col gap={2} align="flex-start">
              <Title size={38}>הסיומת</Title>
              <Note size={26} color={colors.ink}>
                החלק שבסוף שם הקובץ
              </Note>
            </Col>
          </OnCue>
          <OnCue cue="helps">
            <Note size={26} color={colors.ink} style={{ maxWidth: px(400) }}>
              עוזרת למערכת ההפעלה לבחור באיזו תוכנה לפתוח
            </Note>
          </OnCue>
          <OnCue cue="change" from="scale">
            <Card color={colors.cpu} fill={10} pad={14}>
              <Note size={26} color={colors.ink} weight={700}>
                שינוי הסיומת לא משנה את התוכן
              </Note>
            </Card>
          </OnCue>
        </Col>
      </Row>
    </SceneFrame>
  );
};

export const P1ExcelExperiment: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const one = cues.at("one");

  return (
    <SceneFrame chapter={1}>
      <Row gap={22}>
        <OnCue cue="excel" from="scale">
          <Window title="Excel" width={380} height={290} accent={colors.ram}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(3, 1fr)`,
                gap: px(4),
              }}
            >
              {Array.from({ length: 12 }, (_, index) => (
                <div
                  key={index}
                  style={{
                    height: px(48),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: px(4),
                    border: `${px(index === 0 ? 4 : 2)}px solid ${index === 0 ? colors.ram : colors.line}`,
                    fontFamily: monoFont,
                    fontSize: px(34),
                    fontWeight: 700,
                    color: colors.ink,
                  }}
                >
                  {index === 0 ? <span style={{ opacity: one }}>1</span> : null}
                </div>
              ))}
            </div>
          </Window>
        </OnCue>
        <Col gap={30}>
          <Arrow length={90} amount={cues.at("xlsx")} />
          <Arrow length={90} amount={cues.at("csv")} />
        </Col>
        <Col gap={34} align="flex-start">
          <Row gap={16}>
            <FileGlyph
              ext=".xlsx"
              color={colors.storage}
              size={84}
              shown={cues.at("xlsx")}
            />
            <Col gap={0} align="flex-start">
              <Note size={22} style={{ opacity: cues.at("xlsx") }}>
                הפורמט הרגיל של אקסל
              </Note>
              <OnCue cue="n1" from="none">
                <Note size={34} color={colors.ink} weight={700} mono>
                  1.xlsx
                </Note>
              </OnCue>
            </Col>
          </Row>
          <Row gap={16}>
            <FileGlyph
              ext=".csv"
              color={colors.ram}
              size={84}
              lines={1}
              shown={cues.at("csv")}
            />
            <Col gap={0} align="flex-start">
              <Note size={22} ltr style={{ opacity: cues.at("csv") }}>
                CSV UTF-8
              </Note>
              <OnCue cue="n2" from="none">
                <Note size={34} color={colors.ink} weight={700} mono>
                  1.csv
                </Note>
              </OnCue>
            </Col>
          </Row>
        </Col>
        <Arrow length={90} amount={cues.at("notepad")} />
        <OnCue cue="notepad" from="scale">
          <Notepad title="" width={260} height={200}>
            <Note size={24}>פנקס הרשימות</Note>
          </Notepad>
        </OnCue>
      </Row>
    </SceneFrame>
  );
};

const GARBLED = "PK¬¤¶ ¦ !ö±ÞÆ¢× [Content_Types].xml ¬¿»¤ Ðµ¾ß÷ ¶§ªº«¬ xl/ ×¦±";

export const P1NotepadResult: React.FC = () => {
  const cues = useCues();
  const small = cues.at("small", { seconds: 0.8 });
  const big = cues.at("big", { seconds: 0.8 });

  return (
    <SceneFrame chapter={1}>
      <Col gap={20}>
        <Row gap={30} align="flex-start">
          <Col gap={10}>
            <OnCue cue="weird" from="scale">
              <Notepad title="1.xlsx" width={520} height={220}>
                <Note size={26} mono color={colors.ink}>
                  <Marked
                    text={GARBLED}
                    marks={[{ match: "PK", cue: "pk", color: colors.storage }]}
                  />
                </Note>
              </Notepad>
            </OnCue>
            <Row gap={12}>
              <OnCue cue="notbroken" from="scale">
                <Tag color={colors.ram} size={22}>
                  לא מקולקל: מידע דחוס
                </Tag>
              </OnCue>
              <OnCue cue="zip" from="scale">
                <Tag color={colors.storage} solid size={22}>
                  PK: חתימה של קובצי ZIP
                </Tag>
              </OnCue>
            </Row>
          </Col>
          <OnCue cue="csv" from="scale">
            <Notepad title="1.csv" width={340} height={220}>
              <OnCue cue="one" from="none">
                <Note size={60} mono color={colors.ink} weight={700}>
                  1
                </Note>
              </OnCue>
            </Notepad>
          </OnCue>
        </Row>
        <OnCue cue="props">
          <Row gap={34}>
            <Row gap={12}>
              <Note size={26} mono color={colors.ink} weight={700}>
                1.xlsx
              </Note>
              <Bar amount={big} color={colors.storage} width={300} />
              <OnCue cue="big" from="none">
                <Note size={26} color={colors.ink}>
                  אלפי בייטים
                </Note>
              </OnCue>
            </Row>
            <Row gap={12}>
              <Note size={26} mono color={colors.ink} weight={700}>
                1.csv
              </Note>
              <Bar amount={small * 0.04} color={colors.ram} width={120} />
              <OnCue cue="small" from="none">
                <Note size={26} color={colors.ink}>
                  בייטים בודדים
                </Note>
              </OnCue>
            </Row>
            <OnCue cue="same" from="scale">
              <Tag color={colors.os} size={22}>
                אותו נתון
              </Tag>
            </OnCue>
          </Row>
        </OnCue>
      </Col>
    </SceneFrame>
  );
};

const BENEFITS = [
  ["many", "network", "נגיש לתוכנות רבות"],
  ["indep", "shield", "לא תלוי בתוכנה מסוימת"],
  ["future", "clock", "קל לקרוא ולעבד גם בעתיד"],
] as const;

export const P1PlainTextResearch: React.FC = () => {
  const { px } = useLayout();

  return (
    <SceneFrame chapter={1}>
      <Row gap={70}>
        <Col gap={26}>
          <FileGlyph ext=".csv" color={colors.ram} size={190} lines={4} />
          <OnCue cue="csv" from="scale">
            <Tag color={colors.ram} solid size={26}>
              בקורס: הרבה קובצי CSV
            </Tag>
          </OnCue>
        </Col>
        <Col gap={22} align="flex-start">
          <OnCue cue="adv">
            <Title size={42}>במחקר: יתרון לטקסט גולמי</Title>
          </OnCue>
          {BENEFITS.map(([cue, icon, label]) => (
            <OnCue key={cue} cue={cue}>
              <Row gap={16}>
                <Icon icon={icon} size={px(44)} color={colors.ram} />
                <Note size={32} color={colors.ink} weight={600}>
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
