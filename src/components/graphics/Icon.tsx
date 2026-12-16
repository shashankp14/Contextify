const icons = {
  prev: <path d="m15 6-6 6 6 6" />,
  next: <path d="m9 6 6 6-6 6" />,
  layers: <path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5" />,
  file: <path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5" />,
  code: <path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18" />,
  idea: (
    <path d="M9 18c0-4-4-4-4-9a7 7 0 1114 0c0 5-4 5-4 9H9zm1 4h4m-2-5v-6l-2-2m2 2 2-2" />
  ),
  questions: (
    <path d="M3 3h18v14h-9l-6 5v-5H3zM10 8a2 2 0 1 1 3 1.7l-1 1M12 14v-.3" />
  ),
  review: <path d="M4 3h11M4 9h6M4 15h3m2 6 1-5L20 6l3 3-10 11z" />,
  download: <path d="M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6" />,
  menu: <path d="M2 5h20M2 12h20M2 19h20" />,
  close: <path d="m4 4 16 16M4 20 20 4" />,
  plus: <path d="M2 12h20M12 2v20" />,
  eye: (
    <>
      <path d="M2 12Q12 -4 22 12Q12 28 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  hidden: <path d="m2 2 20 20M5 8l-3 4q6 9 14 7m-7-13q7-3 13 6l-3 4" />,
  check: <path d="m3 12 6 6L21 5" />,
  alert: <path d="m12 2 10 19H2zM12 9v5m0 3v.3" />,
  copy: <path d="M8 8h13v13H8zM3 15V3h12" />,
  star: (
    <path
      d="M12 0v24M0 12h24M3.5 3.5l17 17m0-17-17 17"
      strokeWidth="4"
      strokeLinecap="butt"
    />
  ),
};
export type SymbolName = keyof typeof icons;
export function Icon({
  name,
  size = 22,
  className = "",
}: {
  name: SymbolName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      className={"shrink-0 " + className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {icons[name]}
    </svg>
  );
}
export function Logo() {
  return (
    <span className="brand">
      <svg
        aria-hidden="true"
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="currentColor"
      >
        <path d="M14.7 1.7a3 3 0 0 1 2.6 0l13.1 6.6a.85.85 0 0 1 0 1.5l-13.1 6.6a3 3 0 0 1-2.6 0L1.6 9.8a.85.85 0 0 1 0-1.5z" />
        <path
          d="m1.6 15.3 4.1-2.1 9 4.5a3 3 0 0 0 2.6 0l9-4.5 4.1 2.1a.85.85 0 0 1 0 1.5l-13.1 6.6a3 3 0 0 1-2.6 0L1.6 16.8a.85.85 0 0 1 0-1.5z"
          transform="translate(0 .4)"
        />
        <path
          d="m1.6 22.3 4.1-2.1 9 4.5a3 3 0 0 0 2.6 0l9-4.5 4.1 2.1a.85.85 0 0 1 0 1.5l-13.1 6.6a3 3 0 0 1-2.6 0L1.6 23.8a.85.85 0 0 1 0-1.5z"
          transform="translate(0 .8)"
        />
      </svg>
      Contextify
    </span>
  );
}
