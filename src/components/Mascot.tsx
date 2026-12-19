export type Mood = "happy" | "calm" | "sleepy" | "cheer";

const INK = "#2b2a33";
const LINE = "#3e6b4f";

/** Kuncup: maskot original (nama sementara). Tunas kecil yang tumbuh bersama pengguna. */
export function Mascot({
  mood = "happy",
  size = 160,
  className = "",
  label,
  still = false,
}: {
  mood?: Mood;
  size?: number;
  className?: string;
  /** Beri label bila maskot membawa makna; kosongkan bila dekoratif. */
  label?: string;
  still?: boolean;
}) {
  const sleepy = mood === "sleepy";
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`${still ? "" : "bob"} ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <ellipse cx="100" cy="188" rx="50" ry="7" fill={INK} opacity="0.08" />
      {/* kaki */}
      <ellipse cx="78" cy="178" rx="15" ry="9" fill="#a9d0ae" stroke={LINE} strokeWidth="3.5" />
      <ellipse cx="122" cy="178" rx="15" ry="9" fill="#a9d0ae" stroke={LINE} strokeWidth="3.5" />
      {/* lengan */}
      {mood === "cheer" ? (
        <>
          <ellipse cx="38" cy="96" rx="11" ry="17" transform="rotate(28 38 96)" fill="#a9d0ae" stroke={LINE} strokeWidth="3.5" />
          <ellipse cx="162" cy="96" rx="11" ry="17" transform="rotate(-28 162 96)" fill="#a9d0ae" stroke={LINE} strokeWidth="3.5" />
        </>
      ) : (
        <>
          <ellipse cx="34" cy="132" rx="11" ry="17" transform="rotate(14 34 132)" fill="#a9d0ae" stroke={LINE} strokeWidth="3.5" />
          <ellipse cx="166" cy="132" rx="11" ry="17" transform="rotate(-14 166 132)" fill="#a9d0ae" stroke={LINE} strokeWidth="3.5" />
        </>
      )}
      {/* badan */}
      <path
        d="M100 52C150 52 172 92 168 128C164 160 138 182 100 182C62 182 36 160 32 128C28 92 50 52 100 52Z"
        fill="#dcebdc"
        stroke={LINE}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <ellipse cx="100" cy="150" rx="30" ry="20" fill="#f1f7f0" />
      {/* tunas */}
      <path d="M100 54C100 42 101 34 103 26" stroke={LINE} strokeWidth="4" strokeLinecap="round" fill="none" />
      <g className={still ? "" : "sway"}>
        <path d="M103 28C113 8 140 10 145 19C141 36 117 41 103 28Z" fill="#6fa37c" stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M101 36C91 17 66 17 60 26C64 42 87 46 101 36Z" fill="#a9d0ae" stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      </g>
      {/* pipi */}
      <ellipse cx="66" cy="130" rx="10" ry="6.5" fill="#f0b4ae" opacity="0.75" />
      <ellipse cx="134" cy="130" rx="10" ry="6.5" fill="#f0b4ae" opacity="0.75" />
      {/* mata */}
      {sleepy ? (
        <>
          <path d="M70 116Q80 124 90 116" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M110 116Q120 124 130 116" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <text x="150" y="70" fontSize="22" fontWeight="700" fill={LINE} fontFamily="var(--font-display)">z</text>
          <text x="162" y="52" fontSize="16" fontWeight="700" fill={LINE} fontFamily="var(--font-display)">z</text>
        </>
      ) : (
        <>
          <ellipse cx="80" cy="114" rx="7" ry="9" fill={INK} />
          <ellipse cx="120" cy="114" rx="7" ry="9" fill={INK} />
          <circle cx="82.5" cy="110.5" r="2.6" fill="#fff" />
          <circle cx="122.5" cy="110.5" r="2.6" fill="#fff" />
        </>
      )}
      {/* mulut */}
      {mood === "cheer" ? (
        <path d="M88 130Q100 152 112 130Z" fill="#c0605a" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      ) : mood === "calm" || sleepy ? (
        <path d="M92 132Q100 137 108 132" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M89 129Q100 141 111 129" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
}
