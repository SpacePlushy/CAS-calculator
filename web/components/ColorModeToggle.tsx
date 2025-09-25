"use client";

import { Button, HStack, Text } from "@chakra-ui/react";

import { useThemeMode } from "@/theme/theme-mode";

export function ColorModeToggle() {
  const { mode, toggle } = useThemeMode();
  const label = mode === "light" ? "Switch to Dark" : "Switch to Light";
  const bg = mode === "light" ? "rgba(11, 44, 92, 0.08)" : "rgba(10, 16, 24, 0.6)";
  const border = mode === "light" ? "rgba(82, 94, 120, 0.4)" : "rgba(81, 226, 245, 0.25)";
  const textColor = mode === "light" ? "#1b2331" : "#f8fbff";
  const glow = mode === "light" ? "0 0 12px rgba(81, 226, 245, 0.25)" : "0 0 18px rgba(81, 226, 245, 0.45)";

  return (
    <Button
      size="sm"
      variant="ghost"
      borderWidth="1px"
      borderColor={border}
      borderRadius="pill"
      bg={bg}
      color={textColor}
      boxShadow={glow}
      letterSpacing="0.2em"
      textTransform="uppercase"
      fontSize="xs"
      px={4}
      onClick={toggle}
      _hover={{ filter: "brightness(1.1)", borderColor: "accent" }}
    >
      <HStack spacing={2}>
        <Text>{label}</Text>
      </HStack>
    </Button>
  );
}
