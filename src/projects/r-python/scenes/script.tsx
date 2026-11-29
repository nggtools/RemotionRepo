import type React from "react";
import { OnCue, useCues, useLayout } from "../../../lib";
import {
  Arrow,
  Card,
  Col,
  FileGlyph,
  Note,
  Notepad,
  Row,
  SceneFrame,
  Tag,
  Term,
  Terminal,
  Title,
} from "../kit";
import { colors, monoFont, tint } from "../theme";

const USES = [
  ["back", "לחזור אליו"],
  ["change", "לשנות אותו"],
  ["share", "לשתף אותו"],
  ["rerun", "להריץ אותו שוב"],
] as const;

export const P3ScriptIdea: React.FC = () => {
  const cues = useCues();

  return (
    <SceneFrame chapter={6}>
      <Row gap={30}>
        <OnCue cue="inter">
          <Card pad={20} width={430}>
            <Col gap={14}>
              <Title size={32}>עבודה אינטראקטיבית</Title>
              <OnCue cue="one">
                <Row gap={8}>
                  <Tag color={colors.os} size={22}>
                    פקודה
                  </Tag>
                  <Arrow length={34} color={colors.os} />
                  <Tag color={colors.os} size={22}>
                    תוצאה
                  </Tag>
                  <Arrow length={34} color={colors.os} />
                  <Tag color={colors.os} size={22}>
                    הבאה
                  </Tag>
                </Row>
              </OnCue>
              <OnCue cue="notenough">
                <Note
                  size={24}
                  color={colors.ink}
                  style={{ textAlign: "center" }}
                >
                  מצוינת להתנסות,
                  <br />
                  לא מספיקה למחקר מסודר
                </Note>
              </OnCue>
            </Col>
          </Card>
        </OnCue>
        <Arrow length={90} amount={cues.at("file")} color={colors.os} />
        <OnCue cue="file">
          <Row gap={30}>
            <Col gap={22}>
              <FileGlyph size={170} lines={5} color={colors.os} />
              <OnCue cue="script" from="scale">
                <Term he="סקריפט" en="Script" color={colors.os} size={40} />
              </OnCue>
            </Col>
            <Col gap={10} align="flex-start">
              <Note size={24}>רצף הפעולות נשמר בקובץ, ואפשר:</Note>
              {USES.map(([cue, label]) => (
                <OnCue key={cue} cue={cue}>
                  <Tag color={colors.ram} size={26}>
                    {label}
                  </Tag>
                </OnCue>
              ))}
            </Col>
          </Row>
        </OnCue>
      </Row>
    </SceneFrame>
  );
};

export const P3ScriptCreate: React.FC = () => {
  const cues = useCues();

  return (
    <SceneFrame chapter={6}>
      <Row gap={44}>
        <Col gap={16}>
          <FileGlyph
            size={150}
            lines={0}
            ext=".py"
            color={colors.python}
            shown={cues.at("name")}
          />
          <OnCue cue="name" from="none">
            <Note size={30} mono color={colors.ink} weight={700}>
              experiment.py
            </Note>
          </OnCue>
          <OnCue cue="empty" from="scale">
            <Tag color={colors.ink} size={24}>
              קובץ ריק
            </Tag>
          </OnCue>
          <OnCue cue="py">
            <Note size={24} color={colors.ink}>
              הסיומת py: קובץ קוד של Python
            </Note>
          </OnCue>
        </Col>
        <Terminal
          width={700}
          height={370}
          size={26}
          lines={[
            { cmd: "cd my_science_project", cue: "cd", where: "~" },
            { cmd: "pwd", cue: "pwd", where: "~/my_science_project" },
            {
              out: "/c/Users/user/my_science_project",
              cue: "ok",
              color: colors.terminalText,
            },
            { cmd: "touch experiment.py", cue: "touch" },
            { cmd: "notepad experiment.py", cue: "notepad" },
          ]}
        />
      </Row>
    </SceneFrame>
  );
};

/** A variable: a named box that holds a value. */
const Variable: React.FC<{ readonly name: string; readonly value: string }> = ({
  name,
  value,
}) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{ display: "flex", alignItems: "center", gap: px(12) }}
    >
      <div
        style={{
          fontFamily: monoFont,
          fontSize: px(38),
          fontWeight: 700,
          color: colors.os,
        }}
      >
        {name}
      </div>
      <div
        style={{
          minWidth: px(90),
          padding: `${px(6)}px ${px(14)}px`,
          boxSizing: "border-box",
          borderRadius: px(12),
          border: `${px(3)}px solid ${colors.os}`,
          backgroundColor: tint(colors.os, 12),
          textAlign: "center",
          fontFamily: monoFont,
          fontSize: px(38),
          fontWeight: 700,
          color: colors.ink,
        }}
      >
        {value}
      </div>
    </div>
  );
};

export const P3ScriptCode: React.FC = () => {
  const assign = [{ match: "=", cue: "assign", color: colors.path }] as const;

  return (
    <SceneFrame chapter={6}>
      <Row gap={40}>
        <Col gap={16} align="flex-start">
          <Row gap={26}>
            <OnCue cue="l1" from="scale">
              <Variable name="a" value="5" />
            </OnCue>
            <OnCue cue="l2" from="scale">
              <Variable name="b" value="10" />
            </OnCue>
          </Row>
          <OnCue cue="sum">
            <Row gap={12}>
              <Tag color={colors.ink} mono size={26}>
                a + b
              </Tag>
              <Note size={26} color={colors.ink}>
                חיבור שני המשתנים
              </Note>
            </Row>
          </OnCue>
          <OnCue cue="assign">
            <Card color={colors.storage} fill={12} pad={14}>
              <Row gap={14}>
                <Title size={44} color={colors.storage} ltr>
                  =
                </Title>
                <Col gap={0} align="flex-start">
                  <Title size={30}>השמה</Title>
                  <OnCue cue="store" from="none">
                    <Note size={24} color={colors.ink}>
                      שומרים ערך תחת שם
                    </Note>
                  </OnCue>
                </Col>
              </Row>
            </Card>
          </OnCue>
        </Col>
        <OnCue cue="open" from="scale">
          <Notepad
            title="experiment.py"
            width={680}
            height={300}
            size={32}
            lines={[
              { cmd: "a = 5", cue: "l1", marks: assign },
              { cmd: "b = 10", cue: "l2", marks: assign },
              { cmd: 'print("The result is", a + b)', cue: "print" },
            ]}
          />
        </OnCue>
      </Row>
    </SceneFrame>
  );
};
