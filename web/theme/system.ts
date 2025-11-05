import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        // Apple-inspired light theme
        pageDark: { value: "#000000" },
        pageLight: { value: "#ffffff" },
        surfaceDark: { value: "rgba(28, 28, 30, 0.85)" },
        surfaceLight: { value: "rgba(255, 255, 255, 0.72)" },
        borderDark: { value: "rgba(255, 255, 255, 0.1)" },
        borderLight: { value: "rgba(0, 0, 0, 0.04)" },
        accent: { value: "#007AFF" },
        accentHover: { value: "#0051D5" },
        accentSecondaryDark: { value: "#5E5CE6" },
        accentSecondaryLight: { value: "#007AFF" },
        textDark: { value: "#ffffff" },
        textLight: { value: "#1d1d1f" },
        textSecondaryDark: { value: "rgba(235, 235, 245, 0.6)" },
        textSecondaryLight: { value: "rgba(60, 60, 67, 0.6)" },
        warning: { value: "#FF9500" },
        error: { value: "#FF3B30" },
        success: { value: "#34C759" },
      },
      fonts: {
        heading: { value: "var(--font-heading, -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif)" },
        body: { value: "var(--font-body, -apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif)" },
      },
      radii: {
        apple: { value: "18px" },
        appleLarge: { value: "24px" },
        pill: { value: "999px" },
      },
      shadows: {
        apple: {
          value: "0 2px 16px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.04)",
        },
        appleLarge: {
          value: "0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08)",
        },
        appleHover: {
          value: "0 12px 48px rgba(0, 0, 0, 0.15), 0 4px 16px rgba(0, 0, 0, 0.1)",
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
        accentHover: { value: { _light: "{colors.accentHover}", _dark: "{colors.accentHover}" } },
        accentSecondary: {
          value: {
            _light: "{colors.accentSecondaryLight}",
            _dark: "{colors.accentSecondaryDark}",
          },
        },
        heading: {
          value: { _light: "{colors.textLight}", _dark: "{colors.textDark}" },
        },
        body: { value: { _light: "{colors.textLight}", _dark: "{colors.textDark}" } },
        bodySecondary: {
          value: { _light: "{colors.textSecondaryLight}", _dark: "{colors.textSecondaryDark}" }
        },
        alert: { value: { _light: "{colors.error}", _dark: "{colors.error}" } },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
