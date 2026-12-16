import { useId } from "react";

export function DotField() {
  const id = useId();
  return (
    <svg className="dot-field" width="100%" height="100%">
      <defs>
        <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="9" cy="9" r=".82" fill="currentColor" opacity=".28" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={"url(#" + id + ")"} />
    </svg>
  );
}

/** An exploded isometric view of the files in a context pack. */
export function Stack({ labeled = false }: { labeled?: boolean }) {
  const face =
    "M-148 -9 -16 -82 Q0 -91 16 -82 L148 -9 Q164 0 148 9 L16 82 Q0 91 -16 82 L-148 9 Q-164 0 -148 -9Z";
  const edge =
    "M-156 0V10 Q-156 15 -148 19 L-16 92Q0 101 16 92L148 19Q156 15 156 10V0L0 80Z";
  return (
    <div
      className={labeled ? "blueprint annotated" : "blueprint"}
      aria-hidden="true"
    >
      <DotField />
      <svg
        viewBox="0 0 560 390"
        className="stack"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      >
        <g transform="translate(280 190)">
          <g opacity=".18" strokeWidth=".85">
            <path d="M-450 -250 450 250M-450 250 450 -250M-450 -154 450 346M-450 346 450 -154M-450 -346 450 154M-450 154 450 -346" />
          </g>
          <g strokeDasharray="3 5" opacity=".58">
            <path d="M-156 -129V146M156 -129V146M0 -220V220M-79 -186V151M79 -186V151" />
          </g>
          <g opacity=".85">
            {[
              [-156, -87],
              [156, 87],
              [-235, 43],
              [235, -43],
              [0, -175],
              [0, 175],
            ].map(([x, y]) => (
              <path
                key={x + "-" + y}
                d="M-5 0H5M0-5V5"
                transform={"translate(" + x + " " + y + ")"}
              />
            ))}
          </g>
          {[78, 26, -26, -78].map((y, i) => (
            <g key={y} transform={"translate(0 " + y + ")"}>
              <g className={"slab slab-" + i}>
                <path d={edge} fill="var(--color-pop)" />
                <path
                  d={edge}
                  fill="currentColor"
                  fillOpacity={i === 3 ? 0.78 : 0.16}
                />
                <path
                  d="M0 86V96L148 19Q156 14 156 10V0L146 7Z"
                  fill="var(--color-pop)"
                  stroke="none"
                  opacity=".34"
                />
                <path d={face} fill="var(--color-pop)" />
                <path
                  d={face}
                  fill="currentColor"
                  fillOpacity={[0.055, 0.15, 0.32, 1][i]}
                />
                {i < 3 && (
                  <g>
                    <path
                      d={face}
                      transform="scale(.92)"
                      opacity=".4"
                      strokeDasharray="3 4"
                    />
                    <path d="M-142 6 0 84 142 6M0 84V-84" opacity=".26" />
                    <path
                      d="m-131 25 22 12m4 2 5 3"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="124"
                      cy="28"
                      r="1.8"
                      fill="currentColor"
                      stroke="none"
                    />
                  </g>
                )}
                {i === 3 && (
                  <g
                    transform="scale(1.43 .91)"
                    stroke="var(--color-pop)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m-19 -17 -19 17 19 17m38-34 19 17-19 17M7-31-7 31" />
                  </g>
                )}
              </g>
            </g>
          ))}
          <g strokeDasharray="3 4" opacity=".8">
            <path d="M-156-67v145M156-67v145M0 19v146" />
          </g>
        </g>
        {labeled && (
          <g className="stack-labels">
            {[
              {
                x: 24,
                y: 62,
                name: "AGENTS.md",
                line: "M135 78h21l38 34",
                end: [194, 112],
              },
              {
                x: 435,
                y: 119,
                name: "PRD.md",
                line: "M435 135h-14l-27 30",
                end: [394, 165],
              },
              {
                x: 41,
                y: 279,
                name: "DESIGN.md",
                line: "M152 295h15l29-36",
                end: [196, 259],
              },
              {
                x: 419,
                y: 295,
                name: "TASKS.md",
                line: "M419 311h-16l-34-36",
                end: [369, 275],
              },
            ].map(({ x, y, name, line, end }, i) => (
              <g
                key={name}
                className="stack-callout"
                style={{ animationDelay: 0.26 + i * 0.065 + "s" }}
              >
                <path d={line} opacity=".88" />
                <circle cx={end[0]} cy={end[1]} r="3.2" fill="currentColor" />
                <g transform={"translate(" + x + " " + y + ")"}>
                  <rect
                    width={name === "PRD.md" ? 94 : 111}
                    height={32}
                    rx={8}
                    fill="var(--color-pop)"
                  />
                  <path
                    d="M12 9h8l4 4v10H12zM20 9v5h4M15 17h6m-6 3h4"
                    strokeLinecap="round"
                  />
                  <text
                    x="31"
                    y="20.5"
                    stroke="none"
                    fill="currentColor"
                    fontSize="13"
                    fontFamily="var(--font-mono)"
                    fontWeight="500"
                  >
                    {name}
                  </text>
                </g>
              </g>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
