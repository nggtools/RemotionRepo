import React from 'react';

export type IconName =
  | 'pencil'
  | 'plan'
  | 'chat'
  | 'chevronDown'
  | 'chevronLeft'
  | 'chevronRight'
  | 'plus'
  | 'arrowUp'
  | 'arrowLeft'
  | 'stop'
  | 'check'
  | 'x'
  | 'menu'
  | 'dots'
  | 'chart'
  | 'fx'
  | 'bucket'
  | 'lock'
  | 'undo'
  | 'redo'
  | 'history'
  | 'save'
  | 'warning'
  | 'info'
  | 'question'
  | 'file'
  | 'folder'
  | 'home'
  | 'newDoc'
  | 'openFolder'
  | 'search'
  | 'eye'
  | 'user'
  | 'brush'
  | 'filter'
  | 'gear'
  | 'link'
  | 'table'
  | 'sigma'
  | 'globe'
  | 'cloud'
  | 'windows'
  | 'calc'
  | 'sparkle'
  | 'list'
  | 'comment'
  | 'share'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'alignRight'
  | 'percent'
  | 'paste'
  | 'sort'
  | 'grid';

type Props = {
  readonly name: IconName;
  readonly size?: number;
  readonly color?: string;
  readonly stroke?: number;
  readonly style?: React.CSSProperties;
};

