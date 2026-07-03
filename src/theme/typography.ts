import { TextStyle } from "react-native";

export const fontSizes = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  "2xl": 20,
  "3xl": 24,
  "4xl": 28,
  "5xl": 34,
} as const;

export const fontWeights = {
  regular: "400" as TextStyle["fontWeight"],
  medium: "500" as TextStyle["fontWeight"],
  semibold: "600" as TextStyle["fontWeight"],
  bold: "700" as TextStyle["fontWeight"],
  heavy: "800" as TextStyle["fontWeight"],
};

export const typography = {
  h1: {
    fontSize: fontSizes["5xl"],
    fontWeight: fontWeights.heavy,
    lineHeight: 42,
    letterSpacing: -0.5,
  } as TextStyle,
  h2: {
    fontSize: fontSizes["4xl"],
    fontWeight: fontWeights.bold,
    lineHeight: 36,
    letterSpacing: -0.3,
  } as TextStyle,
  h3: {
    fontSize: fontSizes["3xl"],
    fontWeight: fontWeights.bold,
    lineHeight: 32,
    letterSpacing: -0.2,
  } as TextStyle,
  h4: {
    fontSize: fontSizes["2xl"],
    fontWeight: fontWeights.semibold,
    lineHeight: 28,
    letterSpacing: -0.1,
  } as TextStyle,
  body: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.regular,
    lineHeight: 24,
  } as TextStyle,
  bodySmall: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.regular,
    lineHeight: 20,
  } as TextStyle,
  caption: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    lineHeight: 16,
    letterSpacing: 0.2,
  } as TextStyle,
  label: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
    lineHeight: 20,
    letterSpacing: 0.1,
  } as TextStyle,
  button: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semibold,
    lineHeight: 24,
    letterSpacing: 0.3,
  } as TextStyle,
};
