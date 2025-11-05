"use client";

import { Button, Text } from "@chakra-ui/react";

import { useThemeMode } from "@/theme/theme-mode";

export function ColorModeToggle() {
  const { mode, toggle } = useThemeMode();
  const label = mode === "light" ? "Dark" : "Light";
  const bg = mode === "light"
    ? "rgba(242, 242, 247, 0.8)"
    : "rgba(44, 44, 46, 0.8)";
  const textColor = mode === "light" ? "#1d1d1f" : "#ffffff";

  return (
    <Button
      size="sm"
      variant="ghost"
      borderRadius="pill"
      bg={bg}
      color={textColor}
      fontSize="sm"
      fontWeight="600"
      px={4}
      onClick={toggle}
      _hover={{
        bg: "accent",
        color: "white",
        transform: "translateY(-1px)"
      }}
      _active={{
        transform: "translateY(0) scale(0.97)"
      }}
      transition="all 0.2s ease"
    >
      <Text>{label}</Text>
    </Button>
  );
}
