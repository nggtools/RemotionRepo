import type React from "react";
import { Icon, OnCue, useCues, useLayout } from "../../../lib";
import {
  Arrow,
  Card,
  Col,
  FileGlyph,
  HwTile,
  Note,
  Row,
  SceneFrame,
  Tag,
  Term,
  Terminal,
  Title,
  Verdict,
} from "../kit";
import { colors, monoFont } from "../theme";

const MACHINE_LINES = [
  "10110000 01100001",
  "00000100 00000101",
  "11101011 11111110",
  "01001000 10001001",
] as const;

export const P2MachineCode: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();

  return (
    <SceneFrame chapter={4}>
      <Row gap={30}>
        <HwTile kind="cpu" width={220} glyph={110} shown={cues.at("cpu")} />
        <OnCue cue="mc">
          <Card color={colors.cpu} pad={18}>
            <Col gap={10}>
              <Note size={24} color={colors.cpu} weight={700}>
                שפת מכונה
              </Note>
              <div
                dir="ltr"
                style={{
                  fontFamily: monoFont,
                  fontSize: px(26),
                  fontWeight: 600,
                  lineHeight: 1.45,
                  color: colors.ink,
                  whiteSpace: "pre",
                }}
              >
                {MACHINE_LINES.join("\n")}
              </div>
            </Col>
          </Card>
        </OnCue>
        <Col gap={12} align="flex-start">
          <OnCue cue="write">
            <Note size={26} color={colors.ink} weight={600}>
              לכתוב הוראות ישירות כך?
            </Note>
          </OnCue>
          <OnCue cue="hard" from="scale">
            <Tag color={colors.cpu} size={26}>
              מסובך מאוד
            </Tag>
          </OnCue>
          <OnCue cue="slow" from="scale">
            <Tag color={colors.cpu} size={26}>
              איטי מאוד
            </Tag>
          </OnCue>
          <OnCue cue="err" from="scale">
            <Tag color={colors.cpu} size={26}>
              קל מאוד לטעות
            </Tag>
          </OnCue>
        </Col>
        <Arrow length={70} amount={cues.at("langs")} color={colors.os} />
        <OnCue cue="langs" from="scale">
          <Card color={colors.os} fill={16} pad={20}>
            <Title size={44} color={colors.os} style={{ whiteSpace: "nowrap" }}>
              שפות תכנות
            </Title>
          </Card>
        </OnCue>
      </Row>
    </SceneFrame>
  );
};

export const P2Language: React.FC = () => {
  const cues = useCues();

  return (
    <SceneFrame chapter={4}>
      <Col gap={24}>
        <Row gap={14}>
          <OnCue cue="words" from="scale">
            <Tag color={colors.os} size={28}>
              מילים
            </Tag>
          </OnCue>
          <OnCue cue="signs" from="scale">
            <Tag color={colors.os} size={28}>
              סימנים
            </Tag>
          </OnCue>
          <OnCue cue="rules" from="scale">
            <Tag color={colors.os} size={28}>
              חוקי תחביר
              <span style={{ opacity: cues.at("syntax") }}>· Syntax</span>
            </Tag>
          </OnCue>
          <OnCue cue="human">
            <Note size={26} color={colors.ink} weight={600}>
              הוראות בצורה שבני אדם מבינים
            </Note>
          </OnCue>
        </Row>
        <Row gap={18}>
          <OnCue cue="code">
            <Card color={colors.ink} pad={18}>
              <Col gap={8}>
                <Row gap={12}>
                  <Title size={34}>קוד</Title>
                  <OnCue cue="text" from="scale">
                    <Tag color={colors.ram} size={22}>
                      עדיין רק טקסט
                    </Tag>
                  </OnCue>
                </Row>
                <Note size={28} mono color={colors.ink} weight={700}>
                  {'print("Hello Python")'}
                </Note>
              </Col>
            </Card>
          </OnCue>
          <Arrow length={80} amount={cues.at("trans")} color={colors.os} />
          <OnCue cue="trans" from="scale">
            <Card color={colors.os} fill={14} pad={18} dashed>
              <Col gap={4}>
                <Title size={32} color={colors.os}>
                  תוכנה שמתרגמת
                </Title>
                <OnCue cue="two" from="none">
                  <Note size={24} color={colors.ink} weight={600}>
                    שתי דרכים מרכזיות
                  </Note>
                </OnCue>
              </Col>
            </Card>
          </OnCue>
          <Arrow length={80} amount={cues.at("trans")} color={colors.os} />
          <OnCue cue="cpu">
            <HwTile kind="cpu" width={310} glyph={70} compact>
              <Row gap={8}>
                <Verdict ok={false} size={28} />
                <Note size={20} color={colors.ink} weight={600}>
                  לא קורא Python או R
                </Note>
              </Row>
            </HwTile>
          </OnCue>
        </Row>
      </Col>
    </SceneFrame>
  );
};

