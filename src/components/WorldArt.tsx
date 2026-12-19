import type { WorldId } from "@/lib/quests";

const LINE = "#3e6b4f";

/** Ikon bulat per dunia: konsisten di peta, daftar, dan header. */
export function WorldBadge({ world, size = 56 }: { world: WorldId; size?: number }) {
  const bg: Record<WorldId, string> = {
    brain: "#dcebdc",
    focus: "#f8e8c8",
    dream: "#e4e1f8",
    academy: "#dcebf7",
    compass: "#f9dedb",
  };
  const stroke: Record<WorldId, string> = {
    brain: "#3e6b4f",
    focus: "#8a5a12",
    dream: "#4b467f",
    academy: "#2f6592",
    compass: "#a4443e",
  };
  const s = stroke[world];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill={bg[world]} stroke={s} strokeWidth="2.5" />
      <g fill="none" stroke={s} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {world === "brain" && (
          <>
            <circle cx="32" cy="26" r="11" fill="#a9d0ae" />
            <path d="M32 37v13M32 44l-6-5M32 44l6-5" />
          </>
        )}
        {world === "focus" && (
          <>
            <path d="M16 46V28l5 4 6-8 5 6 5-6 6 8 5-4v18z" fill="#f0c987" />
            <path d="M16 46h32" />
          </>
        )}
        {world === "dream" && (
          <>
            <path d="M40 16a16 16 0 1 0 8 26 13 13 0 0 1-8-26z" fill="#b9b4ec" />
            <path d="M46 20v0M20 20v0" />
          </>
        )}
        {world === "academy" && (
          <>
            <path d="M14 26l18-9 18 9-18 9z" fill="#a9cbe9" />
            <path d="M22 31v10c6 5 14 5 20 0V31M50 26v12" />
          </>
        )}
        {world === "compass" && (
          <>
            <circle cx="32" cy="32" r="16" fill="#f0b4ae" />
            <path d="M32 20l5 12-5 12-5-12z" fill="#fff" />
          </>
        )}
      </g>
    </svg>
  );
}

const TREES: [number, number, number][] = [
  [300, 176, 1.15],
  [160, 178, 1],
  [440, 174, 1.05],
  [80, 182, 0.85],
  [520, 180, 0.9],
  [230, 192, 0.7],
  [370, 192, 0.72],
  [30, 190, 0.6],
  [565, 192, 0.62],
  [120, 196, 0.55],
];

function Tree({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g>
      <rect x={x - 4 * s} y={y - 28 * s} width={8 * s} height={28 * s} rx={3 * s} fill="#9b7b57" stroke="#6b5238" strokeWidth="1.5" />
      <circle cx={x} cy={y - 40 * s} r={24 * s} fill="#6fa37c" stroke={LINE} strokeWidth="2.5" />
      <circle cx={x - 12 * s} cy={y - 32 * s} r={14 * s} fill="#82b58d" stroke={LINE} strokeWidth="2" />
      <circle cx={x + 13 * s} cy={y - 46 * s} r={11 * s} fill="#8fc09a" stroke={LINE} strokeWidth="2" />
    </g>
  );
}

function ForestScene({ growth }: { growth: number }) {
  const count = Math.min(TREES.length, growth);
  const trees = TREES.slice(0, count).sort((a, b) => a[1] - b[1]);
  return (
    <svg viewBox="0 0 600 240" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="600" height="240" fill="#eef6ec" />
      <circle cx="510" cy="52" r="24" fill="#f8e8c8" />
      <ellipse cx="120" cy="54" rx="40" ry="12" fill="#fff" opacity="0.8" />
      <ellipse cx="150" cy="46" rx="26" ry="10" fill="#fff" opacity="0.8" />
      <path d="M0 150Q120 110 240 142T480 130T600 146V240H0Z" fill="#d3e8d0" />
      <path d="M0 176Q150 140 300 170T600 160V240H0Z" fill="#b9d9bb" />
      <path d="M0 206Q200 176 380 200T600 192V240H0Z" fill="#a1cba7" />
      {count === 0 && (
        <g>
          <path d="M300 200v-26" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
          <path d="M300 178c-12-2-18-10-18-18 12 0 18 8 18 18zM300 174c10-2 16-9 16-16-10 0-16 7-16 16z" fill="#6fa37c" stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      )}
      {trees.map(([x, y, s]) => (
        <Tree key={`${x}-${y}`} x={x} y={y} s={s} />
      ))}
      {growth >= 3 && (
        <g>
          <path d="M338 210h18v-4a9 9 0 0 0-18 0z" fill="#e88a82" stroke="#a4443e" strokeWidth="2" />
          <rect x="344" y="210" width="6" height="9" rx="2" fill="#fff3d6" stroke="#a4443e" strokeWidth="1.5" />
        </g>
      )}
      {growth >= 6 && (
        <g fill="#f8e8c8" stroke="#e4a64b" strokeWidth="1">
          <circle cx="210" cy="120" r="3" />
          <circle cx="400" cy="108" r="3" />
          <circle cx="480" cy="140" r="3" />
        </g>
      )}
    </svg>
  );
}

