import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
  colorMode: {
    initialColorMode: "dark",
    useSystemColorMode: false,
  },
  theme: {
    tokens: {
      colors: {
        pageDark: { value: "#05070a" },
        pageLight: { value: "#f5f7ff" },
        surfaceDark: { value: "rgba(10, 16, 24, 0.78)" },
        surfaceLight: { value: "rgba(255, 255, 255, 0.85)" },
        borderDark: { value: "rgba(81, 226, 245, 0.32)" },
        borderLight: { value: "rgba(82, 94, 120, 0.22)" },
        accent: { value: "#51e2f5" },
        accentSecondaryDark: { value: "#ffe81f" },
        accentSecondaryLight: { value: "#ffc93c" },
        textDark: { value: "#f8fbff" },
        textLight: { value: "#121826" },
        warning: { value: "#f59e0b" },
        error: { value: "#f87171" },
      },
      fonts: {
        heading: { value: "var(--font-heading, 'Pathway Gothic One', sans-serif)" },
        body: { value: "var(--font-body, 'Inter', sans-serif)" },
      },
      radii: {
        holotable: { value: "24px" },
        pill: { value: "999px" },
      },
      shadows: {
        holotable: {
          value:
            "0 0 24px rgba(81, 226, 245, 0.25), 0 0 120px rgba(255, 232, 31, 0.12)",
        },
        saber: {
          value: "0 0 16px rgba(255, 232, 31, 0.55), 0 0 36px rgba(81, 226, 245, 0.45)",
        },
      },
    },
    semanticTokens: {
      colors: {
        page: { value: { _light: "{colors.pageLight}", _dark: "{colors.pageDark}" } },
        surface: {
          value: { _light: "{colors.surfaceLight}", _dark: "{colors.surfaceDark}" },
        },
        surfaceBorder: {
          value: { _light: "{colors.borderLight}", _dark: "{colors.borderDark}" },
        },
        accent: { value: { _light: "{colors.accent}", _dark: "{colors.accent}" } },
        accentSecondary: {
          value: {
            _light: "{colors.accentSecondaryLight}",
            _dark: "{colors.accentSecondaryDark}",
          },
        },
        heading: {
          value: { _light: "{colors.textLight}", _dark: "{colors.accentSecondaryDark}" },
        },
        body: { value: { _light: "{colors.textLight}", _dark: "{colors.textDark}" } },
        alert: { value: { _light: "{colors.error}", _dark: "{colors.error}" } },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
