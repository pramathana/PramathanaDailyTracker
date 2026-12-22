/** Warna area dicerahkan di tema gelap supaya terbaca di atas laut malam. */
export const areaColor = (color: string | null) => (color ? `color-mix(in oklab, ${color}, white var(--mark-lift))` : "var(--fg-muted)");
