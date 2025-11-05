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

  const fieldBg = mode === "light"
    ? "rgba(255, 255, 255, 0.8)"
    : "rgba(44, 44, 46, 0.8)";
  const fieldBorder = mode === "light"
    ? "rgba(0, 0, 0, 0.08)"
    : "rgba(255, 255, 255, 0.12)";
  const exampleBg = mode === "light"
    ? "rgba(242, 242, 247, 0.8)"
    : "rgba(44, 44, 46, 0.8)";
  const errorBg = mode === "light"
    ? "rgba(255, 59, 48, 0.08)"
    : "rgba(255, 69, 58, 0.12)";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={6}>
        <Stack gap={3}>
          <label htmlFor={inputId} style={{ fontSize: "0.875rem", fontWeight: "600" }}>
            <Text fontSize="sm" fontWeight="600" color="body">
              Enter Equation
            </Text>
          </label>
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
              borderRadius="apple"
              px={4}
              py={3}
              fontSize="lg"
              fontWeight="500"
              color="body"
              _placeholder={{ color: "bodySecondary" }}
              _focus={{
                borderColor: "accent",
                boxShadow: "0 0 0 4px rgba(0, 122, 255, 0.1)",
                outline: "none"
              }}
              _hover={{ borderColor: "accent" }}
              transition="all 0.2s ease"
            />
            <Button
              type="submit"
              height="auto"
              px={8}
              py={3}
              fontSize="md"
              fontWeight="600"
              borderRadius="apple"
              bg="accent"
              color="white"
              _hover={{
                bg: "accentHover",
                transform: "translateY(-1px)",
                boxShadow: "appleHover"
              }}
              _active={{
                transform: "translateY(0) scale(0.98)"
              }}
              _disabled={{
                opacity: 0.5,
                cursor: "not-allowed"
              }}
              loading={isLoading}
              transition="all 0.2s ease"
            >
              {isLoading ? "Solving..." : "Solve"}
            </Button>
          </Flex>
          <Text fontSize="sm" color="bodySecondary" fontWeight="500">
            Supports linear and quadratic expressions in x with exact solutions.
          </Text>
        </Stack>

        {isInvalid ? (
          <Box
            id={`${inputId}-error`}
            role="alert"
            bg={errorBg}
            color="alert"
            px={4}
            py={3}
            borderRadius="apple"
            fontSize="sm"
            fontWeight="500"
          >
            {errorMessage}
          </Box>
        ) : null}

        <Stack gap={3}>
          <Text fontSize="sm" fontWeight="600" color="body">
            Examples
          </Text>
          <Wrap gap={2}>
            {examples.map((example) => (
              <WrapItem key={example}>
                <Button
                  type="button"
                  size="sm"
                  borderRadius="pill"
                  bg={exampleBg}
                  color="body"
                  fontWeight="500"
                  px={4}
                  py={2}
                  _hover={{
                    bg: "accent",
                    color: "white",
                    transform: "translateY(-1px)"
                  }}
                  _active={{
                    transform: "translateY(0) scale(0.97)"
                  }}
                  onClick={() => onExampleSelect(example)}
                  transition="all 0.2s ease"
                >
                  {example}
                </Button>
              </WrapItem>
            ))}
          </Wrap>
        </Stack>
      </Stack>
    </form>
  );
}
