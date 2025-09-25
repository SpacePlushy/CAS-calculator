"use client";

import { keyframes } from "@emotion/react";
import { Box, Flex, Heading, Spinner, Stack, Text, VStack } from "@chakra-ui/react";
import { useMemo } from "react";

import type { SolveSuccess } from "@/lib/api";
import { describeRoot, formatCoefficientList } from "@/lib/formatting";
import { useThemeMode } from "@/theme/theme-mode";

type SolutionCardProps = {
  isLoading: boolean;
  result: SolveSuccess | null;
  errorMessage?: string | null;
};

const crawlIn = keyframes`
  0% { opacity: 0; transform: translateY(24px) scale(0.98); }
  60% { opacity: 0.92; transform: translateY(-4px) scale(1.02); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
`;

export function SolutionCard({ isLoading, result, errorMessage }: SolutionCardProps) {
  const hasResult = Boolean(result);
  const { mode } = useThemeMode();
  const infoText = mode === "light" ? "rgba(27, 35, 49, 0.7)" : "rgba(226, 232, 240, 0.8)";
  const errorBg = mode === "light" ? "rgba(248, 113, 113, 0.18)" : "rgba(248, 113, 113, 0.12)";
  const rootBg = mode === "light" ? "rgba(240, 246, 255, 0.95)" : "rgba(8, 30, 48, 0.6)";
  const rootShadow = mode === "light" ? "0 0 12px rgba(81, 226, 245, 0.18)" : "0 0 12px rgba(81, 226, 245, 0.12)";
  const textColor = mode === "light" ? "#1b2331" : "#f8fbff";
  const headingColor = mode === "light" ? "#1b2331" : "accent";
  const surfaceBg = mode === "light" ? "rgba(255, 255, 255, 0.9)" : "rgba(10, 16, 24, 0.72)";
  const surfaceBorder = mode === "light" ? "rgba(120, 140, 180, 0.2)" : "rgba(81, 226, 245, 0.35)";

  const rootViews = useMemo(() => {
    if (!result) {
      return [];
    }
    return result.roots.map((root) => describeRoot(root));
  }, [result]);

  const coefficientSummary = useMemo(() => {
    if (!result) {
      return null;
    }
    return formatCoefficientList(result.coeffs);
  }, [result]);

  return (
    <Box
      as="section"
      aria-live="polite"
      aria-busy={isLoading}
      role="status"
      w="full"
      bg={surfaceBg}
      borderWidth="1px"
      borderColor={surfaceBorder}
      borderRadius="holotable"
      boxShadow="holotable"
      px={{ base: 6, md: 8 }}
      py={{ base: 8, md: 10 }}
      color={textColor}
    >
      <Stack spacing={6}>
        <Stack spacing={2}>
          <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.4em" color="accent" opacity={0.7}>
            Results channel
          </Text>
          <Heading
            as="h2"
            size="xl"
            color={headingColor}
            textShadow="0 0 12px rgba(81, 226, 245, 0.65)"
            animation={`${crawlIn} 1.6s ease-out`}
          >
            {isLoading ? "Decrypting solution" : hasResult ? "Solution manifest" : "Awaiting signal"}
          </Heading>
        </Stack>

        {!hasResult && !isLoading && !errorMessage ? (
          <Text fontSize="sm" maxW="2xl" color={infoText}>
            Input an equation above to see its coefficients, degree, and roots illuminated on the holotable.
          </Text>
        ) : null}

        {errorMessage ? (
          <Box
            borderWidth="1px"
            borderColor="alert"
            bg={errorBg}
            borderRadius="xl"
            px={4}
            py={3}
            color="alert"
          >
            <VStack align="start" spacing={1}>
              <Text textTransform="uppercase" letterSpacing="0.2em" fontSize="xs">
                Error
              </Text>
              <Text>{errorMessage}</Text>
            </VStack>
          </Box>
        ) : null}

        {isLoading ? (
          <Flex align="center" gap={3} fontSize="sm" opacity={0.8}>
            <Spinner size="sm" color="accent" />
            Calibrating sensors…
          </Flex>
        ) : null}

        {hasResult && !errorMessage ? (
          <Stack spacing={6} fontSize="sm">
            <Stack spacing={2}>
              <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.2em" opacity={0.7}>
                Expression
              </Text>
              <Text fontSize="lg" fontWeight="semibold" data-testid="result-expression">
                {result.expression}
              </Text>
            </Stack>

            <Stack spacing={2}>
              <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.2em" opacity={0.7}>
                Degree
              </Text>
              <Text fontSize="3xl" fontWeight="bold" color="accentSecondary" textShadow="0 0 14px rgba(255, 232, 31, 0.35)">
                {result.degree < 0 ? "Identity" : result.degree}
              </Text>
            </Stack>

            {coefficientSummary ? (
              <Stack spacing={2}>
                <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.2em" opacity={0.7}>
                  Coefficients
                </Text>
                <Text>{coefficientSummary}</Text>
              </Stack>
            ) : null}

            <Stack spacing={3}>
              <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.2em" opacity={0.7}>
                Roots
              </Text>
              {rootViews.length === 0 ? (
                <Text opacity={0.8}>No finite roots detected.</Text>
              ) : (
                <VStack align="stretch" spacing={2} data-testid="result-roots">
                  {rootViews.map((root, index) => (
                    <Box
                      key={`${root.exact}-${index}`}
                      borderWidth="1px"
                      borderColor="surfaceBorder"
                      bg={rootBg}
                      borderRadius="xl"
                      px={4}
                      py={3}
                      boxShadow={rootShadow}
                    >
                      <Flex justify="space-between" align="baseline" gap={3} wrap="wrap">
                        <Text fontSize="lg" fontWeight="semibold">
                          {root.exact}
                        </Text>
                        {root.approx ? (
                          <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.16em" opacity={0.75}>
                            ≈ {root.approx}
                          </Text>
                        ) : null}
                      </Flex>
                    </Box>
                  ))}
                </VStack>
              )}
            </Stack>

            {result.steps?.length ? (
              <Stack spacing={2}>
                <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.2em" opacity={0.7}>
                  Steps
                </Text>
                <Stack spacing={1}>
                  {result.steps.map((step, index) => (
                    <Flex key={`${step}-${index}`} gap={2} align="start">
                      <Text color="accent" opacity={0.8}>
                        [{index + 1}]
                      </Text>
                      <Text flex="1">{step}</Text>
                    </Flex>
                  ))}
                </Stack>
              </Stack>
            ) : null}

            {result.warnings?.length ? (
              <Stack spacing={2}>
                <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.2em" color="warning">
                  Warnings
                </Text>
                <VStack align="start" spacing={1} color="warning">
                  {result.warnings.map((warning) => (
                    <Text key={warning}>• {warning}</Text>
                  ))}
                </VStack>
              </Stack>
            ) : null}
          </Stack>
        ) : null}
      </Stack>
    </Box>
  );
}
