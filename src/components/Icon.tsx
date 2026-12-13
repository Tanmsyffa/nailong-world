import type { SVGProps } from 'react';

export type IconName =
  | 'home'
  | 'compass'
  | 'heart'
  | 'grid'
  | 'map'
  | 'book'
  | 'sliders'
  | 'back'
  | 'close'
  | 'next'
  | 'arrow'
  | 'hand'
  | 'sparkle'
  | 'lock'
  | 'check'
  | 'wifioff'
  | 'pause'
  | 'volume'
  | 'pin'
  | 'image'
  | 'flower'
  | 'water'
  | 'tree'
  | 'castle'
  | 'text'
  | 'info'
  | 'refresh'
  | 'joystick'
  | 'users'
  | 'mountain'
  | 'camera'
  | 'volumeOff'
  | 'printer'
  | 'download'
  | 'mic'
  | 'mail';

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
  strokeWidth?: number;
}

export function Icon({ name, size = 20, strokeWidth = 1.85, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {renderPaths(name)}
    </svg>
  );
}

function renderPaths(name: IconName) {
  switch (name) {
    case 'home':
      return <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />;
    case 'compass':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M15.5 8.5l-2 5-5 2 2-5z" />
        </>
      );
    case 'heart':
      return <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />;
    case 'grid':
      return (
        <>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
        </>
      );
    case 'map':
      return (
        <>
          <path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z" />
          <path d="M9 4v14M15 6v14" />
        </>
      );
    case 'book':
      return (
        <>
          <path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" />
          <path d="M5 17a3 3 0 0 1 3-3h10" />
        </>
      );
    case 'sliders':
      return (
        <>
          <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
          <circle cx="15" cy="7" r="2" />
          <circle cx="9" cy="17" r="2" />
        </>
      );
    case 'back':
      return <path d="M15 5l-7 7 7 7" />;
    case 'close':
      return <path d="M6 6l12 12M18 6L6 18" />;
    case 'next':
      return <path d="M9 5l7 7-7 7" />;
    case 'arrow':
      return <path d="M5 12h14M13 6l6 6-6 6" />;
    case 'hand':
      return (
        <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0 0V8.5a1.5 1.5 0 0 1 3 0V11m0 0v-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-3l-2-3.2a1.5 1.5 0 0 1 2.4-1.6L9 14" />
      );
    case 'sparkle':
      return (
        <>
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
          <path d="M18.5 16.5v3M17 18h3" />
        </>
      );
    case 'lock':
      return (
        <>
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </>
      );
    case 'check':
      return <path d="M5 12.5l4.5 4.5L19 7.5" />;
    case 'wifioff':
      return (
        <path d="M3 3l18 18M5 12.5a10 10 0 0 1 4-2.4M19 12.5a10 10 0 0 0-3-1.9M8.5 16a5 5 0 0 1 5-1.2M12 19.5h.01" />
      );
    case 'pause':
      return <path d="M8.5 5v14M15.5 5v14" />;
    case 'volume':
      return (
        <>
          <path d="M4 10v4h4l5 4V6L8 10z" />
          <path d="M16.5 9a4 4 0 0 1 0 6" />
        </>
      );
    case 'pin':
      return (
        <>
          <path d="M12 21s6-5.5 6-11a6 6 0 0 0-12 0c0 5.5 6 11 6 11z" />
          <circle cx="12" cy="10" r="2" />
        </>
      );
    case 'image':
      return (
        <>
          <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5" />
        </>
      );
    case 'flower':
      return (
        <>
          <circle cx="12" cy="12" r="2.2" />
          <circle cx="12" cy="6.5" r="2.6" />
          <circle cx="17.2" cy="10.4" r="2.6" />
          <circle cx="15.2" cy="16.6" r="2.6" />
          <circle cx="8.8" cy="16.6" r="2.6" />
          <circle cx="6.8" cy="10.4" r="2.6" />
        </>
      );
    case 'water':
      return <path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0" />;
    case 'tree':
      return (
        <>
          <path d="M12 3l6 9h-3l4 6H5l4-6H6z" />
          <path d="M12 18v3" />
        </>
      );
    case 'castle':
      return (
        <>
          <path d="M4 20V9l2-1V5h2v3h2V5h4v3h2V5h2v3l2 1v11z" />
          <path d="M10 20v-5a2 2 0 0 1 4 0v5" />
        </>
      );
    case 'text':
      return <path d="M4 18l5-12 5 12M6 14h6M16 18l3-7 3 7M17 16h4" />;
    case 'info':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </>
      );
    case 'refresh':
      return (
        <path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5" />
      );
    case 'joystick':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3.5" />
        </>
      );
    case 'mountain':
      return (
        <>
          <path d="M3 19l6.5-10 4.2 6.2 2.8-3.7L21 19z" />
          <path d="M8.2 11.5l1.6 1.5 1.8-1.4" />
        </>
      );
    case 'users':
      return (
        <>
          <circle cx="9.5" cy="8.5" r="3" />
          <path d="M4 19a5.5 5.5 0 0 1 11 0" />
          <circle cx="16.5" cy="9.5" r="2.2" />
          <path d="M16.5 14a4 4 0 0 1 4 4" />
        </>
      );
    case 'camera':
      return (
        <>
          <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.4-2h5.2L16 6h1.5A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5z" />
          <circle cx="12" cy="13" r="3.2" />
        </>
      );
    case 'volumeOff':
      return (
        <>
          <path d="M4 10v4h4l5 4V6L8 10z" />
          <path d="M16 9l5 6M21 9l-5 6" />
        </>
      );
    case 'printer':
      return (
        <>
          <path d="M7 9V4h10v5" />
          <rect x="4" y="9" width="16" height="7" rx="2" />
          <path d="M7 14h10v6H7z" />
        </>
      );
    case 'download':
      return (
        <>
          <path d="M12 4v11M7.5 11.5L12 16l4.5-4.5" />
          <path d="M4 19h16" />
        </>
      );
    case 'mic':
      return (
        <>
          <rect x="9" y="3.5" width="6" height="10.5" rx="3" />
          <path d="M6 11a6 6 0 0 0 12 0M12 17v3.5M9 20.5h6" />
        </>
      );
    case 'mail':
      return (
        <>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
          <path d="M4.5 7l7.5 5.5L19.5 7" />
        </>
      );
  }
}
