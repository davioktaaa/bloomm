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

const NIGHT = "#4b467f";

function Star({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y - 6}L${x + 2} ${y - 2}L${x + 6} ${y}L${x + 2} ${y + 2}L${x} ${y + 6}L${x - 2} ${y + 2}L${x - 6} ${y}L${x - 2} ${y - 2}Z`} fill="#f8e8c8" stroke="#e4a64b" strokeWidth="1" />;
}

const STARS: [number, number][] = [[80, 40], [180, 70], [260, 36], [340, 80], [430, 44], [520, 76], [120, 96], [470, 110]];

function DreamScene({ growth }: { growth: number }) {
  const stars = Math.min(STARS.length, growth);
  return (
    <svg viewBox="0 0 600 240" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="600" height="240" fill="#e4e1f8" />
      <circle cx="500" cy="56" r="26" fill="#fdf3de" stroke={NIGHT} strokeWidth="2.5" />
      <circle cx="510" cy="50" r="22" fill="#e4e1f8" />
      {STARS.slice(0, stars).map(([x, y]) => (
        <Star key={`${x}-${y}`} x={x} y={y} />
      ))}
      <path d="M0 160Q150 120 300 154T600 142V240H0Z" fill="#cfcaf0" />
      <path d="M0 192Q200 160 380 188T600 178V240H0Z" fill="#b8b2e6" />
      <g>
        <rect x="262" y="150" width="76" height="52" fill="#fdf3de" stroke={NIGHT} strokeWidth="2.4" />
        <path d="M254 150L300 114L346 150Z" fill="#8c86d6" stroke={NIGHT} strokeWidth="2.4" strokeLinejoin="round" />
        <rect x="284" y="164" width="18" height="18" rx="2" fill={growth >= 1 ? "#f8d99c" : "#d6d2ee"} stroke={NIGHT} strokeWidth="1.8" />
        <rect x="312" y="172" width="14" height="30" rx="2" fill="#8c86d6" stroke={NIGHT} strokeWidth="1.8" />
      </g>
      {growth >= 3 && (
        <g className="sway">
          <ellipse cx="150" cy="170" rx="38" ry="10" fill="#fff" opacity="0.8" />
          <ellipse cx="176" cy="164" rx="22" ry="8" fill="#fff" opacity="0.8" />
        </g>
      )}
    </svg>
  );
}

const SKY = "#2f6592";

function AcademyScene({ growth }: { growth: number }) {
  return (
    <svg viewBox="0 0 600 240" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="600" height="240" fill="#eaf4fb" />
      <ellipse cx="110" cy="52" rx="42" ry="12" fill="#fff" opacity="0.9" />
      <path d="M0 176Q200 148 400 172T600 164V240H0Z" fill="#cfe5f4" />
      <path d="M0 208Q220 184 420 204T600 198V240H0Z" fill="#b6d6ec" />
      <g>
        <rect x="236" y="134" width="128" height="68" fill="#fff" stroke={SKY} strokeWidth="2.4" />
        <path d="M226 134L300 98L374 134Z" fill="#dcebf7" stroke={SKY} strokeWidth="2.4" strokeLinejoin="round" />
        <g fill="#cfe5f4" stroke={SKY} strokeWidth="1.8">
          <rect x="252" y="146" width="12" height="56" />
          <rect x="278" y="146" width="12" height="56" />
          <rect x="310" y="146" width="12" height="56" />
          <rect x="336" y="146" width="12" height="56" />
        </g>
      </g>
      {growth >= 1 && (
        <g>
          <rect x="150" y="156" width="68" height="46" fill="#fff" stroke={SKY} strokeWidth="2.2" />
          <rect x="164" y="170" width="14" height="14" fill="#f8d99c" stroke={SKY} strokeWidth="1.6" />
          <rect x="190" y="170" width="14" height="14" fill="#f8d99c" stroke={SKY} strokeWidth="1.6" />
        </g>
      )}
      {growth >= 2 && (
        <g>
          <rect x="382" y="156" width="68" height="46" fill="#fff" stroke={SKY} strokeWidth="2.2" />
          <rect x="396" y="170" width="14" height="14" fill="#f8d99c" stroke={SKY} strokeWidth="1.6" />
          <rect x="422" y="170" width="14" height="14" fill="#f8d99c" stroke={SKY} strokeWidth="1.6" />
        </g>
      )}
      {growth >= 4 && (
        <g>
          <rect x="486" y="104" width="30" height="98" fill="#fff" stroke={SKY} strokeWidth="2.4" />
          <path d="M480 104L501 78L522 104Z" fill="#e88a82" stroke="#a4443e" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="501" cy="130" r="8" fill="#f8d99c" stroke={SKY} strokeWidth="1.8" />
        </g>
      )}
      {growth >= 6 && (
        <g stroke={SKY} strokeWidth="1.8">
          <rect x="60" y="184" width="34" height="8" fill="#e88a82" />
          <rect x="64" y="176" width="30" height="8" fill="#e4a64b" />
          <rect x="62" y="168" width="32" height="8" fill="#8fc09a" />
        </g>
      )}
    </svg>
  );
}

const ROSE = "#a4443e";

function CompassScene({ growth }: { growth: number }) {
  return (
    <svg viewBox="0 0 600 240" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="600" height="240" fill="#fdf0ee" />
      <circle cx="90" cy="54" r="24" fill="#f8d99c" />
      <path d="M0 176Q100 166 200 176T400 176T600 176V240H0Z" fill="#cfe5f4" />
      <path d="M0 208Q100 198 200 208T400 208T600 208V240H0Z" fill="#b6d6ec" />
      <path d="M150 190Q300 100 450 190Z" fill="#f4e2b8" stroke="#9a6a1e" strokeWidth="2.4" strokeLinejoin="round" />
      <g>
        <path d="M300 144v-26" stroke={ROSE} strokeWidth="4" strokeLinecap="round" />
        <path d="M300 122c-12-2-18-10-18-18 12 0 18 8 18 18zM300 118c10-2 16-9 16-16-10 0-16 7-16 16z" fill="#6fa37c" stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
      </g>
      {growth >= 2 && (
        <g>
          <rect x="376" y="124" width="16" height="48" fill="#fff" stroke={ROSE} strokeWidth="2.2" />
          <path d="M372 124h24l-12-16z" fill="#e88a82" stroke={ROSE} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="384" cy="138" r="4" fill="#f8d99c" stroke={ROSE} strokeWidth="1.4" />
        </g>
      )}
      {growth >= 4 && (
        <g className="bob">
          <path d="M70 196h56l-8 14H78z" fill="#e4a64b" stroke="#9a6a1e" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M98 196v-36l22 30z" fill="#fff" stroke={ROSE} strokeWidth="2" strokeLinejoin="round" />
        </g>
      )}
      {growth >= 6 && (
        <g>
          <circle cx="500" cy="64" r="16" fill="#fff" stroke={ROSE} strokeWidth="2.2" />
          <path d="M500 52l4 12-4 12-4-12z" fill="#e88a82" stroke={ROSE} strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

export function WorldScene({ world, growth, className = "" }: { world: WorldId; growth: number; className?: string }) {
  const Scene = { brain: ForestScene, focus: KingdomScene, dream: DreamScene, academy: AcademyScene, compass: CompassScene }[world];
  return (
    <div className={`overflow-hidden ${className}`}>
      <Scene growth={growth} />
    </div>
  );
}
