"use client";

import { Box, ChakraProvider } from "@chakra-ui/react";
import type { PropsWithChildren } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { system } from "@/theme/system";
import { ThemeMode, ThemeModeContext } from "@/theme/theme-mode";

const LIGHT_STARFIELD = `
  radial-gradient(1px 1px at 10% 20%, rgba(80, 90, 130, 0.35) 0, transparent 45%),
  radial-gradient(1px 1px at 70% 40%, rgba(120, 130, 170, 0.25) 0, transparent 45%),
  radial-gradient(1px 1px at 30% 80%, rgba(110, 120, 170, 0.2) 0, transparent 40%),
  radial-gradient(1px 1px at 90% 70%, rgba(150, 160, 200, 0.3) 0, transparent 45%)
`;

const DARK_STARFIELD = `
  radial-gradient(1px 1px at 10% 20%, rgba(255, 255, 255, 0.35) 0, transparent 55%),
  radial-gradient(1px 1px at 70% 40%, rgba(255, 255, 255, 0.25) 0, transparent 55%),
  radial-gradient(1px 1px at 30% 80%, rgba(255, 255, 255, 0.2) 0, transparent 45%),
  radial-gradient(1px 1px at 90% 70%, rgba(255, 255, 255, 0.3) 0, transparent 55%)
`;

const LIGHT_GRADIENT = "linear(150deg, #e6ecff 0%, #f8fbff 45%, #d7ecff 100%)";
const DARK_GRADIENT = "linear(160deg, #05070a 0%, #0b0d10 40%, #111622 100%)";

const LIGHT_GLOW = "0 0 120px rgba(81, 226, 245, 0.08)";
const DARK_GLOW = "0 0 120px rgba(255, 232, 31, 0.12)";

const STORAGE_KEY = "holotable-theme";

const resolveInitialMode = (): ThemeMode => {
  if (typeof window === "undefined") {
    return "dark";
  }
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") {
    return saved;
  }
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
};

export function Providers({ children }: PropsWithChildren) {
  const [mode, setMode] = useState<ThemeMode>(() => resolveInitialMode());

  useEffect(() => {
    setMode(resolveInitialMode());
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = mode;
      document.body.dataset.theme = mode;
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, mode);
    }
  }, [mode]);

  const toggle = useCallback(() => {
    setMode((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const providerValue = useMemo(
    () => ({
      mode,
      setMode,
      toggle,
    }),
    [mode, toggle],
  );

  const starfield = mode === "light" ? LIGHT_STARFIELD : DARK_STARFIELD;
  const gradient = mode === "light" ? LIGHT_GRADIENT : DARK_GRADIENT;
  const insetGlow = mode === "light" ? LIGHT_GLOW : DARK_GLOW;
  const starOpacity = mode === "light" ? 0.4 : 0.6;
  const gradientOpacity = mode === "light" ? 0.92 : 0.85;

  return (
    <ThemeModeContext.Provider value={providerValue}>
      <ChakraProvider value={system}>
        <Box
          minH="100vh"
          bg={mode === "light" ? "#f5f7ff" : "#03050b"}
          color={mode === "light" ? "#1b2331" : "#f8fbff"}
          position="relative"
          transition="background 0.4s ease, color 0.4s ease"
          _before={{
            content: '""',
            position: "fixed",
            inset: 0,
            pointerEvents: "none",
            opacity: starOpacity,
            bgImage: starfield,
            zIndex: 0,
          }}
          _after={{
            content: '""',
            position: "fixed",
            inset: 0,
            pointerEvents: "none",
            bgGradient: gradient,
            boxShadow: insetGlow,
            opacity: gradientOpacity,
            zIndex: -1,
          }}
        >
          <Box position="relative" zIndex={1} px={{ base: 4, md: 8 }} py={{ base: 12, md: 16 }}>
            {children}
          </Box>
        </Box>
      </ChakraProvider>
    </ThemeModeContext.Provider>
  );
}
