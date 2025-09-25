from __future__ import annotations

import json
import math
import sys
from dataclasses import dataclass
from decimal import Decimal, getcontext
from fractions import Fraction
from pathlib import Path
from typing import Any, Dict, List

CURRENT_DIR = Path(__file__).resolve().parent
REPO_ROOT = CURRENT_DIR.parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from cas_calculator.parser import parse_equation  # type: ignore  # noqa: E402
from cas_calculator.polynomial import (  # type: ignore  # noqa: E402
    Polynomial,
    fraction_to_string,
)

getcontext().prec = 28


@dataclass
class SolveContext:
    expression: str
    polynomial: Polynomial
    degree: int
    coeffs: List[Fraction]


def read_request() -> Dict[str, Any]:
    raw = sys.stdin.read()
    if not raw.strip():
        raise ValueError("Missing request body")
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise ValueError("Request body must be valid JSON") from exc
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object")
    return data


def ensure_expression(data: Dict[str, Any]) -> str:
    value = data.get("expression")
    if not isinstance(value, str) or not value.strip():
        raise ValueError("'expression' must be a non-empty string")
    return value.strip()


def parse_polynomial(expression: str) -> SolveContext:
    polynomial = parse_equation(expression)
    coeffs = polynomial.coeffs()
    degree = polynomial.degree()
    return SolveContext(expression=expression, polynomial=polynomial, degree=degree, coeffs=coeffs)


def sqrt_fraction(value: Fraction) -> Fraction | None:
    if value < 0:
        return None
    numerator_sqrt = math.isqrt(value.numerator)
    denominator_sqrt = math.isqrt(value.denominator)
    if numerator_sqrt * numerator_sqrt == value.numerator and denominator_sqrt * denominator_sqrt == value.denominator:
        return Fraction(numerator_sqrt, denominator_sqrt)
    return None


def fraction_to_decimal(value: Fraction) -> Decimal:
    return Decimal(value.numerator) / Decimal(value.denominator)


def format_decimal(value: Decimal) -> str:
    normalized = value.normalize()
    text = format(normalized, ".12g")
    if "e" in text or "E" in text:
        text = format(normalized, ".12f")
    if "." in text:
        text = text.rstrip("0").rstrip(".")
    if text in {"", "-0", "-0.0"}:
        return "0"
    return text


def format_complex(real: Fraction | Decimal, imaginary: Fraction | Decimal) -> str:
    def _format_part(part: Fraction | Decimal) -> str:
        if isinstance(part, Fraction):
            return fraction_to_string(part)
        return format_decimal(part)

    imag_value = imaginary
    imag_negative = False
    if isinstance(imag_value, Fraction) and imag_value < 0:
        imag_negative = True
        imag_value = -imag_value
    elif isinstance(imag_value, Decimal) and imag_value < 0:
        imag_negative = True
        imag_value = -imag_value

    real_str = _format_part(real)
    imag_str = _format_part(imag_value)
    if imag_str == "0":
        return real_str
    sign = "-" if imag_negative else "+"
    return f"{real_str} {sign} {imag_str}i"


def solve_linear(coeffs: List[Fraction]) -> Dict[str, Any]:
    if len(coeffs) < 2 or coeffs[1] == 0:
        return {
            "ok": True,
            "degree": 1,
            "coeffs": [fraction_to_string(c) for c in coeffs],
            "roots": [],
            "steps": ["Coefficient of x is zero; expression reduces to a constant."],
            "warnings": ["Equation simplifies to a constant; no finite solutions."],
        }
    a = coeffs[1]
    b = coeffs[0]
    root = (-b) / a
    return {
        "ok": True,
        "degree": 1,
        "coeffs": [fraction_to_string(c) for c in coeffs],
        "roots": [fraction_to_string(root)],
        "steps": [
            f"Parsed linear polynomial with coefficients a={fraction_to_string(a)}, b={fraction_to_string(b)}.",
            "Solved using -b/a.",
        ],
        "warnings": [],
    }


