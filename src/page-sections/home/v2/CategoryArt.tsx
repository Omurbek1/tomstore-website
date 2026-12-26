import type { ReactNode } from "react";

/**
 * Предметные картинки категорий. В тёмной теме — неоновые контуры, в светлой —
 * белый корпус с синими деталями: цвета берутся из --art-* в tokens.css.
 * Свои SVG, без запросов за изображениями.
 */
const N = "var(--art-main)";
const O = "var(--art-accent)";
const W = "var(--art-body)";
const G = "var(--art-line)";
const S = "var(--art-screen)";

const ART: Record<string, ReactNode> = {
  laptops: (
    <>
      <rect x="26" y="14" width="88" height="58" rx="6" fill={N} />
      <rect x="31" y="19" width="78" height="48" rx="3" fill={S} />
      <path d="M31 56c16-22 30 6 44-10s22-14 34-12v30a3 3 0 0 1-3 3H34a3 3 0 0 1-3-3z" fill={O} opacity=".85" />
      <path d="M12 74h116l6 10a4 4 0 0 1-4 5H10a4 4 0 0 1-4-5z" fill={W} stroke={G} strokeWidth="2" />
      <rect x="56" y="76" width="28" height="4" rx="2" fill={G} />
    </>
  ),
  computers: (
    <>
      <rect x="42" y="8" width="52" height="82" rx="7" fill={W} stroke={G} strokeWidth="2" />
      <rect x="49" y="16" width="38" height="50" rx="4" fill={N} />
      <circle cx="68" cy="30" r="9" fill="none" stroke={O} strokeWidth="4" />
      <circle cx="68" cy="52" r="9" fill="none" stroke={O} strokeWidth="4" />
      <circle cx="54" cy="78" r="4" fill={O} />
      <rect x="64" y="75" width="22" height="5" rx="2.5" fill={G} />
    </>
  ),
  printers: (
    <>
      <path d="M44 8h52v26H44z" fill={W} stroke={G} strokeWidth="2" />
      <rect x="18" y="32" width="104" height="44" rx="9" fill={W} stroke={G} strokeWidth="2" />
      <path d="M18 48h104v19a9 9 0 0 1-9 9H27a9 9 0 0 1-9-9z" fill={N} />
      <rect x="36" y="60" width="68" height="30" rx="3" fill={W} stroke={G} strokeWidth="2" />
      <path d="M46 71h34M46 79h48" stroke={O} strokeWidth="4" strokeLinecap="round" />
      <circle cx="108" cy="41" r="3.5" fill={O} />
      <rect x="28" y="38" width="20" height="5" rx="2.5" fill={G} />
    </>
  ),
  supplies: (
    <>
      {[
        [22, N],
        [56, O],
        [90, "var(--art-extra)"],
      ].map(([x, c]) => (
        <g key={x as number} transform={`translate(${x} 0)`}>
          <rect x="8" y="10" width="14" height="16" rx="3" fill={c as string} />
          <rect x="0" y="24" width="30" height="64" rx="7" fill={W} stroke={G} strokeWidth="2" />
          <path d="M1 48h28v33a6 6 0 0 1-6 6H7a6 6 0 0 1-6-6z" fill={c as string} />
        </g>
      ))}
    </>
  ),
  monitors: (
    <>
      <rect x="14" y="10" width="112" height="64" rx="7" fill={N} />
      <rect x="19" y="15" width="102" height="54" rx="3" fill={S} />
      <path d="M19 58c22-28 38 4 58-12s26-14 44-10v30a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3z" fill={O} opacity=".85" />
      <path d="M62 74h16l3 12H59z" fill={G} />
      <rect x="46" y="85" width="48" height="6" rx="3" fill={G} />
    </>
  ),
  components: (
    <>
      <rect x="12" y="26" width="112" height="48" rx="7" fill={N} />
      <circle cx="44" cy="50" r="17" fill={W} />
      <circle cx="92" cy="50" r="17" fill={W} />
      {[44, 92].map((x) => (
        <g key={x} stroke={O} strokeWidth="5" strokeLinecap="round">
          <path d={`M${x} 38v24M${x - 12} 50h24M${x - 8} 42l16 16M${x + 8} 42l-16 16`} />
        </g>
      ))}
      <rect x="30" y="74" width="46" height="8" rx="1" fill={O} />
      <rect x="6" y="20" width="8" height="66" rx="2" fill={G} />
    </>
  ),
  accessories: (
    <>
      <path d="M36 58V48a34 34 0 0 1 68 0v10" fill="none" stroke={N} strokeWidth="9" strokeLinecap="round" />
      <rect x="24" y="50" width="24" height="38" rx="11" fill={W} stroke={G} strokeWidth="2" />
      <rect x="92" y="50" width="24" height="38" rx="11" fill={W} stroke={G} strokeWidth="2" />
      <rect x="42" y="53" width="11" height="32" rx="5.5" fill={O} />
      <rect x="87" y="53" width="11" height="32" rx="5.5" fill={O} />
    </>
  ),
  network: (
    <>
      <path d="M34 58V20M106 58V20" stroke={N} strokeWidth="7" strokeLinecap="round" />
      <rect x="16" y="56" width="108" height="30" rx="10" fill={W} stroke={G} strokeWidth="2" />
      <circle cx="34" cy="71" r="4" fill={O} />
      <circle cx="48" cy="71" r="4" fill={N} />
      <circle cx="62" cy="71" r="4" fill={N} />
      <path d="M54 34a23 23 0 0 1 32 0M61 43a13 13 0 0 1 18 0" fill="none" stroke={O} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  projectors: (
    <>
      <path d="M52 42 6 20v56l46-16z" fill={O} opacity=".25" />
      <rect x="40" y="32" width="88" height="44" rx="9" fill={W} stroke={G} strokeWidth="2" />
      <circle cx="62" cy="54" r="16" fill={N} />
      <circle cx="62" cy="54" r="8" fill={O} />
      <path d="M90 46h26M90 54h26M90 62h26" stroke={G} strokeWidth="4" strokeLinecap="round" />
      <path d="M54 76v8M114 76v8" stroke={N} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
};

export default function CategoryArt({ name, className }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 140 96" className={className} aria-hidden focusable="false">
      {ART[name] ?? ART.accessories}
    </svg>
  );
}