/** A book, for the translator picture. */
const Book: React.FC<{ readonly color: string; readonly label: string }> = ({
  color,
  label,
}) => {
  const { px } = useLayout();
  return (
    <Col gap={4}>
      <Icon icon="book" size={px(64)} color={color} strokeWidth={1.9} />
      <Note size={22} color={colors.ink}>
        {label}
      </Note>
    </Col>
  );
};

export const P2Compiler: React.FC = () => {
  const cues = useCues();

  return (
    <SceneFrame chapter={4}>
      <Col gap={16}>
        <Row gap={18}>
          <OnCue cue="comp" from="scale">
            <Term he="הידור" en="Compilation" color={colors.os} size={44} />
          </OnCue>
          <OnCue cue="ahead" from="scale">
            <Tag color={colors.os} solid size={24}>
              מתרגמים מראש
            </Tag>
          </OnCue>
        </Row>
        <Row gap={16}>
          <OnCue cue="compiler">
            <Col gap={12}>
              <FileGlyph size={84} lines={4} />
              <Note size={22} color={colors.ink}>
                קוד המקור
              </Note>
            </Col>
          </OnCue>
          <Arrow length={80} amount={cues.at("compiler")} color={colors.os} />
          <OnCue cue="compiler" from="scale">
            <Card color={colors.os} fill={14} pad={18}>
              <Col gap={2}>
                <Title size={34} color={colors.os} ltr>
                  Compiler
                </Title>
                <Note size={24} color={colors.ink}>
                  מהדר
                </Note>
              </Col>
            </Card>
          </OnCue>
          <Arrow length={80} amount={cues.at("out")} color={colors.os} />
          <OnCue cue="out">
            <Col gap={12}>
              <FileGlyph size={84} lines={0} color={colors.cpu} ext="0101" />
              <Note size={22} color={colors.ink}>
                קובץ תוכנה בשפת מכונה
              </Note>
            </Col>
          </OnCue>
        </Row>
        <Row gap={20}>
          <OnCue cue="in">
            <Book color={colors.ink} label="ספר בשפה אחת" />
          </OnCue>
          <OnCue cue="book" from="scale">
            <Tag color={colors.ink} size={24}>
              כמו מתרגם ספרים
            </Tag>
          </OnCue>
          <OnCue cue="newbook">
            <Book color={colors.cpu} label="ספר חדש בשפה אחרת" />
          </OnCue>
          <Col gap={10} align="flex-start">
            <OnCue cue="reuse">
              <Tag color={colors.ram} size={22}>
                משתמשים בתוצר בלי לתרגם שוב
              </Tag>
            </OnCue>
            <OnCue cue="change">
              <Tag color={colors.cpu} size={22}>
                שינוי בקוד המקור: הידור מחדש
              </Tag>
            </OnCue>
          </Col>
        </Row>
      </Col>
    </SceneFrame>
  );
};

export const P2Interpreter: React.FC = () => {
  const cues = useCues();

  return (
    <SceneFrame chapter={4}>
      <Col gap={20}>
        <Row gap={18}>
          <OnCue cue="interp" from="scale">
            <Term he="מפרש" en="Interpreter" color={colors.os} size={44} />
          </OnCue>
          <OnCue cue="sim" from="scale">
            <Tag color={colors.os} solid size={24}>
              כמו מתורגמן סימולטני
            </Tag>
          </OnCue>
        </Row>
        <Row gap={36}>
          <Col gap={8}>
            <OnCue cue="one" from="scale">
              <Tag color={colors.os} size={26}>
                כותבים פעולה אחת
              </Tag>
            </OnCue>
            <Arrow
              to="down"
              length={36}
              amount={cues.at("see")}
              color={colors.os}
            />
            <OnCue cue="see" from="scale">
              <Tag color={colors.os} size={26}>
                רואים את התוצאה
              </Tag>
            </OnCue>
            <Arrow
              to="down"
              length={36}
              amount={cues.at("decide")}
              color={colors.os}
            />
            <OnCue cue="decide" from="scale">
              <Tag color={colors.os} size={26}>
                מחליטים על הפעולה הבאה
              </Tag>
            </OnCue>
          </Col>
          <Col gap={12}>
            <Terminal
              title="Interpreter"
              width={520}
              height={190}
              size={30}
              lines={[
                { cmd: "2 + 2", cue: "recv", prompt: ">" },
                { out: "4", cue: "now", color: colors.terminalText },
              ]}
            />
            <Row gap={12}>
              <OnCue cue="inter" from="scale">
                <Title size={36} color={colors.os}>
                  עבודה אינטראקטיבית
                </Title>
              </OnCue>
              <OnCue cue="r" from="scale">
                <Tag color={colors.rlang} solid size={26} ltr>
                  R
                </Tag>
              </OnCue>
              <OnCue cue="py" from="scale">
                <Tag color={colors.python} solid size={26} ltr>
                  Python
                </Tag>
              </OnCue>
            </Row>
          </Col>
        </Row>
      </Col>
    </SceneFrame>
  );
};