def solve_quadratic(coeffs: List[Fraction]) -> Dict[str, Any]:
    if len(coeffs) < 3 or coeffs[2] == 0:
        return solve_linear(coeffs)
    a = coeffs[2]
    b = coeffs[1]
    c = coeffs[0]
    discriminant = b * b - 4 * a * c
    coeff_strings = [fraction_to_string(c) for c in coeffs]
    steps = [
        f"Parsed quadratic polynomial with coefficients a={fraction_to_string(a)}, b={fraction_to_string(b)}, c={fraction_to_string(c)}.",
        f"Computed discriminant Δ = {fraction_to_string(discriminant)}.",
    ]
    two_a = 2 * a
    roots: List[str] = []
    warnings: List[str] = []

    exact_sqrt = sqrt_fraction(discriminant) if discriminant >= 0 else None
    if discriminant >= 0:
        if exact_sqrt is not None:
            steps.append("Discriminant is a perfect square; roots are rational.")
            root1 = (-b + exact_sqrt) / two_a
            root2 = (-b - exact_sqrt) / two_a
            roots = [fraction_to_string(root1), fraction_to_string(root2)]
        else:
            steps.append("Discriminant is non-negative but not a perfect square; returning decimal approximations.")
            sqrt_dec = fraction_to_decimal(discriminant).sqrt()
            real_plus = (fraction_to_decimal(-b) + sqrt_dec) / fraction_to_decimal(two_a)
            real_minus = (fraction_to_decimal(-b) - sqrt_dec) / fraction_to_decimal(two_a)
            roots = [format_decimal(real_plus), format_decimal(real_minus)]
    else:
        abs_disc = -discriminant
        exact_imag = sqrt_fraction(abs_disc)
        steps.append("Discriminant is negative; roots are complex conjugates.")
        real_part = (-b) / two_a
        if exact_imag is not None:
            imag_part = exact_imag / two_a
            roots = [
                format_complex(real_part, imag_part),
                format_complex(real_part, -imag_part),
            ]
        else:
            sqrt_dec = fraction_to_decimal(abs_disc).sqrt()
            real_dec = fraction_to_decimal(-b) / fraction_to_decimal(two_a)
            imag_dec = sqrt_dec / fraction_to_decimal(two_a)
            roots = [
                format_complex(real_dec, imag_dec),
                format_complex(real_dec, -imag_dec),
            ]
    return {
        "ok": True,
        "degree": 2,
        "coeffs": coeff_strings,
        "roots": roots,
        "steps": steps,
        "warnings": warnings,
    }


def build_constant_response(ctx: SolveContext) -> Dict[str, Any]:
    coeff_strings = [fraction_to_string(c) for c in ctx.coeffs]
    if ctx.polynomial.is_zero():
        return {
            "ok": True,
            "degree": -1,
            "coeffs": coeff_strings,
            "roots": ["all real numbers"],
            "steps": ["Expression simplifies to 0 = 0."],
            "warnings": ["Every real number satisfies the equation; infinite solutions."],
        }
    return {
        "ok": True,
        "degree": 0,
        "coeffs": coeff_strings,
        "roots": [],
        "steps": ["Expression simplifies to a non-zero constant; no roots."],
        "warnings": ["Equation has no solution for x."],
    }


def build_higher_degree_response(ctx: SolveContext) -> Dict[str, Any]:
    coeff_strings = [fraction_to_string(c) for c in ctx.coeffs]
    return {
        "ok": False,
        "degree": ctx.degree,
        "coeffs": coeff_strings,
        "roots": [],
        "steps": [
            "Parsed polynomial exceeds supported degree (only linear and quadratic are handled).",
        ],
        "warnings": [
            "High-degree solving is not supported in the web bridge. Use the Python package for advanced solving.",
        ],
    }


def solve(ctx: SolveContext) -> Dict[str, Any]:
    if ctx.degree < 0 or ctx.polynomial.is_zero():
        return build_constant_response(ctx)
    if ctx.degree == 0:
        return build_constant_response(ctx)
    if ctx.degree == 1:
        return solve_linear(ctx.coeffs)
    if ctx.degree == 2:
        return solve_quadratic(ctx.coeffs)
    return build_higher_degree_response(ctx)


def main() -> None:
    try:
        data = read_request()
        expression = ensure_expression(data)
        ctx = parse_polynomial(expression)
        result = solve(ctx)
        payload = {
            **result,
            "expression": expression,
        }
        print(json.dumps(payload))
    except Exception as exc:  # noqa: BLE001
        error_response = {
            "ok": False,
            "error": str(exc),
            "warnings": [],
            "steps": [],
            "roots": [],
        }
        print(json.dumps(error_response))
        sys.exit(1)


if __name__ == "__main__":
    main()
