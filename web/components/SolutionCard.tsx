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

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

export function SolutionCard({ isLoading, result, errorMessage }: SolutionCardProps) {
  const hasResult = Boolean(result);
  const { mode } = useThemeMode();

  const errorBg = mode === "light"
    ? "rgba(255, 59, 48, 0.08)"
    : "rgba(255, 69, 58, 0.12)";
  const rootBg = mode === "light"
    ? "rgba(242, 242, 247, 0.8)"
    : "rgba(44, 44, 46, 0.8)";
  const sectionBg = mode === "light"
    ? "rgba(255, 255, 255, 0.5)"
    : "rgba(28, 28, 30, 0.6)";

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
      borderRadius="apple"
    >
      {!hasResult && !isLoading && !errorMessage ? (
        <Box
          bg={sectionBg}
          borderRadius="apple"
          px={{ base: 6, md: 8 }}
          py={{ base: 8, md: 10 }}
          textAlign="center"
        >
          <Text fontSize="md" color="bodySecondary" fontWeight="500">
            Enter an equation above to see its solution, degree, and roots.
          </Text>
        </Box>
      ) : null}

      {errorMessage ? (
        <Box
          bg={errorBg}
          borderRadius="apple"
          px={6}
          py={4}
          color="alert"
          animation={`${fadeIn} 0.3s ease-out`}
        >
          <VStack align="start" gap={1}>
            <Text fontWeight="600" fontSize="sm">
              Error
            </Text>
            <Text fontWeight="500">{errorMessage}</Text>
          </VStack>
        </Box>
      ) : null}

      {isLoading ? (
        <Box
          bg={sectionBg}
          borderRadius="apple"
          px={{ base: 6, md: 8 }}
          py={{ base: 8, md: 10 }}
        >
          <Flex align="center" justify="center" gap={3} fontSize="md" color="bodySecondary">
            <Spinner size="md" color="accent" borderWidth="3px" />
            <Text fontWeight="500">Solving equation...</Text>
          </Flex>
        </Box>
      ) : null}

      {hasResult && !errorMessage && result ? (
        <Stack gap={5} animation={`${fadeIn} 0.4s ease-out`}>
          <Stack
            gap={4}
            bg={sectionBg}
            borderRadius="apple"
            px={{ base: 6, md: 8 }}
            py={{ base: 6, md: 8 }}
          >
            <Stack gap={2}>
              <Text fontSize="sm" fontWeight="600" color="bodySecondary">
                Expression
              </Text>
              <Text fontSize="2xl" fontWeight="600" color="body" data-testid="result-expression">
                {result.expression}
              </Text>
            </Stack>

            <Flex gap={8} wrap="wrap">
              <Stack gap={2}>
                <Text fontSize="sm" fontWeight="600" color="bodySecondary">
                  Degree
                </Text>
                <Text fontSize="4xl" fontWeight="700" color="accent">
                  {result.degree < 0 ? "Identity" : result.degree}
                </Text>
              </Stack>

              {coefficientSummary ? (
                <Stack gap={2} flex="1">
                  <Text fontSize="sm" fontWeight="600" color="bodySecondary">
                    Coefficients
                  </Text>
                  <Text fontSize="lg" fontWeight="600" color="body">
                    {coefficientSummary}
                  </Text>
                </Stack>
              ) : null}
            </Flex>
          </Stack>

          <Stack gap={3}>
            <Text fontSize="lg" fontWeight="600" color="body">
              Solutions
            </Text>
            {rootViews.length === 0 ? (
              <Box
                bg={sectionBg}
                borderRadius="apple"
                px={{ base: 6, md: 8 }}
                py={{ base: 6, md: 8 }}
              >
                <Text color="bodySecondary" fontWeight="500">
                  No finite roots found.
                </Text>
              </Box>
            ) : (
              <VStack align="stretch" gap={3} data-testid="result-roots">
                {rootViews.map((root, index) => (
                  <Box
                    key={`${root.exact}-${index}`}
                    bg={rootBg}
                    borderRadius="apple"
                    px={6}
                    py={4}
                    boxShadow="apple"
                    transition="all 0.2s ease"
                    _hover={{
                      transform: "translateY(-2px)",
                      boxShadow: "appleHover"
                    }}
                  >
                    <Flex justify="space-between" align="center" gap={4} wrap="wrap">
                      <Text fontSize="2xl" fontWeight="600" color="body">
                        x = {root.exact}
                      </Text>
                      {root.approx ? (
                        <Text fontSize="md" fontWeight="500" color="bodySecondary">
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
            <Stack
              gap={3}
              bg={sectionBg}
              borderRadius="apple"
              px={{ base: 6, md: 8 }}
              py={{ base: 6, md: 8 }}
            >
              <Text fontSize="lg" fontWeight="600" color="body">
                Steps
              </Text>
              <Stack gap={2}>
                {result.steps.map((step, index) => (
                  <Flex key={`${step}-${index}`} gap={3} align="start">
                    <Text
                      color="accent"
                      fontWeight="600"
                      fontSize="sm"
                      minW="6"
                    >
                      {index + 1}.
                    </Text>
                    <Text flex="1" color="body" fontWeight="500">
                      {step}
                    </Text>
                  </Flex>
                ))}
              </Stack>
            </Stack>
          ) : null}

          {result.warnings?.length ? (
            <Box
              bg="rgba(255, 149, 0, 0.08)"
              borderRadius="apple"
              px={6}
              py={4}
            >
              <Stack gap={2}>
                <Text fontSize="sm" fontWeight="600" color="warning">
                  Warnings
                </Text>
                <VStack align="start" gap={1} color="warning">
                  {result.warnings.map((warning) => (
                    <Text key={warning} fontWeight="500">
                      • {warning}
                    </Text>
                  ))}
                </VStack>
              </Stack>
            </Box>
          ) : null}
        </Stack>
      ) : null}
    </Box>
  );
}
