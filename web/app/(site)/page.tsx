"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  Box,
  Button,
  Flex,
  Grid,
  GridItem,
  HStack,
  Input,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";

import type { SolveSuccess } from "@/lib/api";
import { solveExpression } from "@/lib/api";
import { describeRoot } from "@/lib/formatting";
import { ColorModeToggle } from "@/components/ColorModeToggle";
import { useThemeMode } from "@/theme/theme-mode";

const srOnlyStyles = {
  position: "absolute" as const,
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap" as const,
  border: 0,
};

type KeyAction =
  | { label: string; type: "input"; value?: string }
  | { label: string; type: "delete" }
  | { label: string; type: "clear" }
  | { label: string; type: "solve" }
  | { label: string; type: "power2" }
  | { label: string; type: "noop" };

const KEYBOARD_LAYOUT: KeyAction[][] = [
  [
    { label: "MODE", type: "noop" },
    { label: "2ND", type: "noop" },
    { label: "DEL", type: "delete" },
    { label: "CLEAR", type: "clear" },
    { label: "x²", type: "power2" },
  ],
  [
    { label: "7", type: "input" },
    { label: "8", type: "input" },
    { label: "9", type: "input" },
    { label: "/", type: "input" },
    { label: "^", type: "input" },
  ],
  [
    { label: "4", type: "input" },
    { label: "5", type: "input" },
    { label: "6", type: "input" },
    { label: "*", type: "input" },
    { label: "-", type: "input" },
  ],
  [
    { label: "1", type: "input" },
    { label: "2", type: "input" },
    { label: "3", type: "input" },
    { label: "+", type: "input" },
    { label: "x", type: "input" },
  ],
  [
    { label: "0", type: "input" },
    { label: ".", type: "input" },
    { label: "(", type: "input" },
    { label: ")", type: "input" },
    { label: "=", type: "input" },
  ],
  [
    { label: "Solve", type: "solve" },
  ],
];

const SCREEN_COLORS = {
  light: {
    bg: "#d8f2d0",
    border: "#6aa66a",
    text: "#10240f",
    grid: "rgba(16, 36, 15, 0.08)",
  },
  dark: {
    bg: "#1d3626",
    border: "#4eb073",
    text: "#dcfdd9",
    grid: "rgba(220, 253, 217, 0.06)",
  },
};

const SHELL_COLORS = {
  light: {
    body: "#f2f2f2",
    border: "#9a9fa8",
    keypadBase: "#e1e4ea",
    keyText: "#1b2331",
  },
  dark: {
    body: "#2f3038",
    border: "#7d7f89",
    keypadBase: "#3b3c44",
    keyText: "#f8fbff",
  },
};

const FUNCTION_KEY_COLORS = {
  light: {
    bg: "#ffb347",
    text: "#2b1a02",
  },
  dark: {
    bg: "#ffb347",
    text: "#2b1a02",
  },
};

const OPERATION_KEY_COLORS = {
  light: {
    bg: "#4b7bec",
    text: "#ecf1ff",
  },
  dark: {
    bg: "#3559c7",
    text: "#f8fbff",
  },
};

const NUMERIC_KEY_COLORS = {
  light: {
    bg: "#f9fafb",
    text: "#1b2331",
  },
  dark: {
    bg: "#4a4c55",
    text: "#f8fbff",
  },
};

function getKeyColors(key: KeyAction, mode: "light" | "dark") {
  if (key.type === "solve" || key.type === "clear" || key.type === "delete") {
    return OPERATION_KEY_COLORS[mode];
  }
  if (key.type === "input") {
    if (["+", "-", "*", "/", "^", "x"].includes(key.value ?? key.label)) {
      return OPERATION_KEY_COLORS[mode];
    }
    return NUMERIC_KEY_COLORS[mode];
  }
  if (key.type === "power2") {
    return OPERATION_KEY_COLORS[mode];
  }
  return FUNCTION_KEY_COLORS[mode];
}

const GRAPH_WIDTH = 240;
const GRAPH_HEIGHT = 140;
const GRAPH_X_MIN = -10;
const GRAPH_X_MAX = 10;
const GRAPH_Y_MIN = -10;
const GRAPH_Y_MAX = 10;

