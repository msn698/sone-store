import type { SVGProps } from "react";

/*
  Sone icon set. 24px grid, 1.5px stroke, square-ish terminals: drawn to sit
  next to the data face rather than borrowed from a stock set.
*/
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function make(paths: React.ReactNode, displayName: string) {
  const Icon = ({ size = 20, strokeWidth = 1.5, ...props }: IconProps) => (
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
      {...props}
    >
      {paths}
    </svg>
  );
  Icon.displayName = displayName;
  return Icon;
}

export const IconBag = make(
  <>
    <path d="M5 8h14l-1 12H6L5 8Z" />
    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
  </>,
  "IconBag",
);
export const IconSearch = make(
  <>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="m15 15 5 5" />
  </>,
  "IconSearch",
);
export const IconUser = make(
  <>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" />
  </>,
  "IconUser",
);
export const IconHeart = make(
  <path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 6.8a4.2 4.2 0 0 1 7.5 2.7c0 5.6-7.5 10-7.5 10Z" />,
  "IconHeart",
);
export const IconHeartFilled = make(
  <path fill="currentColor" d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 6.8a4.2 4.2 0 0 1 7.5 2.7c0 5.6-7.5 10-7.5 10Z" />,
  "IconHeartFilled",
);
export const IconClose = make(<path d="M6 6l12 12M18 6 6 18" />, "IconClose");
export const IconPlus = make(<path d="M12 5v14M5 12h14" />, "IconPlus");
export const IconMinus = make(<path d="M5 12h14" />, "IconMinus");
export const IconArrowRight = make(<path d="M4 12h15m-5-5 5 5-5 5" />, "IconArrowRight");
export const IconArrowLeft = make(<path d="M20 12H5m5-5-5 5 5 5" />, "IconArrowLeft");
export const IconArrowUpRight = make(<path d="M7 17 17 7M9 7h8v8" />, "IconArrowUpRight");
export const IconChevronDown = make(<path d="m6 9 6 6 6-6" />, "IconChevronDown");
export const IconChevronRight = make(<path d="m9 6 6 6-6 6" />, "IconChevronRight");
export const IconChevronLeft = make(<path d="m15 6-6 6 6 6" />, "IconChevronLeft");
export const IconCheck = make(<path d="m5 12.5 4.5 4.5L19 7.5" />, "IconCheck");
export const IconPlay = make(<path fill="currentColor" stroke="none" d="M8 5.5v13a.6.6 0 0 0 .9.5l10.3-6.5a.6.6 0 0 0 0-1L8.9 5a.6.6 0 0 0-.9.5Z" />, "IconPlay");
export const IconPause = make(
  <>
    <rect x="6.5" y="5" width="3.5" height="14" rx=".6" fill="currentColor" stroke="none" />
    <rect x="14" y="5" width="3.5" height="14" rx=".6" fill="currentColor" stroke="none" />
  </>,
  "IconPause",
);
export const IconSun = make(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
  </>,
  "IconSun",
);
export const IconMoon = make(<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />, "IconMoon");
export const IconMonitor = make(
  <>
    <rect x="3" y="4.5" width="18" height="12" rx="1.5" />
    <path d="M9 20h6M12 16.5V20" />
  </>,
  "IconMonitor",
);
export const IconTruck = make(
  <>
    <path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </>,
  "IconTruck",
);
export const IconBox = make(
  <>
    <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Z" />
    <path d="M3.5 7.5 12 12l8.5-4.5M12 12v9" />
  </>,
  "IconBox",
);
export const IconReturn = make(<path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />, "IconReturn");
export const IconLock = make(
  <>
    <rect x="5" y="10.5" width="14" height="10" rx="1.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </>,
  "IconLock",
);
export const IconCard = make(
  <>
    <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
    <path d="M2.5 9.5h19M6 15h4" />
  </>,
  "IconCard",
);
export const IconChat = make(<path d="M4 5.5h16v10H9l-5 4v-14Z" />, "IconChat");
export const IconMail = make(
  <>
    <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
    <path d="m3.5 6.5 8.5 7 8.5-7" />
  </>,
  "IconMail",
);
export const IconPhone = make(
  <path d="M6.5 3.5h3l1.5 4-2 1.3a10 10 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 4.5 5.6a2 2 0 0 1 2-2.1Z" />,
  "IconPhone",
);
export const IconPin = make(
  <>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
    <circle cx="12" cy="10" r="2.3" />
  </>,
  "IconPin",
);
export const IconStar = make(
  <path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8L12 3.8Z" />,
  "IconStar",
);
export const IconStarFilled = make(
  <path fill="currentColor" d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8L12 3.8Z" />,
  "IconStarFilled",
);
export const IconCompare = make(
  <>
    <rect x="3.5" y="4.5" width="7" height="15" rx="1" />
    <rect x="13.5" y="4.5" width="7" height="15" rx="1" />
    <path d="M6 9h2M16 9h2M6 12.5h2M16 12.5h2" />
  </>,
  "IconCompare",
);
export const IconSliders = make(
  <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5" />,
  "IconSliders",
);
export const IconInfo = make(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5M12 7.8v.2" />
  </>,
  "IconInfo",
);
export const IconAlert = make(
  <>
    <path d="M12 3.5 21 19.5H3L12 3.5Z" />
    <path d="M12 10v4.5M12 17v.2" />
  </>,
  "IconAlert",
);
export const IconTrash = make(<path d="M4.5 7h15M10 7V4.5h4V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5" />, "IconTrash");
export const IconCopy = make(
  <>
    <rect x="8.5" y="8.5" width="11" height="11" rx="1.5" />
    <path d="M15.5 8.5v-3a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3" />
  </>,
  "IconCopy",
);
export const IconMenu = make(<path d="M4 7.5h16M4 12h16M4 16.5h10" />, "IconMenu");
export const IconZoom = make(
  <>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="m15 15 5 5M10.5 8v5M8 10.5h5" />
  </>,
  "IconZoom",
);
export const IconCube = make(
  <>
    <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z" />
    <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
    <path d="M7.5 5.3 16 9.8" strokeDasharray="1.5 2" />
  </>,
  "IconCube",
);
export const IconClock = make(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </>,
  "IconClock",
);
export const IconGift = make(
  <>
    <rect x="3.5" y="9" width="17" height="11" rx="1" />
    <path d="M2.5 9h19v-2.5h-19V9ZM12 6.5V20M12 6.5C10 3 6.5 3.5 7.5 6.5M12 6.5c2-3.5 5.5-3 4.5 0" />
  </>,
  "IconGift",
);
export const IconDownload = make(<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M4.5 19.5h15" />, "IconDownload");
export const IconPrint = make(
  <>
    <path d="M7 8.5V3.5h10v5" />
    <rect x="3.5" y="8.5" width="17" height="8" rx="1.5" />
    <path d="M7 14h10v6.5H7z" />
  </>,
  "IconPrint",
);
export const IconUndo = make(<path d="M8.5 13.5 4 9l4.5-4.5M4 9h10a6 6 0 0 1 0 12h-3" />, "IconUndo");
export const IconExternal = make(<path d="M13.5 4.5h6v6M19.5 4.5 11 13M17 14v5.5H4.5V7H10" />, "IconExternal");
export const IconWave = make(<path d="M2.5 12h2l2-6 3 12 3-15 3 15 2.5-9 1.5 3h2" />, "IconWave");
export const IconFilter = IconSliders;
export const IconUpload = make(<path d="M12 15.5v-11M7.5 9 12 4.5 16.5 9M4.5 19.5h15" />, "IconUpload");
export const IconFile = make(
  <>
    <path d="M6 3.5h8l4 4v13H6z" />
    <path d="M14 3.5v4h4" />
  </>,
  "IconFile",
);
export const IconSpark = make(<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />, "IconSpark");
export const IconShield = make(
  <>
    <path d="M12 3.5 19 6v6c0 4.4-3 7.5-7 9-4-1.5-7-4.6-7-9V6l7-2.5Z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </>,
  "IconShield",
);
export const IconGlobe = make(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.5 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.5-3.5-8.5s1-5.9 3.5-8.5Z" />
  </>,
  "IconGlobe",
);
export const IconVolume = make(
  <>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </>,
  "IconVolume",
);
