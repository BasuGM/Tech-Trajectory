import type { CategoryId } from "@/data/schema";

export function CategoryArt({ category }: { category: CategoryId }) {
  const common = { width: 72, height: 48, viewBox: "0 0 72 48", "aria-hidden": true as const };
  if (category === "computing") {
    return (
      <svg {...common}>
        <rect x="8" y="10" width="36" height="28" rx="4" fill="#fff" stroke="#25221E" strokeWidth="1.4" />
        <path d="M16 30 L24 18 L32 24 L40 14" fill="none" stroke="#E34432" strokeWidth="2" />
      </svg>
    );
  }
  if (category === "storage") {
    return (
      <svg {...common}>
        <ellipse cx="28" cy="14" rx="16" ry="6" fill="#fff" stroke="#25221E" />
        <path d="M12 14 v16 c0 3.3 7.2 6 16 6 s16-2.7 16-6 V14" fill="#fff" stroke="#25221E" />
      </svg>
    );
  }
  if (category === "internet") {
    return (
      <svg {...common}>
        <circle cx="28" cy="24" r="14" fill="none" stroke="#25221E" />
        <path d="M14 24 h28 M28 10 c6 6 6 22 0 28 M28 10 c-6 6 -6 22 0 28" fill="none" stroke="#6B9FA0" />
      </svg>
    );
  }
  if (category === "ai") {
    return (
      <svg {...common}>
        <circle cx="18" cy="24" r="5" fill="#EE6449" />
        <circle cx="36" cy="14" r="5" fill="#6B9FA0" />
        <circle cx="36" cy="34" r="5" fill="#78A271" />
        <path d="M23 22 L31 16 M23 26 L31 32" stroke="#25221E" />
      </svg>
    );
  }
  if (category === "mobile") {
    return (
      <svg {...common}>
        <rect x="20" y="6" width="18" height="36" rx="4" fill="#fff" stroke="#25221E" />
        <circle cx="29" cy="36" r="1.6" fill="#25221E" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="28" cy="24" r="8" fill="#E87600" />
      <path d="M28 8 v6 M28 34 v6 M12 24 h6 M38 24 h6 M16 12 l4 4 M36 32 l4 4 M40 12 l-4 4 M16 36 l4 -4" stroke="#E87600" strokeWidth="2" />
    </svg>
  );
}
