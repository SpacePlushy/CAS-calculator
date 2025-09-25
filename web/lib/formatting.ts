const FRACTION_REGEX = /^\s*([+-]?\d+)\s*\/\s*([+-]?\d+)\s*$/;
const NUMBER_REGEX = /^\s*[+-]?\d*(?:\.\d+)?\s*$/;
const COMPLEX_REGEX = /^\s*(.+?)\s*([+-])\s*(.+?)i\s*$/i;

function parseFraction(value: string): number | null {
  const match = value.match(FRACTION_REGEX);
  if (!match) {
    return null;
  }
  const numerator = Number(match[1]);
  const denominator = Number(match[2]);
  if (Number.isNaN(numerator) || Number.isNaN(denominator) || denominator === 0) {
    return null;
  }
  return numerator / denominator;
}

export function parseNumericLike(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const fraction = parseFraction(trimmed);
  if (fraction !== null) {
    return fraction;
  }
  if (!NUMBER_REGEX.test(trimmed)) {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export interface ComplexParts {
  real: number;
  imaginary: number;
}

export function parseComplex(value: string): ComplexParts | null {
  const match = value.match(COMPLEX_REGEX);
  if (!match) {
    return null;
  }
  const [, rawReal, sign, rawImag] = match;
  const real = parseNumericLike(rawReal) ?? 0;
  const imag = parseNumericLike(rawImag);
  if (imag === null) {
    return null;
  }
  const factor = sign.trim() === "-" ? -1 : 1;
  return {
    real,
    imaginary: imag * factor,
  };
}

function formatNumber(value: number, digits = 6): string {
  if (!Number.isFinite(value)) {
    return "";
  }
  const fixed = value.toFixed(digits);
  const trimmed = fixed.replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1");
  return trimmed === "-0" ? "0" : trimmed;
}

export interface RootDisplay {
  exact: string;
  approx: string | null;
  approxParts?: ComplexParts;
  isSpecial: boolean;
}

export function describeRoot(value: string): RootDisplay {
  const trimmed = value.trim();
  if (!trimmed) {
    return {
      exact: value,
      approx: null,
      isSpecial: true,
    };
  }

  if (trimmed.toLowerCase() === "all real numbers") {
    return {
      exact: "All real numbers",
      approx: null,
      isSpecial: true,
    };
  }

  const complex = parseComplex(trimmed);
  if (complex) {
    const approxReal = formatNumber(complex.real);
    const approxImag = formatNumber(complex.imaginary);
    const approxString = `${approxReal} ${complex.imaginary >= 0 ? "+" : "-"} ${formatNumber(
      Math.abs(complex.imaginary),
    )}i`;
    return {
      exact: trimmed,
      approx: approxString,
      approxParts: complex,
      isSpecial: false,
    };
  }

  const numeric = parseNumericLike(trimmed);
  if (numeric !== null) {
    return {
      exact: trimmed,
      approx: formatNumber(numeric),
      isSpecial: false,
    };
  }

  return {
    exact: trimmed,
    approx: null,
    isSpecial: false,
  };
}

export function formatCoefficientList(coeffs: string[]): string {
  return coeffs
    .map((coeff, index) => `c${index} = ${coeff}`)
    .join("  ·  ");
}
