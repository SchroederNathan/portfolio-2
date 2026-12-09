import type { AppGlyphId } from "@/data/app-icon-tokens";
import { cn } from "@/lib/utils";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export default function AppIconGlyph({
  glyph,
  className,
}: {
  glyph: AppGlyphId;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("text-white", className)}
      aria-hidden
    >
      {glyph === "expo-services" && (
        <>
          <polygon
            points="12,3 20,19 4,19"
            fill="currentColor"
            stroke="none"
            opacity={0.95}
          />
          <path {...stroke} d="M8.5 14.5h7" opacity={0.35} />
        </>
      )}
      {glyph === "react-native-motion" && (
        <>
          <path {...stroke} d="M4 12c4-6 12-6 16 0s-4 6-8 6-8 0-8-6z" />
          <circle cx="12" cy="12" r="2.25" fill="currentColor" stroke="none" />
          <path {...stroke} d="M12 4v3M12 17v3M4.5 8l2.6 1.5M17 14.5l2.5 1.5" />
        </>
      )}
      {glyph === "clarity" && (
        <>
          <path {...stroke} d="M8 9h8a2 2 0 012 2v1a5 5 0 01-5 5H8V9z" />
          <path {...stroke} d="M8 12H6a2 2 0 010-4h2" />
        </>
      )}
      {glyph === "expo-ui-examples" && (
        <>
          <rect {...stroke} x="5" y="7" width="14" height="10" rx="2" />
          <path {...stroke} d="M9 7V5.5A1.5 1.5 0 0110.5 4h3A1.5 1.5 0 0115 5.5V7" />
          <path {...stroke} d="M8 12h8M8 15h5" />
        </>
      )}
      {glyph === "amber" && (
        <path
          {...stroke}
          d="M12 4l1.8 5.5H19l-4.6 3.3 1.8 5.5L12 15.4 7.8 18.3l1.8-5.5L5 9.5h5.2L12 4z"
        />
      )}
      {glyph === "focusgrid" && (
        <>
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={5 + col * 5.5}
                y={5 + row * 5.5}
                width={4}
                height={4}
                rx={1}
                fill={row === 0 && col === 2 ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={1.5}
                opacity={row === 1 && col === 1 ? 1 : 0.85}
              />
            )),
          )}
        </>
      )}
      {glyph === "themegen" && (
        <>
          <circle cx="8" cy="10" r="2.5" fill="#f472b6" stroke="none" />
          <circle cx="14" cy="8" r="2.5" fill="#38bdf8" stroke="none" />
          <circle cx="16" cy="14" r="2.5" fill="#a855f7" stroke="none" />
          <circle cx="9" cy="16" r="2.5" fill="#fbbf24" stroke="none" />
        </>
      )}
      {glyph === "showcase" && (
        <>
          <path {...stroke} d="M12 3l1.6 4.9H18l-4 2.9 1.5 4.9L12 13.8 8.5 15.7l1.5-4.9-4-2.9h4.4L12 3z" />
          <path {...stroke} d="M5 19h14" opacity={0.5} />
        </>
      )}
      {glyph === "playground" && (
        <>
          <circle {...stroke} cx="12" cy="12" r="2" />
          <ellipse {...stroke} cx="12" cy="12" rx="9" ry="3.5" />
          <ellipse {...stroke} cx="12" cy="12" rx="9" ry="3.5" transform="rotate(60 12 12)" />
          <ellipse {...stroke} cx="12" cy="12" rx="9" ry="3.5" transform="rotate(120 12 12)" />
        </>
      )}
      {glyph === "about" && (
        <>
          <circle {...stroke} cx="12" cy="8" r="3.25" />
          <path {...stroke} d="M6 19c0-3.3 2.7-6 6-6s6 2.7 6 6" />
        </>
      )}
      {glyph === "experience" && (
        <>
          <rect {...stroke} x="4" y="8" width="16" height="11" rx="2" />
          <path {...stroke} d="M9 8V6.5A1.5 1.5 0 0110.5 5h3A1.5 1.5 0 0115 6.5V8" />
          <path {...stroke} d="M4 12h16" />
        </>
      )}
      {glyph === "watch" && (
        <>
          <rect {...stroke} x="4" y="7" width="16" height="10" rx="2" />
          <path {...stroke} d="M9 7V5h6v2" />
          <path fill="currentColor" stroke="none" d="M10 10.5l4 2.25-4 2.25v-4.5z" />
        </>
      )}
      {glyph === "build-north" && (
        <>
          <path
            {...stroke}
            d="M12 4l7 12H5L12 4z"
            fill="currentColor"
            fillOpacity={0.15}
          />
          <path {...stroke} d="M12 7v9M9.5 12.5h5" />
        </>
      )}
      {glyph === "writing" && (
        <>
          <path {...stroke} d="M7 5h10a2 2 0 012 2v12H7V5z" />
          <path {...stroke} d="M9 10h6M9 13h6M9 16h4" />
        </>
      )}
      {glyph === "socials" && (
        <>
          <path {...stroke} d="M6 9.5a2.5 2.5 0 014.8-1.2A3 3 0 0114.2 11" />
          <path {...stroke} d="M6 14.5a2.5 2.5 0 014.8-1.2A3 3 0 0114.2 16" />
          <path {...stroke} d="M7 9.5v5M13.5 11v5" />
        </>
      )}
      {glyph === "medley" && (
        <>
          <path {...stroke} d="M8 18V6l4 3.5V17" />
          <path {...stroke} d="M16 18V6l-4 3.5V17" />
        </>
      )}
      {glyph === "settings" && (
        <>
          <circle {...stroke} cx="12" cy="12" r="3" />
          <path
            {...stroke}
            d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4l1.4-1.4M17 7l1.4-1.4"
          />
        </>
      )}
      {glyph === "safari" && (
        <>
          <circle {...stroke} cx="12" cy="12" r="8" />
          <path {...stroke} d="M12 4v16M4 12h16" opacity={0.4} />
          <path fill="currentColor" stroke="none" d="M14.5 9.5L10 14l4.5-.5L14 9l.5 4.5z" />
        </>
      )}
      {glyph === "music" && (
        <>
          <path {...stroke} d="M10 8v9.5a2 2 0 11-2-2" />
          <path {...stroke} d="M14 6v9.5a2 2 0 11-2-2" />
          <path {...stroke} d="M10 8l6-2v7" />
        </>
      )}
    </svg>
  );
}