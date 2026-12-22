const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});

const precise = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 4,
});

const integer = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

export function formatInteger(value: number) {
  if (!Number.isFinite(value)) return "—";
  return integer.format(value);
}

export function formatNumber(value: number, digits = 2) {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1_000_000 || abs < 0.001)) {
    return value.toExponential(2);
  }
  if (abs >= 1000) return integer.format(value);
  if (Number.isInteger(value)) return integer.format(value);
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(value);
}

export function formatCompact(value: number) {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs !== 0 && abs < 0.001) return value.toExponential(2);
  if (abs >= 10000) return compact.format(value);
  return formatNumber(value);
}

export function formatExact(value: number) {
  if (!Number.isFinite(value)) return "—";
  if (Math.abs(value) >= 1_000_000) return precise.format(value);
  return String(value);
}

export function formatYear(value: number, kind: "annual" | "samples" = "annual") {
  if (kind === "samples") {
    return value.toFixed(2);
  }
  return String(Math.round(value));
}

export function formatDateLabel(value: number, kind: "annual" | "samples" = "annual") {
  if (kind === "samples") return value.toFixed(2);
  const year = Math.round(value);
  return year === 2026 ? "2026 (partial)" : String(year);
}

export function formatMultiplier(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "—";
  if (value >= 1000) return `${formatCompact(value)}×`;
  if (value >= 10) return `${value.toFixed(1)}×`;
  if (value >= 1) return `${value.toFixed(2)}×`;
  if (value >= 0.01) return `${value.toFixed(3)}×`;
  return `${value.toExponential(2)}×`;
}

export function formatPercent(value: number | null, digits = 1) {
  if (value === null || !Number.isFinite(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}%`;
}

export function formatPp(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)} pp`;
}

export function formatCagr(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(2)}% / year`;
}

export function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds)) return "—";
  if (seconds < 0.001) return `${(seconds * 1_000_000).toFixed(0)} µs`;
  if (seconds < 1) return `${(seconds * 1000).toFixed(1)} ms`;
  if (seconds < 60) return `${seconds.toFixed(2)} s`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(2)} min`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(2)} h`;
  return `${(seconds / 86400).toFixed(2)} days`;
}

export function formatUnitValue(value: number, unit: string) {
  return `${formatCompact(value)} ${unit}`;
}

export function coverageLabel(start: number, end: number, kind: "annual" | "samples") {
  if (kind === "samples") return `${start}–${end}`;
  return `${start}–${end}`;
}
