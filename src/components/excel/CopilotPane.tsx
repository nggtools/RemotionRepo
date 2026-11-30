import React from 'react';
import {C, FONT} from '../../design/theme';
import {Icon, IconName} from '../brand/Icon';
import {CopilotLogo} from '../brand/Logos';
import {
  MENU,
  MENU_BOTTOM,
  PANE,
  PANE_BOTTOM,
  PANE_W,
  PANE_X,
  PANE_Y,
} from './layout';

export type Mode = 'edit' | 'plan' | 'chat';

/** Labels and descriptions exactly as shown in Microsoft's documentation. */
export const MODE_INFO: Record<Mode, {label: string; desc: string; icon: IconName}> = {
  edit: {label: 'Allow editing', desc: 'Copilot can edit your document directly.', icon: 'pencil'},
  plan: {label: 'Plan', desc: 'Come up with a plan before editing.', icon: 'plan'},
  chat: {label: 'Chat only', desc: 'Copilot will respond in chat only.', icon: 'chat'},
};

export const PLACEHOLDER: Record<Mode, string> = {
  edit: 'Edit with Copilot', // verified (Microsoft Support screenshot)
  plan: 'Edit with Copilot',
  chat: 'Message Copilot', // not verified – see production report
};

export type PaneProps = {
  readonly open: number; // 0..1 slide
  readonly mode: Mode;
  readonly menuOpen: number; // 0..1
  readonly menuHover: Mode | null;
  readonly modePillHover: number;
  readonly inputText: string;
  readonly inputFocus: number;
  readonly caretOn: boolean;
  readonly sendState: 'empty' | 'ready' | 'stop';
  readonly sendHover: number;
  readonly messages: React.ReactNode;
  readonly welcome: number; // 0..1 visibility of the welcome state
};

const SendButton: React.FC<{state: PaneProps['sendState']; hover: number}> = ({
  state,
  hover,
}) => {
  const bg = state === 'empty' ? '#E6E6E6' : '#242424';
  return (
    <div
      style={{
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        scale: 1 + hover * 0.08,
        boxShadow: hover > 0 ? `0 0 0 ${3 * hover}px rgba(36,36,36,0.12)` : 'none',
      }}
    >
      {state === 'stop' ? (
        <Icon name="stop" size={16} color="#fff" />
      ) : (
        <Icon name="arrowUp" size={17} color={state === 'empty' ? '#A0A0A0' : '#fff'} stroke={2} />
      )}
    </div>
  );
};

const ModeMenu: React.FC<{mode: Mode; open: number; hover: Mode | null}> = ({
  mode,
  open,
  hover,
}) => {
  if (open <= 0) {
    return null;
  }
  const order: Mode[] = ['edit', 'plan', 'chat'];
  return (
    <div
      style={{
        position: 'absolute',
        left: MENU.x - PANE_X,
        bottom: PANE_BOTTOM - MENU_BOTTOM,
        width: MENU.w,
        padding: MENU.pad,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        boxShadow: '0 2px 6px rgba(0,0,0,0.10), 0 10px 26px rgba(0,0,0,0.16)',
        opacity: open,
        translate: `0 ${(1 - open) * 10}px`,
        transformOrigin: 'bottom left',
        scale: 0.96 + 0.04 * open,
        boxSizing: 'border-box',
        zIndex: 5,
      }}
    >
      {order.map((m) => {
        const info = MODE_INFO[m];
        const selected = m === mode;
        const hovered = m === hover;
        return (
          <div
            key={m}
            style={{
              height: MENU.itemH,
              borderRadius: 9,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '0 10px',
              backgroundColor: hovered ? '#F0F0F0' : selected ? '#F7F7F7' : 'transparent',
              border: hovered ? '1.5px solid #1A1A1A' : '1.5px solid transparent',
              boxSizing: 'border-box',
            }}
          >
            <Icon name={info.icon} size={18} color="#242424" stroke={1.7} />
            <div style={{flex: 1, lineHeight: 1.2}}>
              <div style={{fontSize: 13.5, fontWeight: 600, color: '#242424'}}>{info.label}</div>
              <div style={{fontSize: 11, color: '#616161', marginTop: 2}}>{info.desc}</div>
            </div>
            {selected ? <Icon name="check" size={15} color="#242424" stroke={2} /> : null}
          </div>
        );
      })}
    </div>
  );
};

