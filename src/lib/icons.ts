/**
 * ─── ICON SIZE SCALE ────────────────────────
 *
 *  Consistent icon sizing across the project.
 *  Used as Lucide `size` prop values.
 *
 *  xs  (12) → inline with small text: stars, chevrons, badges
 *  sm  (14) → inline with body text: review stars, nav arrows
 *  md  (16) → standard UI: buttons, inputs, amenities, header
 *  lg  (20) → emphasized: stat icons, zoom controls, map markers
 *  xl  (24) → featured: empty states, location pin
 *  2xl (32) → decorative: gallery placeholders, success states
 */
export const ICON = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
} as const;

export type IconSize = keyof typeof ICON;
