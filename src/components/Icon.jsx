const ICONS = {
  star: <path d="M12 2.6l2.8 5.8 6.3.9-4.6 4.5 1.1 6.3L12 17.1 6.4 20.1l1.1-6.3L2.9 9.3l6.3-.9z" fill="currentColor" stroke="none" />,
  starLine: <path d="M12 2.8l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.1 6.4 20l1.1-6.2L3 9.4l6.2-.9z" />,
  check: <path d="M20 6.5L9.2 17.3 4 12.1" />,
  pin: (
    <>
      <path d="M12 21.2s7-6.1 7-11.2a7 7 0 1 0-14 0c0 5.1 7 11.2 7 11.2z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.2v5l3.2 2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2.8l7.2 2.9v5.9c0 4.6-3 7.9-7.2 9.6-4.2-1.7-7.2-5-7.2-9.6V5.7z" />
      <path d="M8.8 12.1l2.2 2.2 4.3-4.4" />
    </>
  ),
  pause: (
    <>
      <rect x="6.8" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="13.6" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.2l9.6 17.2H2.4z" />
      <path d="M12 10v4.2" />
      <circle cx="12" cy="17.2" r="0.6" fill="currentColor" />
    </>
  ),
  swap: (
    <>
      <path d="M4 7.5h14M14.5 4L18 7.5 14.5 11" />
      <path d="M20 16.5H6M9.5 13L6 16.5 9.5 20" />
    </>
  ),
  reset: (
    <>
      <path d="M3.5 4.5v5h5" />
      <path d="M4.9 9.7a8 8 0 1 1-.3 4.2" />
    </>
  ),
  chat: <path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-6.3L8 20.3v-3.8H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M2.8 19.6c.4-3.2 2.8-5 6.2-5s5.8 1.8 6.2 5" />
      <path d="M15.8 4.9a3.2 3.2 0 0 1 0 6.2M17.6 14.9c2.1.6 3.4 2.2 3.6 4.7" />
    </>
  ),
  bowl: (
    <>
      <path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z" />
      <path d="M9 8.4c0-1.5 1-1.7 1-3.2M13 8.4c0-1.5 1-1.7 1-3.2" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8.2 3v4M15.8 3v4" />
    </>
  ),
  terminal: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="M7.5 9.2l3 2.8-3 2.8M13 15h4" />
    </>
  ),
  x: <path d="M6 6l12 12M18 6L6 18" />,
  back: <path d="M14.5 5l-7 7 7 7" />,
  chevronRight: <path d="M9.5 5l7 7-7 7" />,
  chevronDown: <path d="M6 9l6 6 6-6" />,
};

export default function Icon({ name, size = 20, strokeWidth = 2, className = '' }) {
  return (
    <svg
      className={'ico ' + className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name] || null}
    </svg>
  );
}
