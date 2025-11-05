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

const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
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
      title: "Equation Solver",
      subtitle:
        "Solve linear and quadratic equations with precision. Get exact solutions and step-by-step explanations.",
    }),
    [],
  );

  const { mode } = useThemeMode();
  const containerBg = mode === "light"
    ? "rgba(255, 255, 255, 0.72)"
    : "rgba(28, 28, 30, 0.85)";

  return (
    <Box
      as="main"
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      px={{ base: 4, md: 6 }}
      py={{ base: 8, md: 12 }}
    >
      <Box
        w="full"
        maxW="900px"
        bg={containerBg}
        borderRadius="appleLarge"
        boxShadow="appleLarge"
        px={{ base: 6, md: 12 }}
        py={{ base: 8, md: 14 }}
        backdropFilter="blur(20px)"
        style={{ WebkitBackdropFilter: "blur(20px)" }}
      >
        <VStack align="stretch" gap={{ base: 8, md: 10 }}>
          <Flex justify="flex-end">
            <ColorModeToggle />
          </Flex>

          <Stack
            gap={3}
            textAlign="center"
            animation={`${fadeInUp} 0.6s ease-out`}
          >
            <Heading
              as="h1"
              fontSize={{ base: "4xl", md: "5xl", lg: "6xl" }}
              fontWeight="700"
              color="heading"
              lineHeight="1.1"
              letterSpacing="-0.02em"
            >
              {headline.title}
            </Heading>
            <Text
              fontSize={{ base: "lg", md: "xl" }}
              maxW="2xl"
              mx="auto"
              color="bodySecondary"
              fontWeight="500"
            >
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