export const CopilotPane: React.FC<PaneProps> = (p) => {
  if (p.open <= 0) {
    return null;
  }
  const info = MODE_INFO[p.mode];
  const hasText = p.inputText.length > 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: PANE_X,
        top: PANE_Y,
        width: PANE_W,
        height: PANE_BOTTOM - PANE_Y,
        translate: `${(1 - p.open) * (PANE_W + 10)}px 0`,
        backgroundColor: '#FAFAFA',
        borderLeft: `1px solid ${C.officeBorder}`,
        boxShadow: '-6px 0 16px rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: FONT,
        color: C.officeText,
      }}
    >
      {/* Header */}
      <div
        style={{
          height: PANE.headerH,
          display: 'flex',
          alignItems: 'center',
          padding: '0 12px',
          gap: 10,
          flexShrink: 0,
        }}
      >
        <Icon name="menu" size={16} color={C.officeSubtle} />
        <CopilotLogo size={18} id="pane" />
        <span style={{fontSize: 14, fontWeight: 600}}>Copilot</span>
        <div style={{marginLeft: 'auto', display: 'flex', gap: 14}}>
          <Icon name="dots" size={16} color={C.officeSubtle} />
          <Icon name="x" size={15} color={C.officeSubtle} stroke={1.6} />
        </div>
      </div>

      {/* Conversation */}
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '0 14px 10px',
          gap: 12,
          position: 'relative',
        }}
      >
        {p.welcome > 0 ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              opacity: p.welcome,
              paddingBottom: 30,
            }}
          >
            <CopilotLogo size={40} id="welcome" />
            <div style={{display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center'}}>
              {['Research with Copilot', 'Create a table', 'Teach me something about Excel'].map(
                (s) => (
                  <div
                    key={s}
                    style={{
                      fontSize: 12,
                      padding: '6px 12px',
                      borderRadius: 8,
                      backgroundColor: '#FFFFFF',
                      border: `1px solid ${C.officeBorder}`,
                      color: '#424242',
                    }}
                  >
                    {s}
                  </div>
                ),
              )}
            </div>
          </div>
        ) : null}
        {p.messages}
      </div>

      {/* Footer: mode selector + input */}
      <div
        style={{
          padding: `0 ${PANE.side}px ${PANE.inputBottomGap}px`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: PANE.modeGap,
          flexShrink: 0,
          position: 'relative',
        }}
      >
        <ModeMenu mode={p.mode} open={p.menuOpen} hover={p.menuHover} />
        <div
          style={{
            height: PANE.modeH,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '0 8px',
            borderRadius: 6,
            backgroundColor: p.modePillHover > 0 ? '#E4E4E4' : '#EDEDED',
            fontSize: 12.5,
            color: '#3A3A3A',
          }}
        >
          {info.label}
          <Icon name="chevronDown" size={12} color="#555" />
        </div>
        <div
          style={{
            width: '100%',
            minHeight: PANE.inputH,
            borderRadius: 23,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${p.inputFocus > 0.5 ? '#8A8A8A' : '#CFCFCF'}`,
            boxShadow: p.inputFocus > 0 ? `0 0 0 ${2 * p.inputFocus}px rgba(0,0,0,0.06)` : 'none',
            display: 'flex',
            alignItems: 'flex-end',
            gap: 6,
            padding: '6px 7px 6px 12px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{height: 32, display: 'flex', alignItems: 'center'}}>
            <Icon name="plus" size={17} color="#424242" stroke={1.6} />
          </div>
          <div
            dir={hasText ? 'rtl' : 'ltr'}
            style={{
              flex: 1,
              minHeight: 32,
              display: 'flex',
              alignItems: 'center',
              fontSize: 13,
              lineHeight: '18px',
              color: hasText ? '#242424' : '#8A8A8A',
              padding: '2px 0',
              textAlign: hasText ? 'right' : 'left',
            }}
          >
            <span>
              {hasText ? p.inputText : p.inputFocus > 0.5 ? '' : PLACEHOLDER[p.mode]}
              {p.inputFocus > 0.5 ? (
                <span
                  style={{
                    display: 'inline-block',
                    width: 1.3,
                    height: 15,
                    verticalAlign: -3,
                    marginInline: 1,
                    backgroundColor: p.caretOn ? '#242424' : 'transparent',
                  }}
                />
              ) : null}
              {!hasText && p.inputFocus > 0.5 ? (
                <span style={{color: '#8A8A8A'}}>{PLACEHOLDER[p.mode]}</span>
              ) : null}
            </span>
          </div>
          <SendButton state={p.sendState} hover={p.sendHover} />
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Conversation building blocks                                        */
/* ------------------------------------------------------------------ */

export const UserBubble: React.FC<{readonly text: string; readonly appear: number}> = ({
  text,
  appear,
}) => (
  <div
    style={{
      alignSelf: 'flex-end',
      maxWidth: '88%',
      opacity: appear,
      translate: `0 ${(1 - appear) * 10}px`,
      flexShrink: 0,
    }}
  >
    <div
      dir="rtl"
      style={{
        backgroundColor: '#EDEDED',
        borderRadius: 12,
        padding: '8px 12px',
        fontSize: 12.5,
        lineHeight: '18px',
        color: '#242424',
        textAlign: 'right',
      }}
    >
      {text}
    </div>
  </div>
);

/** Indeterminate "working" shimmer (no invented status text). */
export const Thinking: React.FC<{readonly t: number; readonly appear: number}> = ({t, appear}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      opacity: appear,
      flexShrink: 0,
      alignSelf: 'flex-start',
    }}
  >
    <CopilotLogo size={18} id="think" />
    <div style={{display: 'flex', gap: 5}}>
      {[0, 1, 2].map((i) => {
        const ph = Math.sin((t * 2 * Math.PI) / 1.1 - i * 0.9);
        return (
          <span
            key={i}
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: '#7A7A7A',
              opacity: 0.35 + 0.45 * (ph * 0.5 + 0.5),
              translate: `0 ${-1.5 * (ph * 0.5 + 0.5)}px`,
            }}
          />
        );
      })}
    </div>
  </div>
);

export const BotBlock: React.FC<{
  readonly appear: number;
  readonly children: React.ReactNode;
}> = ({appear, children}) => (
  <div
    dir="rtl"
    style={{
      opacity: appear,
      translate: `0 ${(1 - appear) * 8}px`,
      fontSize: 12.5,
      lineHeight: '19px',
      color: '#242424',
      textAlign: 'right',
      flexShrink: 0,
    }}
  >
    {children}
  </div>
);

/** Progress heading + step list shown while Copilot edits the workbook. */
export const ProgressSteps: React.FC<{
  readonly t: number;
  readonly title: string;
  readonly steps: {label: string; start: number; done: number}[];
}> = ({t, title, steps}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 7}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 4, fontSize: 13.5, fontWeight: 600}}>
      {title}
      <Icon name="chevronLeft" size={13} color="#555" />
    </div>
    {steps.map((s) => {
      if (t < s.start) {
        return null;
      }
      const done = t >= s.done;
      const a = Math.min(1, (t - s.start) / 0.3);
      return (
        <div
          key={s.label}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 12,
            color: done ? '#424242' : '#242424',
            opacity: a,
          }}
        >
          <span
            style={{
              width: 15,
              height: 15,
              borderRadius: 8,
              border: done ? 'none' : '1.6px solid #9A9A9A',
              borderTopColor: done ? undefined : '#242424',
              backgroundColor: done ? '#242424' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              rotate: done ? '0deg' : `${(t * 360 * 1.4) % 360}deg`,
              boxSizing: 'border-box',
              flexShrink: 0,
            }}
          >
            {done ? <Icon name="check" size={11} color="#fff" stroke={2.4} /> : null}
          </span>
          {s.label}
        </div>
      );
    })}
  </div>
);

export const ActionChips: React.FC<{readonly appear: number}> = ({appear}) => (
  <div style={{display: 'flex', gap: 8, marginTop: 8, opacity: appear}} dir="ltr">
    {['Undo', 'Done'].map((l, i) => (
      <span
        key={l}
        style={{
          fontSize: 11.5,
          padding: '3px 12px',
          borderRadius: 6,
          border: `1px solid ${i === 1 ? '#242424' : C.officeBorder}`,
          backgroundColor: i === 1 ? '#242424' : '#FFFFFF',
          color: i === 1 ? '#FFFFFF' : '#242424',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        {i === 0 ? <Icon name="undo" size={12} color="#242424" /> : null}
        {l}
      </span>
    ))}
  </div>
);
