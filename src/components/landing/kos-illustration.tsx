interface KosIllustrationProps {
  className?: string;
}

const WINDOWS = [
  { x: 220, y: 180 },
  { x: 327, y: 180 },
  { x: 434, y: 180 },
  { x: 220, y: 265 },
  { x: 327, y: 265 },
  { x: 434, y: 265 },
  { x: 220, y: 350 },
  { x: 458, y: 350 },
];

export function KosIllustration({ className }: KosIllustrationProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 720 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
    >
      <defs>
        <filter
          id="kos-window-glow"
          x="-100%"
          y="-100%"
          width="300%"
          height="300%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      <ellipse cx="365" cy="454" rx="290" ry="25" fill="var(--kt-primary)" opacity=".1" />

      <g className="kos-tree">
        <path d="M105 424V300" stroke="var(--kt-primary-dark)" strokeWidth="13" strokeLinecap="round" />
        <circle cx="105" cy="268" r="52" fill="var(--kt-primary-light)" />
        <circle cx="75" cy="294" r="34" fill="var(--kt-success)" opacity=".78" />
        <circle cx="133" cy="299" r="36" fill="var(--kt-primary)" opacity=".78" />
        <circle cx="103" cy="238" r="33" fill="var(--kt-success)" />
      </g>

      <path
        d="M165 151 365 86l202 65"
        fill="var(--kt-accent-light)"
        stroke="var(--kt-primary-dark)"
        strokeWidth="10"
        strokeLinejoin="round"
      />
      <path d="M184 151h362v282a15 15 0 0 1-15 15H199a15 15 0 0 1-15-15V151Z" fill="var(--kt-surface)" stroke="var(--kt-primary-dark)" strokeWidth="8" />
      <path d="M184 244h362M184 330h362" stroke="var(--kt-primary-dark)" strokeWidth="5" opacity=".22" />
      <path d="M184 151h362" stroke="var(--kt-accent)" strokeWidth="9" strokeLinecap="round" />

      {WINDOWS.map((window, index) => (
        <g key={`${window.x}-${window.y}`}>
          <rect
            className="kos-window-glow"
            x={window.x - 3}
            y={window.y - 3}
            width="58"
            height="62"
            rx="11"
            fill="#F28C4B"
            filter="url(#kos-window-glow)"
            style={{ animationDelay: `${index * 380}ms` }}
          />
          <rect
            x={window.x}
            y={window.y}
            width="52"
            height="56"
            rx="8"
            fill="var(--kt-primary-dark)"
          />
          <rect
            className="kos-window-light"
            x={window.x + 5}
            y={window.y + 5}
            width="42"
            height="46"
            rx="5"
            fill="#FDE3CF"
            style={{ animationDelay: `${index * 380}ms` }}
          />
          <path
            d={`M${window.x + 26} ${window.y + 6}v44M${window.x + 6} ${window.y + 28}h40`}
            stroke="var(--kt-primary-dark)"
            strokeWidth="3"
            opacity=".7"
          />
        </g>
      ))}

      <path d="M326 359h78v89h-78z" fill="var(--kt-primary)" />
      <path d="M337 370h56v78h-56z" fill="var(--kt-primary-dark)" />
      <circle cx="382" cy="411" r="3" fill="#F28C4B" />
      <path d="M318 359h94" stroke="var(--kt-accent)" strokeWidth="7" strokeLinecap="round" />
      <text
        x="365"
        y="345"
        textAnchor="middle"
        fill="var(--kt-text-secondary)"
        fontSize="11"
        fontWeight="700"
        letterSpacing="2"
      >
        KOS HARMONI
      </text>

      <g transform="translate(82 423)">
        <path d="M0 19h41l-5 25H6L0 19Z" fill="var(--kt-accent)" />
        <path d="M-3 17h47" stroke="var(--kt-primary-dark)" strokeWidth="5" strokeLinecap="round" />
        <path d="M9 10c0-8 7-13 12-13s12 5 12 13" stroke="var(--kt-success)" strokeWidth="5" strokeLinecap="round" />
      </g>

      <g className="kos-motor" transform="translate(520 402)">
        <circle cx="27" cy="42" r="14" fill="var(--kt-primary-dark)" />
        <circle cx="92" cy="42" r="14" fill="var(--kt-primary-dark)" />
        <circle cx="27" cy="42" r="6" fill="var(--kt-primary-light)" />
        <circle cx="92" cy="42" r="6" fill="var(--kt-primary-light)" />
        <path
          d="m27 40 14-26h31l20 28H60L46 28l-8 14H27Zm44-26-8-12h16l10 12"
          fill="var(--kt-accent)"
          stroke="var(--kt-primary-dark)"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M43 10h23" stroke="var(--kt-primary-dark)" strokeWidth="6" strokeLinecap="round" />
        <path d="M88 24h15" stroke="#FDE3CF" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
