/** Line-drawn icons (24 x 24, drawn with the text color). */
const PATHS = {
  // Tabs (the "Kitchen" set)
  plan: 'M6 5h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3 10h18M8 3v4M16 3v4M9 15l2 2 4-4',
  recipes: 'M6.5 13.5a3.5 3.5 0 0 1 1.7-6.6 4 4 0 0 1 7.6 0 3.5 3.5 0 0 1 1.7 6.6V18h-11zM6.5 18h11v2.5H6.5zM10 15v3M14 15v3',
  eatout: 'M3.5 9L5 4h14l1.5 5M3.5 9a2.1 2.1 0 0 0 4.25 0 2.1 2.1 0 0 0 4.25 0 2.1 2.1 0 0 0 4.25 0 2.1 2.1 0 0 0 4.25 0M5 11.5V20h14v-8.5M10 20v-5h4v5',
  basket: 'M4 10h16l-1.5 8.6a2 2 0 0 1-2 1.7h-9a2 2 0 0 1-2-1.7zM8 10l3-6M16 10l-3-6M9 13.5v3.5M12 13.5v3.5M15 13.5v3.5',
  // Actions
  swap: 'M4 9h13l-3-3M20 15H7l3 3',
  shuffle: 'M3 7h3.5c4.5 0 6.5 10 11 10H21M18 14l3 3-3 3M3 17h3.5c1.6 0 2.8-1.3 3.8-3M13.7 10c1-1.7 2.2-3 3.8-3H21M18 4l3 3-3 3',
  print: 'M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v6H7z',
  pencil: 'M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3',
  plus: 'M12 5v14M5 12h14',
  share: 'M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  auto: 'M12 4a8 8 0 1 0 0 16zM12 4a8 8 0 0 1 0 16',
  people: 'M9 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5M17 6.5a2.5 2.5 0 1 0 0 5M17 14.5c2.4 0 4 1.4 4.6 4',
  cloud: 'M7 18h10a4 4 0 0 0 .7-7.9A5.5 5.5 0 0 0 7.1 9 4.5 4.5 0 0 0 7 18z',
  alert: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  pin: 'M12 21.5s-6.5-5.8-6.5-11.5a6.5 6.5 0 0 1 13 0c0 5.7-6.5 11.5-6.5 11.5zM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  check: 'M5 12l5 5 9-10',
  directions: 'M12 2.5l9.5 9.5-9.5 9.5L2.5 12zM9 14v-3h5M12.5 8.5L15 11l-2.5 2.5',
  hide: 'M4 4l16 16M10.6 6.2A9.6 9.6 0 0 1 12 6c5 0 8.5 4.5 9.5 6-.5.8-1.6 2.3-3.2 3.6M6.4 7.9C4.6 9.2 3.2 11 2.5 12c1 1.5 4.5 6 9.5 6 1.5 0 2.9-.4 4.1-1M9.9 10a3 3 0 0 0 4.1 4.1',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.5h.01',
  takeout: 'M4 9h16l-1.5 11h-13zM7 9l1-4h8l1 4M10 13h4',
  heart: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z',
  thumbup: 'M7 20V10M7 10l3.8-6.5c1.4 0 2.6 1.1 2.6 2.6V9h5a2 2 0 0 1 2 2.3l-1.1 6.9A2.1 2.1 0 0 1 17.2 20H7M7 20H4V10h3',
  thumbdown: 'M7 4v10M7 14l3.8 6.5c1.4 0 2.6-1.1 2.6-2.6V15h5a2 2 0 0 0 2-2.3l-1.1-6.9A2.1 2.1 0 0 0 17.2 4H7M7 4H4v10h3',
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6L6 18',
  tick: 'M5 12.5l4.5 4.5L19 7.5',
  snow: 'M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5',
  download: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14',
  filter: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  chevron: 'M6 9l6 6 6-6',
  star: 'M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z',
  camera: 'M4 8h3.5L9 5.5h6L16.5 8H20a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 8zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  home: 'M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 20, className, label }: { name: IconName; size?: number; className?: string; label?: string }) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}

/** The app icon: a tomato on a plate, between a fork and a knife (drawing: tools/app-icon/icon.svg). */
export function AppMark({ size = 36 }: { size?: number }) {
  return (
    <svg className="app-mark" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" rx="24" fill="var(--band-deep)" />
      <g transform="translate(3.5 3.5) scale(.93)">
        <path fill="#fff" transform="translate(15 50) scale(.98)" d="M-7-23.5a1.7 1.7 0 0 1 3.4 0V-11h1.9v-12.5a1.7 1.7 0 0 1 3.4 0V-11h1.9v-12.5a1.7 1.7 0 0 1 3.4 0V-9C7-4 4.4-2 2.4-.6L3 22a3 3 0 0 1-6 0L-2.4-.6C-4.4-2-7-4-7-9z"/>
        <path fill="#fff" transform="translate(85 50) scale(.98)" d="M-3.4-23.6c0-1.6 1.6-2 2.8-.9C4-20.5 5.6-12 5.2 1.5c0 .9-.6 1.5-1.5 1.5H2.6L3 22a3 3 0 0 1-6 0z"/>
        <circle cx="50" cy="50" r="24.5" fill="#fff"/>
        <circle cx="50" cy="50" r="17.15" fill="none" stroke="#ffcb47" strokeWidth="1.7"/>
        <circle cx="50" cy="51.5" r="10.5" fill="#d9482a"/>
        <path fill="#1f7a4d" stroke="#1f7a4d" strokeLinejoin="round" d="M50 45.5c-2-3-5-3.5-7.5-2.5 1.5 2.5 4.5 3.5 7.5 2.5zM50 45.5c2-3 5-3.5 7.5-2.5-1.5 2.5-4.5 3.5-7.5 2.5zM50 45.5c-1-2-.8-4 0-6 .8 2 1 4 0 6z"/>
      </g>
    </svg>
  )
}