export const P2Details: React.FC = () => {
  const cues = useCues();

  return (
    <SceneFrame chapter={4}>
      <Col gap={24}>
        <OnCue cue="complex">
          <Note size={30} color={colors.ink} weight={600}>
            בפועל, מנגנוני ההרצה מורכבים יותר
          </Note>
        </OnCue>
        <Row gap={16}>
          <Tag color={colors.python} size={26}>
            קוד Python
          </Tag>
          <Arrow length={70} amount={cues.at("step")} color={colors.os} />
          <OnCue cue="step" from="scale">
            <Card color={colors.os} fill={12} pad={14} dashed>
              <Note size={26} color={colors.ink} weight={700}>
                שלב פנימי של הידור
              </Note>
            </Card>
          </OnCue>
          <Arrow length={70} amount={cues.at("step")} color={colors.os} />
          <Tag color={colors.ram} size={26}>
            תוצאה
          </Tag>
          <OnCue cue="us">
            <Note size={24}>מבחינתנו: הוראה, ומיד תוצאה</Note>
          </OnCue>
        </Row>
        <OnCue cue="fact">
          <Card color={colors.storage} fill={10} pad={20}>
            <Row gap={16}>
              <Tag color={colors.storage} solid size={22}>
                פרט מעניין
              </Tag>
              <Note size={28} color={colors.ink} weight={600}>
                המפרש הנפוץ של Python הוא בעצמו תוכנה
              </Note>
              <OnCue cue="c" from="scale">
                <Tag color={colors.ink} size={24}>
                  שנכתבה בעיקר בשפת C
                </Tag>
              </OnCue>
              <OnCue cue="compiled" from="scale">
                <Tag color={colors.os} solid size={24}>
                  ועברה הידור
                </Tag>
              </OnCue>
            </Row>
          </Card>
        </OnCue>
      </Col>
    </SceneFrame>
  );
};

export const P2BashIsLanguage: React.FC = () => {
  return (
    <SceneFrame chapter={4}>
      <Row gap={40}>
        <Col gap={16} align="flex-start">
          <OnCue cue="wrote" from="scale">
            <Title size={50} color={colors.os}>
              כבר כתבנו קוד
            </Title>
          </OnCue>
          <OnCue cue="lang">
            <Row gap={12}>
              <Tag color={colors.ink} solid size={26} ltr>
                Bash
              </Tag>
              <Note size={28} color={colors.ink} weight={600}>
                היא בעצמה שפת תכנות
              </Note>
            </Row>
          </OnCue>
          <OnCue cue="interp">
            <Note size={28} color={colors.ink} weight={600}>
              והתוכנה שמפרשת אותה: סוג של מפרש
            </Note>
          </OnCue>
          <OnCue cue="rules">
            <Tag color={colors.cpu} size={24}>
              לכל שפת תכנות חוקים משלה
            </Tag>
          </OnCue>
          <OnCue cue="install">
            <Row gap={12}>
              <Note size={26} color={colors.ink}>
                מתקינים שני מפרשים:
              </Note>
              <Tag color={colors.rlang} size={26} ltr>
                R
              </Tag>
              <Tag color={colors.python} size={26} ltr>
                Python
              </Tag>
            </Row>
          </OnCue>
        </Col>
        <Terminal
          width={620}
          height={300}
          size={26}
          lines={[
            {
              cmd: "echo hello",
              marks: [{ match: "echo", cue: "echo", color: colors.prompt }],
            },
            { out: "hello", color: colors.terminalText },
            {
              cmd: "cd my_science_project",
              marks: [{ match: "cd", cue: "cd", color: colors.prompt }],
            },
            {
              cmd: "pwd",
              marks: [{ match: "pwd", cue: "pwd", color: colors.prompt }],
            },
            {
              out: "/c/Users/user/my_science_project",
              color: colors.terminalText,
            },
          ]}
        />
      </Row>
    </SceneFrame>
  );
};