/** Minimal 24px stroke icon set, drawn inline so it scales cleanly. */
export const Icon: React.FC<Props> = ({
  name,
  size = 18,
  color = 'currentColor',
  stroke = 1.8,
  style,
}) => {
  const p = {
    fill: 'none',
    stroke: color,
    strokeWidth: stroke,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  const solid = {fill: color, stroke: 'none'};
  let body: React.ReactNode;
  switch (name) {
    case 'pencil':
      body = (
        <>
          <path {...p} d="M4 20l1-4.5L15.5 5a2 2 0 012.8 0l.7.7a2 2 0 010 2.8L8.5 19 4 20z" />
          <path {...p} d="M13.5 7l3.5 3.5" />
        </>
      );
      break;
    case 'plan':
      body = (
        <>
          <rect {...p} x="5" y="4" width="14" height="17" rx="2" />
          <path {...p} d="M9 4V3h6v1" />
          <path {...p} d="M8 10l1.2 1.2L11.5 9M8 15l1.2 1.2 2.3-2.2M13.5 10.5H16M13.5 15.5H16" />
        </>
      );
      break;
    case 'chat':
      body = <path {...p} d="M4.5 18.5l1.2-3.6A7.5 7.5 0 1112 19.5a7.6 7.6 0 01-3.6-.9L4.5 18.5z" />;
      break;
    case 'chevronDown':
      body = <path {...p} d="M7 10l5 5 5-5" />;
      break;
    case 'chevronLeft':
      body = <path {...p} d="M14.5 6l-6 6 6 6" />;
      break;
    case 'chevronRight':
      body = <path {...p} d="M9.5 6l6 6-6 6" />;
      break;
    case 'plus':
      body = <path {...p} d="M12 5v14M5 12h14" />;
      break;
    case 'arrowUp':
      body = <path {...p} d="M12 19V5M6 11l6-6 6 6" />;
      break;
    case 'arrowLeft':
      body = <path {...p} d="M19 12H5M11 6l-6 6 6 6" />;
      break;
    case 'stop':
      body = <rect {...solid} x="7" y="7" width="10" height="10" rx="2" />;
      break;
    case 'check':
      body = <path {...p} d="M5 12.5l4.2 4.2L19 7" />;
      break;
    case 'x':
      body = <path {...p} d="M6 6l12 12M18 6L6 18" />;
      break;
    case 'menu':
      body = <path {...p} d="M4 7h16M4 12h16M4 17h16" />;
      break;
    case 'dots':
      body = (
        <>
          <circle {...solid} cx="5.5" cy="12" r="1.6" />
          <circle {...solid} cx="12" cy="12" r="1.6" />
          <circle {...solid} cx="18.5" cy="12" r="1.6" />
        </>
      );
      break;
    case 'chart':
      body = (
        <>
          <path {...p} d="M4 4v16h16" />
          <path {...p} d="M7.5 15l3.5-4 3 2.5 5-6" />
        </>
      );
      break;
    case 'fx':
      body = (
        <>
          <path {...p} d="M11 5.5c-2 0-2.6 1-3 3L6.5 18.5c-.3 1.6-1 2-2.5 2" />
          <path {...p} d="M5.5 10h6" />
          <path {...p} d="M13 11l6 7M19 11l-6 7" />
        </>
      );
      break;
    case 'bucket':
      body = (
        <>
          <path {...p} d="M5 11l6-6 7 7-6 6a1.5 1.5 0 01-2.1 0L5 13.1a1.5 1.5 0 010-2.1z" />
          <path {...p} d="M5 11h13M19.5 15.5s1.5 1.8 1.5 2.8a1.5 1.5 0 01-3 0c0-1 1.5-2.8 1.5-2.8z" />
        </>
      );
      break;
    case 'lock':
      body = (
        <>
          <rect {...p} x="5" y="10.5" width="14" height="10" rx="2" />
          <path {...p} d="M8 10.5V8a4 4 0 018 0v2.5" />
        </>
      );
      break;
    case 'undo':
      body = <path {...p} d="M9 7L5 11l4 4M5 11h9.5a4.5 4.5 0 010 9H11" />;
      break;
    case 'redo':
      body = <path {...p} d="M15 7l4 4-4 4M19 11H9.5a4.5 4.5 0 000 9H13" />;
      break;
    case 'history':
      body = (
        <>
          <path {...p} d="M4 12a8 8 0 102.4-5.7L4 8.5" />
          <path {...p} d="M4 4.5v4h4M12 8v4.5l3 1.8" />
        </>
      );
      break;
    case 'save':
      body = (
        <>
          <path {...p} d="M5 4h11l3 3v13H5z" />
          <path {...p} d="M8 4v5h7V4M8 20v-6h8v6" />
        </>
      );
      break;
    case 'warning':
      body = (
        <>
          <path {...p} d="M12 4L2.8 19.5h18.4L12 4z" />
          <path {...p} d="M12 10v4.2" />
          <circle {...solid} cx="12" cy="17" r="1.1" />
        </>
      );
      break;
    case 'info':
      body = (
        <>
          <circle {...p} cx="12" cy="12" r="8.5" />
          <path {...p} d="M12 11v5.5" />
          <circle {...solid} cx="12" cy="7.8" r="1.1" />
        </>
      );
      break;
    case 'question':
      body = (
        <>
          <path {...p} d="M9 9a3 3 0 115 2.2c-1.2.9-2 1.4-2 2.8" />
          <circle {...solid} cx="12" cy="17.5" r="1.1" />
        </>
      );
      break;
    case 'file':
      body = (
        <>
          <path {...p} d="M6 3h8l4 4v14H6z" />
          <path {...p} d="M14 3v4h4" />
        </>
      );
      break;
    case 'folder':
      body = <path {...p} d="M3.5 7a1.5 1.5 0 011.5-1.5h4.5l2 2H19A1.5 1.5 0 0120.5 9v9a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 18z" />;
      break;
    case 'home':
      body = <path {...p} d="M4 11l8-6.5 8 6.5M6.5 9.5V19h4v-5h3v5h4V9.5" />;
      break;
    case 'newDoc':
      body = (
        <>
          <path {...p} d="M6 3h8l4 4v14H6z" />
          <path {...p} d="M12 10.5v6M9 13.5h6" />
        </>
      );
      break;
    case 'openFolder':
      body = <path {...p} d="M3.5 18.5V6.5A1.5 1.5 0 015 5h4.5l2 2H17a1.5 1.5 0 011.5 1.5V10M3.5 18.5l2.7-7.3A1.5 1.5 0 017.6 10h13l-3 8.5H3.5z" />;
      break;
    case 'search':
      body = (
        <>
          <circle {...p} cx="10.5" cy="10.5" r="6" />
          <path {...p} d="M15 15l5 5" />
        </>
      );
      break;
    case 'eye':
      body = (
        <>
          <path {...p} d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
          <circle {...p} cx="12" cy="12" r="3" />
        </>
      );
      break;
    case 'user':
      body = (
        <>
          <circle {...p} cx="12" cy="8.5" r="3.8" />
          <path {...p} d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5" />
        </>
      );
      break;
    case 'brush':
      body = (
        <>
          <path {...p} d="M14 4.5l5.5 5.5-6.8 6.8-5.5-5.5z" />
          <path {...p} d="M7.2 11.3c-2 0-3.2 1.5-3.2 3.2 0 2-1 3-1.5 3.5 4.5.5 7.5-1 7.5-4" />
        </>
      );
      break;
    case 'filter':
      body = <path {...p} d="M4 5h16l-6.2 7.5V19l-3.6-1.8v-4.7z" />;
      break;
    case 'gear':
      body = (
        <>
          <circle {...p} cx="12" cy="12" r="3" />
          <path {...p} d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6" />
        </>
      );
      break;
    case 'link':
      body = (
        <>
          <path {...p} d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1" />
          <path {...p} d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />
        </>
      );
      break;
    case 'table':
      body = (
        <>
          <rect {...p} x="3.5" y="5" width="17" height="14" rx="1.5" />
          <path {...p} d="M3.5 9.5h17M3.5 14h17M9.5 5v14M15 5v14" />
        </>
      );
      break;
    case 'sigma':
      body = <path {...p} d="M17 5H7l5.5 7L7 19h10" />;
      break;
    case 'globe':
      body = (
        <>
          <circle {...p} cx="12" cy="12" r="8.5" />
          <path {...p} d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z" />
        </>
      );
      break;
    case 'cloud':
      body = <path {...p} d="M7 18.5h10a4 4 0 00.7-7.9A5.5 5.5 0 007.1 9.3 4.6 4.6 0 007 18.5z" />;
      break;
    case 'windows':
      body = (
        <>
          <rect {...solid} x="3.5" y="3.5" width="7.8" height="7.8" rx="0.8" />
          <rect {...solid} x="12.7" y="3.5" width="7.8" height="7.8" rx="0.8" />
          <rect {...solid} x="3.5" y="12.7" width="7.8" height="7.8" rx="0.8" />
          <rect {...solid} x="12.7" y="12.7" width="7.8" height="7.8" rx="0.8" />
        </>
      );
      break;
    case 'calc':
      body = (
        <>
          <rect {...p} x="5" y="3" width="14" height="18" rx="2" />
          <path {...p} d="M8 7.5h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" />
        </>
      );
      break;
    case 'sparkle':
      body = <path {...solid} d="M12 2.5l1.9 6.1L20 10.5l-6.1 1.9L12 18.5l-1.9-6.1L4 10.5l6.1-1.9z" />;
      break;
    case 'list':
      body = <path {...p} d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" />;
      break;
    case 'comment':
      body = <path {...p} d="M5 5h14a1 1 0 011 1v9a1 1 0 01-1 1h-7l-4 3.5V16H5a1 1 0 01-1-1V6a1 1 0 011-1z" />;
      break;
    case 'share':
      body = (
        <>
          <path {...p} d="M13.5 5.5l5 4.5-5 4.5V12c-4 0-6.5 1.2-8.5 4.5.5-4.5 3-8 8.5-8.3z" />
        </>
      );
      break;
    case 'bold':
      body = <path {...p} strokeWidth={stroke + 0.6} d="M7.5 5h5.5a3.2 3.2 0 010 6.4H7.5zM7.5 11.4H14a3.3 3.3 0 010 6.6H7.5z" />;
      break;
    case 'italic':
      body = <path {...p} d="M10 5h7M7 19h7M14 5l-4 14" />;
      break;
    case 'underline':
      body = <path {...p} d="M7 4.5v6a5 5 0 0010 0v-6M6 20h12" />;
      break;
    case 'alignRight':
      body = <path {...p} d="M4 6h16M9 10h11M4 14h16M9 18h11" />;
      break;
    case 'percent':
      body = (
        <>
          <path {...p} d="M18 6L6 18" />
          <circle {...p} cx="7.5" cy="7.5" r="2" />
          <circle {...p} cx="16.5" cy="16.5" r="2" />
        </>
      );
      break;
    case 'paste':
      body = (
        <>
          <rect {...p} x="5" y="5" width="14" height="16" rx="1.5" />
          <path {...p} d="M9 5V3.5h6V5M9 3.5h6v3H9z" />
        </>
      );
      break;
    case 'sort':
      body = <path {...p} d="M7 4v16M4 17l3 3 3-3M14 6h6M14 11h4.5M14 16h3" />;
      break;
    case 'grid':
      body = (
        <>
          <rect {...p} x="4" y="4" width="16" height="16" rx="1.5" />
          <path {...p} d="M4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16" />
        </>
      );
      break;
    default:
      body = null;
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{display: 'block', flexShrink: 0, ...style}}
    >
      {body}
    </svg>
  );
};
