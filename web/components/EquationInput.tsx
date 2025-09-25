"use client";

import { Box, Button, Flex, Input, Stack, Text, Wrap, WrapItem } from "@chakra-ui/react";
import type { FormEvent } from "react";
import { useId } from "react";

import { useThemeMode } from "@/theme/theme-mode";

interface EquationInputProps {
  expression: string;
  onExpressionChange: (value: string) => void;
  onSubmit: () => void;
  onExampleSelect: (example: string) => void;
  isLoading?: boolean;
  errorMessage?: string | null;
  examples: string[];
}

export function EquationInput({
  expression,
  onExpressionChange,
  onSubmit,
  onExampleSelect,
  isLoading = false,
  errorMessage,
  examples,
}: EquationInputProps) {
  const inputId = useId();
  const isInvalid = Boolean(errorMessage);
  const { mode } = useThemeMode();
  const fieldBg = mode === "light" ? "rgba(255, 255, 255, 0.92)" : "rgba(15, 23, 42, 0.7)";
  const fieldBorder = mode === "light" ? "rgba(100, 110, 140, 0.35)" : "surfaceBorder";
  const fieldPlaceholder = mode === "light" ? "rgba(27, 35, 49, 0.55)" : "rgba(226, 232, 240, 0.7)";
  const helperColor = mode === "light" ? "rgba(27, 35, 49, 0.7)" : "rgba(226, 232, 240, 0.7)";
  const exampleBg = mode === "light" ? "rgba(240, 246, 255, 0.9)" : "rgba(15, 23, 42, 0.6)";
  const exampleBorder = mode === "light" ? "rgba(120, 140, 180, 0.25)" : "rgba(81, 226, 245, 0.35)";
  const exampleHover = "accent";
  const errorBg = mode === "light" ? "rgba(248, 113, 113, 0.18)" : "rgba(248, 113, 113, 0.12)";
  const labelColor = mode === "light" ? "#1b2331" : "body";
  const textColor = mode === "light" ? "#1b2331" : "#f8fbff";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <Box as="form" onSubmit={handleSubmit} noValidate>
      <Stack spacing={6} color={textColor}>
        <Stack spacing={2}>
          <Text
            as="label"
            htmlFor={inputId}
            textTransform="uppercase"
            letterSpacing="0.3em"
            fontSize="xs"
            color={labelColor}
            opacity={0.8}
          >
            Enter a transmission
          </Text>
          <Flex direction={{ base: "column", md: "row" }} gap={3} align="stretch">
            <Input
              id={inputId}
              name="expression"
              value={expression}
              onChange={(event) => onExpressionChange(event.target.value)}
              aria-describedby={isInvalid ? `${inputId}-error` : undefined}
              aria-invalid={isInvalid}
              autoComplete="off"
              placeholder="e.g. 2x + 3 = 11"
              bg={fieldBg}
              borderWidth="1px"
              borderColor={fieldBorder}
              borderRadius="xl"
              px={4}
              py={3.5}
              fontSize="md"
              color={textColor}
              _placeholder={{ color: fieldPlaceholder }}
              _focus={{ borderColor: "accent", boxShadow: "0 0 12px rgba(81, 226, 245, 0.45)" }}
              _hover={{ borderColor: "accent" }}
            />
            <Button
              type="submit"
              height="12"
              px={8}
              fontSize="sm"
              fontWeight="extrabold"
              letterSpacing="0.2em"
              textTransform="uppercase"
              borderRadius="pill"
              bg="#ffe81f"
              color="#05070a"
              borderWidth="2px"
              borderColor="#ffe81f"
              boxShadow="0 0 45px rgba(255, 232, 31, 0.85), 0 0 24px rgba(81, 226, 245, 0.4)"
              textShadow="0 0 6px rgba(255, 255, 255, 0.6)"
              sx={{
                backgroundImage:
                  "radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.55), transparent 55%), radial-gradient(circle at 80% 20%, rgba(255, 248, 179, 0.5), transparent 55%)",
              }}
              _hover={{
                transform: "translateY(-2px)",
                bg: "#fff176",
                boxShadow: "0 0 60px rgba(255, 247, 179, 0.95), 0 0 28px rgba(81, 226, 245, 0.5)",
              }}
              _active={{ transform: "translateY(0) scale(0.96)" }}
              _disabled={{ opacity: 0.55, cursor: "not-allowed", boxShadow: "none", filter: "grayscale(0.2)" }}
              isLoading={isLoading}
            >
              {isLoading ? "Calculating" : "Solve"}
            </Button>
          </Flex>
          <Text fontSize="xs" color={helperColor}>
            Supports linear and quadratic expressions in x. Constants and fractions stay exact.
          </Text>
        </Stack>

        {isInvalid ? (
          <Box
            id={`${inputId}-error`}
            role="alert"
            borderWidth="1px"
            borderColor="alert"
            bg={errorBg}
            color="alert"
            px={3}
            py={2}
            borderRadius="md"
            fontSize="sm"
          >
            {errorMessage}
          </Box>
        ) : null}

        <Wrap spacing={2} align="center">
          <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.3em" opacity={0.6}>
            Examples
          </Text>
          {examples.map((example) => (
            <WrapItem key={example}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                borderRadius="pill"
                borderColor={exampleBorder}
                bg={exampleBg}
                color={textColor}
                _hover={{ borderColor: exampleHover, color: exampleHover }}
                onClick={() => onExampleSelect(example)}
              >
                {example}
              </Button>
            </WrapItem>
          ))}
        </Wrap>
      </Stack>
    </Box>
  );
}
