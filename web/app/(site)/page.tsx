"use client";

import { keyframes } from "@emotion/react";
import { Box, Flex, Heading, Stack, Text, VStack } from "@chakra-ui/react";
import { useCallback, useMemo, useState, useTransition } from "react";

import { EquationInput } from "@/components/EquationInput";
import { SolutionCard } from "@/components/SolutionCard";
import { ColorModeToggle } from "@/components/ColorModeToggle";
import { useThemeMode } from "@/theme/theme-mode";
import type { SolveSuccess } from "@/lib/api";
import { solveExpression } from "@/lib/api";

const EXAMPLES = [
  "2x + 3 = 11",
  "x^2 - 5x + 6 = 0",
  "2(x + 3) = 11",
  "-x + 4 = 0",
  "0.5x - 1 = 0",
];

const crawlIn = keyframes`
  0% { opacity: 0; transform: translateY(24px) scale(0.98); }
  60% { opacity: 0.92; transform: translateY(-4px) scale(1.02); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
`;

export default function HomePage() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState<SolveSuccess | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isLoading = isPending;

  const solveAndUpdate = useCallback(
    async (input: string) => {
      try {
        const payload = await solveExpression(input);
        if (payload.ok) {
          setResult(payload);
          setErrorMessage(null);
        } else {
          setResult(null);
          setErrorMessage(payload.error ?? "Unable to process expression.");
        }
      } catch (error) {
        setResult(null);
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to connect to the solver service.",
        );
      }
    },
    [],
  );

  const handleSubmit = useCallback(() => {
    const trimmed = expression.trim();
    if (!trimmed) {
      setErrorMessage("Please enter an expression using the variable x.");
      return;
    }
    setErrorMessage(null);
    startTransition(() => {
      void solveAndUpdate(trimmed);
    });
  }, [expression, solveAndUpdate]);

  const handleExampleSelect = useCallback((example: string) => {
    setExpression(example);
    setErrorMessage(null);
  }, []);

  const headline = useMemo(
    () => ({
      title: "Holotable Equation Solver",
      subtitle:
        "Channel your inner Jedi mathematician. Parse, solve, and analyze expressions for x with cinematic polish.",
    }),
    [],
  );

  const { mode } = useThemeMode();
  const subtitleColor = mode === "light" ? "rgba(27, 35, 49, 0.8)" : "rgba(226, 232, 240, 0.85)";
  const suiteLabelColor = mode === "light" ? "#1b2331" : "accent";
  const containerBg = mode === "light" ? "rgba(255, 255, 255, 0.92)" : "rgba(10, 16, 24, 0.72)";
  const containerBorder = mode === "light" ? "rgba(120, 140, 180, 0.25)" : "rgba(81, 226, 245, 0.35)";

  return (
    <Box as="main" display="flex" justifyContent="center">
      <Box
        w="full"
        maxW="4xl"
        bg={containerBg}
        borderWidth="1px"
        borderColor={containerBorder}
        borderRadius="holotable"
        boxShadow="holotable"
        px={{ base: 6, md: 10 }}
        py={{ base: 10, md: 12 }}
      >
        <VStack align="stretch" spacing={10}>
          <Flex justify="flex-end">
            <ColorModeToggle />
          </Flex>
          <Stack spacing={4} textAlign={{ base: "center", md: "left" }}>
            <Text
              fontSize="xs"
              textTransform="uppercase"
              letterSpacing="0.4em"
              color={suiteLabelColor}
              opacity={0.75}
            >
              Galactic Computational Suite
            </Text>
            <Heading
              as="h1"
              size="2xl"
              color="accentSecondary"
              textShadow="0 0 24px rgba(255, 232, 31, 0.35)"
              animation={`${crawlIn} 1.6s ease-out`}
            >
              {headline.title}
            </Heading>
            <Text fontSize={{ base: "sm", md: "md" }} maxW="2xl" mx={"auto"} color={subtitleColor}>
              {headline.subtitle}
            </Text>
          </Stack>

          <EquationInput
            expression={expression}
            onExpressionChange={setExpression}
            onSubmit={handleSubmit}
            onExampleSelect={handleExampleSelect}
            examples={EXAMPLES}
            isLoading={isLoading}
            errorMessage={!result && errorMessage ? errorMessage : null}
          />

          <SolutionCard isLoading={isLoading} result={result} errorMessage={errorMessage} />
        </VStack>
      </Box>
    </Box>
  );
}
