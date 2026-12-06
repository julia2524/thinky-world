export const colors = {
  skyLight: "#D9EEFF",
  sky: "#86C8F0",
  skyDeep: "#4C9FD6",
  ocean: "#397EAE",
  natureLight: "#CBE7AD",
  nature: "#83B96C",
  forest: "#4D8750",
  forestDeep: "#35633F",
  creamLight: "#FFF9EB",
  cream: "#FFECCB",
  creamDeep: "#E9C99B",
  woodLight: "#DFA66C",
  wood: "#A9683B",
  woodDeep: "#704329",
  goldLight: "#FFE79C",
  gold: "#FFC84D",
  goldDeep: "#D99A25",
  textPrimary: "#59402F",
  textSecondary: "#876D56",
  textMuted: "#B09B83",
  textInverse: "#FFFFFF",
} as const;

export type GameId =
  | "blockBuilder"
  | "rotateLab"
  | "secretArchitect"
  | "patternMachine"
  | "balanceLab";

export const gameColors: Record<GameId, { main: string; supporting: string }> =
  {
    blockBuilder: { main: "#F2B64B", supporting: "#FFE1A0" },
    rotateLab: { main: "#9279D1", supporting: "#DCCBFA" },
    secretArchitect: { main: "#69A96C", supporting: "#C9E6AE" },
    patternMachine: { main: "#E99B58", supporting: "#FFD2A0" },
    balanceLab: { main: "#4EABD0", supporting: "#BCE7F4" },
  };

export type JellyVariant = "blue" | "green" | "gold" | "purple";

export const jelly: Record<
  JellyVariant | "disabled",
  { light: string; main: string; edge: string; text: string }
> = {
  blue: {
    light: "#7CC3F0",
    main: colors.skyDeep,
    edge: colors.ocean,
    text: "#FFFFFF",
  },
  green: {
    light: "#A5D68C",
    main: colors.nature,
    edge: colors.forest,
    text: "#FFFFFF",
  },
  gold: {
    light: colors.goldLight,
    main: colors.gold,
    edge: colors.goldDeep,
    text: colors.woodDeep,
  },
  purple: {
    light: "#B7A2EA",
    main: "#9279D1",
    edge: "#6B55A8",
    text: "#FFFFFF",
  },
  disabled: {
    light: "#E6DCCB",
    main: "#D3C6B1",
    edge: "#B8A98F",
    text: colors.textMuted,
  },
};