const WARM = "#9a6a1e";

function House({ x, y, s = 1, roof = "#e88a82" }: { x: number; y: number; s?: number; roof?: string }) {
  return (
    <g>
      <rect x={x - 18 * s} y={y - 26 * s} width={36 * s} height={26 * s} fill="#fff3d6" stroke={WARM} strokeWidth="2.2" />
      <path d={`M${x - 22 * s} ${y - 26 * s}L${x} ${y - 46 * s}L${x + 22 * s} ${y - 26 * s}Z`} fill={roof} stroke={WARM} strokeWidth="2.2" strokeLinejoin="round" />
      <rect x={x - 5 * s} y={y - 14 * s} width={10 * s} height={14 * s} rx={2 * s} fill="#e4a64b" stroke={WARM} strokeWidth="1.6" />
    </g>
  );
}

function KingdomScene({ growth }: { growth: number }) {
  return (
    <svg viewBox="0 0 600 240" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="600" height="240" fill="#fdf3de" />
      <circle cx="90" cy="56" r="24" fill="#f8d99c" />
      <ellipse cx="420" cy="50" rx="44" ry="12" fill="#fff" opacity="0.85" />
      <path d="M0 150Q140 108 280 146T600 132V240H0Z" fill="#f4e2b8" />
      <path d="M0 178Q160 146 320 174T600 162V240H0Z" fill="#e8d198" />
      <path d="M0 208Q220 180 400 204T600 196V240H0Z" fill="#d6c27c" />
      {/* kemah awal */}
      <g>
        <path d="M268 206L300 164L332 206Z" fill="#f0c987" stroke={WARM} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M300 164V206M286 206l14-22 14 22" fill="none" stroke={WARM} strokeWidth="2" />
      </g>
      {growth >= 1 && <House x={170} y={196} />}
      {growth >= 2 && <House x={430} y={194} roof="#e4a64b" />}
      {growth >= 3 && (
        <g>
          <rect x="486" y="132" width="34" height="68" fill="#fff3d6" stroke={WARM} strokeWidth="2.4" />
          <path d="M480 132h46v-10h-8v6h-8v-6h-6v6h-8v-6h-8v6h-8z" fill="#fff3d6" stroke={WARM} strokeWidth="2" strokeLinejoin="round" />
          <rect x="497" y="150" width="12" height="16" rx="6" fill="#8c86d6" stroke={WARM} strokeWidth="1.6" />
        </g>
      )}
      {growth >= 4 && (
        <g>
          <path d="M300 164V128" stroke={WARM} strokeWidth="3" strokeLinecap="round" />
          <path d="M300 128h26l-6 8 6 8h-26z" fill="#e88a82" stroke="#a4443e" strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}
      {growth >= 5 && <House x={92} y={202} s={0.85} roof="#8c86d6" />}
      {growth >= 6 && (
        <g>
          <rect x="360" y="170" width="26" height="30" fill="#fff3d6" stroke={WARM} strokeWidth="2.2" />
          <g className="sway">
            <path d="M373 170l-26-18M373 170l26-18M373 170l-18 26M373 170l18-26" stroke={WARM} strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      )}
      {growth >= 8 && (
        <path d="M20 206h60M20 196h60" stroke={WARM} strokeWidth="3" strokeLinecap="round" strokeDasharray="8 6" />
      )}
    </svg>
  );
}

export function WorldScene({ world, growth, className = "" }: { world: "brain" | "focus"; growth: number; className?: string }) {
  return (
    <div className={`overflow-hidden ${className}`}>
      {world === "brain" ? <ForestScene growth={growth} /> : <KingdomScene growth={growth} />}
    </div>
  );
}
