// Color of the avatar (circle w/ the first letter of the user name, top
// right): a preference of the user, saved w/ the user (evol_user.avatar_color,
// "PATCH auth/me").

import type { AuthUser } from "types/api";

// - colors to pick from (white text on them), the first one is the default
export const avatarColors: { id: string; color: string }[] = [
  { id: "coral", color: "#fb7185" },
  { id: "orange", color: "#f97316" },
  { id: "amber", color: "#d97706" },
  { id: "green", color: "#16a34a" },
  { id: "teal", color: "#0d9488" },
  { id: "sky", color: "#0284c7" },
  { id: "blue", color: "#2563eb" },
  { id: "violet", color: "#7c3aed" },
  { id: "pink", color: "#db2777" },
  { id: "slate", color: "#475569" },
];

export const defaultAvatarColor = avatarColors[0].color;

// - color of the avatar of a user (the default one if not set)
export const avatarColorOf = (user?: AuthUser | null): string =>
  user?.avatarColor || defaultAvatarColor;