function parseCoefficientToNumber(value: string): number {
  if (value.includes("/")) {
    const [numerator, denominator] = value.split("/");
    const num = Number(numerator);
    const den = Number(denominator);
    if (!Number.isNaN(num) && !Number.isNaN(den) && den !== 0) {
      return num / den;
    }
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function evaluatePolynomial(coeffs: number[], x: number): number {
  return coeffs.reduce((acc, coeff, index) => acc + coeff * Math.pow(x, index), 0);
}

function GraphDisplay({ coeffs, color }: { coeffs: string[]; color: string }) {
  const numericCoeffs = useMemo(() => coeffs.map(parseCoefficientToNumber), [coeffs]);

  const points = useMemo(() => {
    const samples = 200;
    const step = (GRAPH_X_MAX - GRAPH_X_MIN) / (samples - 1);
    return Array.from({ length: samples }, (_, idx) => {
      const x = GRAPH_X_MIN + idx * step;
      const y = evaluatePolynomial(numericCoeffs, x);
      const clampedY = Math.max(GRAPH_Y_MIN, Math.min(GRAPH_Y_MAX, y));
      const svgX = ((x - GRAPH_X_MIN) / (GRAPH_X_MAX - GRAPH_X_MIN)) * GRAPH_WIDTH;
      const svgY = GRAPH_HEIGHT - ((clampedY - GRAPH_Y_MIN) / (GRAPH_Y_MAX - GRAPH_Y_MIN)) * GRAPH_HEIGHT;
      return `${svgX.toFixed(2)},${svgY.toFixed(2)}`;
    }).join(" ");
  }, [numericCoeffs]);

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`}
      role="img"
      aria-label="Polynomial graph preview"
    >
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(16, 36, 15, 0.25)" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" opacity={0.35} />
      <line
        x1={((0 - GRAPH_X_MIN) / (GRAPH_X_MAX - GRAPH_X_MIN)) * GRAPH_WIDTH}
        y1={0}
        x2={((0 - GRAPH_X_MIN) / (GRAPH_X_MAX - GRAPH_X_MIN)) * GRAPH_WIDTH}
        y2={GRAPH_HEIGHT}
        stroke="rgba(16, 36, 15, 0.45)"
        strokeWidth="1"
      />
      <line
        x1={0}
        y1={((0 - GRAPH_Y_MIN) / (GRAPH_Y_MAX - GRAPH_Y_MIN)) * GRAPH_HEIGHT}
        x2={GRAPH_WIDTH}
        y2={((0 - GRAPH_Y_MIN) / (GRAPH_Y_MAX - GRAPH_Y_MIN)) * GRAPH_HEIGHT}
        stroke="rgba(16, 36, 15, 0.45)"
        strokeWidth="1"
      />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        points={points}
      />
    </svg>
  );
}

export default function HomePage() {
  const { mode } = useThemeMode();
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState<SolveSuccess | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isLoading = isPending;
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      void audioContextRef.current?.close();
    };
  }, []);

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

  const playKeySound = useCallback(
    (type: KeyAction["type"]) => {
      if (typeof window === "undefined") {
        return;
      }
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) {
        return;
      }
      let ctx = audioContextRef.current;
      if (!ctx || ctx.state === "closed") {
        ctx = new AudioContextClass();
        audioContextRef.current = ctx;
      }
      const now = ctx.currentTime;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const frequency = type === "solve" ? 660 : type === "delete" ? 320 : 440;
      oscillator.type = "square";
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.15);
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

  const handleKey = useCallback(
    (key: KeyAction) => {
      if (key.type !== "noop") {
        playKeySound(key.type);
      }
      switch (key.type) {
        case "input":
          setExpression((prev) => prev + (key.value ?? key.label));
          break;
        case "power2":
          setExpression((prev) => prev + "^2");
          break;
        case "delete":
          setExpression((prev) => prev.slice(0, -1));
          break;
        case "clear":
          setExpression("");
          setResult(null);
          setErrorMessage(null);
          break;
        case "solve":
          handleSubmit();
          break;
        case "noop":
        default:
          break;
      }
    },
    [handleSubmit, playKeySound],
  );

  const rootViews = useMemo(() => {
    if (!result?.roots) {
      return [];
    }
    return result.roots.map((root) => describeRoot(root));
  }, [result]);

  const screenPalette = SCREEN_COLORS[mode];
  const shellPalette = SHELL_COLORS[mode];
  const memoryIndicators = useMemo(
    () => [
      { label: "RAD", active: true },
      { label: "STAT", active: Boolean(result) },
      { label: "MEM", active: expression.length >= 8 },
    ],
    [expression.length, result],
  );

  return (
    <Flex justify="center" py={{ base: 8, md: 12 }}>
      <Box
        bg={shellPalette.body}
        borderRadius="40px"
        borderWidth="8px"
        borderColor={shellPalette.border}
        boxShadow="inset 0 -8px 20px rgba(0,0,0,0.35), 0 20px 40px rgba(0,0,0,0.35)"
        maxW="540px"
        w="full"
        px={{ base: 6, md: 8 }}
        py={{ base: 6, md: 10 }}
      >
        <Stack spacing={8}>
          <Flex justify="space-between" align="center">
            <Text fontSize="lg" fontWeight="semibold" letterSpacing="0.2em" color={shellPalette.keyText}>
              TI Holotable 84+</Text>
            <ColorModeToggle />
          </Flex>

          <Box
            bg={screenPalette.bg}
            borderWidth="4px"
            borderColor={screenPalette.border}
            borderRadius="xl"
            px={4}
            py={4}
            boxShadow="0 12px 24px rgba(0, 0, 0, 0.35)"
            position="relative"
            overflow="hidden"
          >
            <Box
              position="absolute"
              inset={0}
              pointerEvents="none"
              opacity={0.35}
              backgroundImage={`
                linear-gradient(0deg, ${screenPalette.grid} 1px, transparent 1px),
                linear-gradient(90deg, ${screenPalette.grid} 1px, transparent 1px)
              `}
              backgroundSize="18px 18px"
            />
            <Flex justify="space-between" align="center" mb={2} fontFamily="'Roboto Mono', monospace" fontSize="xs" color={`${screenPalette.text}CC`}>
              <Text>Y=</Text>
              <HStack spacing={4}>
                {memoryIndicators.map((indicator) => (
                  <Text key={indicator.label} opacity={indicator.active ? 1 : 0.3}>
                    {indicator.label}
                  </Text>
                ))}
              </HStack>
            </Flex>
            <Box as="label" htmlFor="expression-input" sx={srOnlyStyles}>
              Enter a transmission
            </Box>
            <Input
              id="expression-input"
              value={expression}
              onChange={(event) => setExpression(event.target.value)}
              bg="transparent"
              border="none"
              color={screenPalette.text}
              fontFamily="'Roboto Mono', monospace"
              fontSize="xl"
              letterSpacing="0.05em"
              lineHeight="1.4"
              px={0}
              mb={2}
              _focus={{ outline: "none" }}
              _placeholder={{ color: `${screenPalette.text}80` }}
              placeholder="Enter expression"
            />
            <Text
              data-testid="result-expression"
              color={screenPalette.text}
              fontFamily="'Roboto Mono', monospace"
              fontSize="md"
              letterSpacing="0.05em"
              mb={2}
            >
              {expression || " "}
            </Text>
            {errorMessage ? (
              <Box role="alert" color="#ff4d4f" fontFamily="'Roboto Mono', monospace" fontSize="sm">
                ERR: {errorMessage}
              </Box>
            ) : result ? (
              <VStack align="flex-start" spacing={1} fontFamily="'Roboto Mono', monospace" fontSize="sm" color={screenPalette.text}>
                <Text>deg {result.degree < 0 ? "identity" : result.degree}</Text>
                <Text>coeffs {result.coeffs.join(", ")}</Text>
                <Box data-testid="result-roots" as="div">
                  {rootViews.length
                    ? rootViews.map((root, index) => (
                        <Text key={`${root.exact}-${index}`}>
                          {root.exact}
                          {root.approx ? `  ≈  ${root.approx}` : ""}
                        </Text>
                      ))
                    : <Text>No finite roots</Text>}
                </Box>
                {result.warnings?.map((warning) => (
                  <Text key={warning} color="#ffcf56">
                    ⚠ {warning}
                  </Text>
                ))}
              </VStack>
            ) : (
              <Text fontFamily="'Roboto Mono', monospace" fontSize="sm" color={`${screenPalette.text}B3`}>
                Ready. Type an equation and press Solve.
              </Text>
            )}
            {result ? (
              <Box mt={4} borderRadius="lg" overflow="hidden" borderWidth="1px" borderColor={`${screenPalette.border}80`}>
                <GraphDisplay coeffs={result.coeffs} color={screenPalette.text} />
              </Box>
            ) : null}
          </Box>

          <Grid templateColumns="repeat(5, 1fr)" gap={3} bg={shellPalette.keypadBase} p={4} borderRadius="24px" boxShadow="inset 0 6px 12px rgba(0,0,0,0.25)">
            {KEYBOARD_LAYOUT.map((row, rowIndex) =>
              row.map((key) => {
                const keyColors = getKeyColors(key, mode);
                return (
                  <GridItem key={`${rowIndex}-${key.label}`} colSpan={row.length === 1 ? 5 : 1}>
                    <Button
                      width="100%"
                      height="56px"
                      borderRadius="xl"
                      bg={keyColors.bg}
                      color={keyColors.text}
                      fontWeight="bold"
                      letterSpacing="0.12em"
                      fontSize="sm"
                      onClick={() => handleKey(key)}
                      isDisabled={key.type === "noop"}
                      _hover={{ filter: "brightness(1.1)" }}
                      _active={{ filter: "brightness(0.95)" }}
                    >
                      {key.label}
                    </Button>
                  </GridItem>
                );
              }),
            )}
          </Grid>
        </Stack>
      </Box>
    </Flex>
  );
}
