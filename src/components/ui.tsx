import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

type Variant = "primary" | "secondary" | "quiet";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-bold transition motion-safe:duration-150 disabled:cursor-not-allowed disabled:opacity-50";
const variants: Record<Variant, string> = {
  primary: "bg-moss-700 text-white shadow-soft hover:bg-moss-800 motion-safe:hover:-translate-y-0.5 active:translate-y-0",
  secondary: "border-2 border-moss-700/25 bg-paper text-moss-800 hover:border-moss-700/60 hover:bg-moss-50",
  quiet: "text-moss-800 underline decoration-moss-300 decoration-2 underline-offset-4 hover:decoration-moss-700 px-3",
};

export function Button({
  variant = "primary",
  icon,
  children,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: IconName }) {
  return (
    <button type="button" className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {icon && <Icon name={icon} size={20} />}
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  icon,
  trailing,
  children,
  className = "",
}: {
  href: string;
  variant?: Variant;
  icon?: IconName;
  trailing?: IconName;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${className}`}>
      {icon && <Icon name={icon} size={20} />}
      {children}
      {trailing && <Icon name={trailing} size={20} />}
    </Link>
  );
}

/** Pilihan yang bisa dipilih. Status terpilih ditandai centang, bukan hanya warna. */
export function Chip({
  selected,
  onClick,
  children,
  disabled,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 py-2 text-left text-base font-semibold transition motion-safe:duration-150 disabled:opacity-50 ${
        selected
          ? "border-moss-700 bg-moss-100 text-moss-800"
          : "border-line bg-paper text-ink hover:border-moss-500"
      }`}
    >
      {selected && <Icon name="check" size={18} className="shrink-0" />}
      {children}
    </button>
  );
}

export function ChipGroup({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-base font-bold text-ink">{label}</legend>
      {hint && <p className="mb-2 text-sm text-ink-soft">{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

const fieldCls =
  "w-full rounded-2xl border-2 border-line bg-paper px-4 py-3 text-base text-ink placeholder:text-ink-soft/70 focus:border-moss-700 focus:outline-none focus-visible:outline-none focus:ring-4 focus:ring-moss-300/50";

export function TextArea({
  label,
  hint,
  value,
  onChange,
  rows = 3,
  placeholder,
  maxLength = 600,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-base font-bold">{label}</span>
      {hint && <span className="mb-2 block text-sm text-ink-soft">{hint}</span>}
      <textarea
        className={fieldCls}
        rows={rows}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export function TextInput({
  label,
  hint,
  value,
  onChange,
  placeholder,
  maxLength = 160,
  type = "text",
  inputMode,
  autoComplete,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
  type?: string;
  inputMode?: "text" | "numeric" | "email";
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-base font-bold">{label}</span>
      {hint && <span className="mb-2 block text-sm text-ink-soft">{hint}</span>}
      <input
        className={fieldCls}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="h-3 w-full overflow-hidden rounded-full bg-moss-100"
    >
      <div className="h-full rounded-full bg-moss-500 transition-[width] motion-safe:duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Callout({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "care";
  title?: string;
  children: ReactNode;
}) {
  const cls = tone === "care" ? "border-blush-300 bg-blush-100 text-ink" : "border-sky-300 bg-sky-100 text-ink";
  return (
    <div role={tone === "care" ? "status" : undefined} className={`rounded-2xl border-2 px-5 py-4 ${cls}`}>
      {title && <p className="mb-1 font-bold">{title}</p>}
      <div className="text-[0.97rem] leading-relaxed">{children}</div>
    </div>
  );
}

export function PageTitle({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8">
      {eyebrow && <p className="mb-2 text-sm font-bold uppercase tracking-wider text-moss-700">{eyebrow}</p>}
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      {children && <p className="mt-3 max-w-2xl text-lg text-ink-soft">{children}</p>}
    </header>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  hint,
  disabled = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div>
        <p className="font-bold">{label}</p>
        {hint && <p className="text-sm text-ink-soft">{hint}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="w-12 text-right text-sm font-bold text-ink-soft" aria-hidden="true">
          {checked ? "Aktif" : "Mati"}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={label}
          disabled={disabled}
          onClick={() => onChange(!checked)}
          className={`relative h-8 w-14 rounded-full border-2 transition motion-safe:duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
            checked ? "border-moss-700 bg-moss-700" : "border-ink-soft/50 bg-paper"
          }`}
        >
          <span
            className={`absolute top-0.5 size-6 rounded-full transition-all motion-safe:duration-150 ${
              checked ? "left-[1.7rem] bg-white" : "left-0.5 bg-ink-soft"
            }`}
          />
        </button>
      </div>
    </div>
  );
}
