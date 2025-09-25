"""Equation solving utilities for the CAS calculator.

The solving strategy mirrors classical approaches highlighted in the
SymPy polynomial-solving documentation accessed via Context7, but every
step is implemented manually without third-party dependencies. The
solver keeps exact arithmetic with fractions whenever possible and falls
back to numeric approximations for higher-degree factors that do not
admit rational roots.
"""
from __future__ import annotations

import cmath
from dataclasses import dataclass
from fractions import Fraction
from math import isqrt
from typing import List, Sequence

from .parser import parse_equation
from .polynomial import Polynomial, fraction_to_string


@dataclass
class SymbolicRoot:
    expression: str
    approximation: complex | None = None


@dataclass
class SolvingStep:
    description: str
    equation: str
    explanation: str


@dataclass
class SolutionResult:
    status: str  # "all_reals", "no_solution", "finite"
    polynomial: Polynomial
    rational_roots: List[Fraction]
    symbolic_roots: List[SymbolicRoot]
    approximate_roots: List[complex]
    steps: List[SolvingStep]


def solve_equation_text(equation: str) -> SolutionResult:
    polynomial = parse_equation(equation)
    return solve_polynomial_with_steps(polynomial, equation)


def solve_polynomial(polynomial: Polynomial) -> SolutionResult:
    # Legacy function for backward compatibility
    result = solve_polynomial_with_steps(polynomial, "")
    result.steps = []  # Remove steps for backward compatibility
    return result


def solve_polynomial_with_steps(polynomial: Polynomial, original_equation: str = "") -> SolutionResult:
    steps: List[SolvingStep] = []

    if polynomial.is_zero():
        steps.append(SolvingStep(
            "Original equation",
            original_equation,
            "The equation equals zero identically"
        ))
        steps.append(SolvingStep(
            "Solution",
            "0 = 0",
            "All real numbers satisfy this equation"
        ))
        return SolutionResult(
            status="all_reals",
            polynomial=polynomial,
            rational_roots=[],
            symbolic_roots=[],
            approximate_roots=[],
            steps=steps,
        )

    if polynomial.degree() == 0:
        steps.append(SolvingStep(
            "Original equation",
            original_equation,
            f"Converted to polynomial: {polynomial}"
        ))
        steps.append(SolvingStep(
            "Analysis",
            f"{polynomial} = 0",
            f"Constant polynomial with value {polynomial.constant_term()}"
        ))
        steps.append(SolvingStep(
            "Solution",
            "No solution",
            "A non-zero constant cannot equal zero"
        ))
        return SolutionResult(
            status="no_solution",
            polynomial=polynomial,
            rational_roots=[],
            symbolic_roots=[],
            approximate_roots=[],
            steps=steps,
        )

    # Add initial step
    steps.append(SolvingStep(
        "Original equation",
        original_equation,
        f"Parsed as polynomial: {polynomial}"
    ))

    # Determine equation type
    degree = polynomial.degree()
    degree_str = {1: "linear", 2: "quadratic", 3: "cubic", 4: "quartic"}.get(degree, f"degree {degree}")
    steps.append(SolvingStep(
        "Analysis",
        f"Degree {degree} polynomial",
        f"This is a {degree_str} equation"
    ))

    rational_roots, remaining = _extract_rational_roots_with_steps(polynomial, steps)
    symbolic_roots: List[SymbolicRoot] = []
    approximate_roots: List[complex] = []

    if remaining.degree() == 1:
        root = -remaining.constant_term() / remaining.leading_coefficient()
        rational_roots.append(root)
        steps.append(SolvingStep(
            "Linear equation solution",
            f"{remaining} = 0",
            f"Solution: x = {fraction_to_string(root)}"
        ))
        remaining = Polynomial.zero()
    elif remaining.degree() == 2:
        rationals, symbolics, approximations = _solve_quadratic_with_steps(remaining, steps)
        rational_roots.extend(rationals)
        symbolic_roots.extend(symbolics)
        approximate_roots.extend(approximations)
        remaining = Polynomial.zero()
    elif remaining.degree() > 2:
        roots = _durand_kerner_roots_with_steps(remaining, steps)
        approximate_roots.extend(roots)
        remaining = Polynomial.zero()

    return SolutionResult(
        status="finite",
        polynomial=polynomial,
        rational_roots=rational_roots,
        symbolic_roots=symbolic_roots,
        approximate_roots=approximate_roots,
        steps=steps,
    )


def _extract_rational_roots(polynomial: Polynomial) -> tuple[List[Fraction], Polynomial]:
    roots: List[Fraction] = []
    current = polynomial.copy()
    # Handle zero roots directly
    while current.degree() > 0 and current.constant_term() == 0:
        roots.append(Fraction(0))
        current = current.deflate(Fraction(0))
    while current.degree() > 0:
        root = _find_rational_root(current)
        if root is None:
            break
        roots.append(root)
        current = current.deflate(root)
        # Repeat while the same root still divides the polynomial
        while current.degree() > 0 and current.evaluate(root) == 0:
            roots.append(root)
            current = current.deflate(root)
    return roots, current


def _extract_rational_roots_with_steps(polynomial: Polynomial, steps: List[SolvingStep]) -> tuple[List[Fraction], Polynomial]:
    roots: List[Fraction] = []
    current = polynomial.copy()

    # Handle zero roots directly
    while current.degree() > 0 and current.constant_term() == 0:
        steps.append(SolvingStep(
            "Zero root found",
            f"{current} = 0",
            f"x = 0 is a root (constant term is zero)"
        ))
        roots.append(Fraction(0))
        current = current.deflate(Fraction(0))

    while current.degree() > 0:
        root = _find_rational_root(current)
        if root is None:
            if current.degree() <= 2:
                steps.append(SolvingStep(
                    "Rational root theorem",
                    f"{current} = 0",
                    "No rational roots found using rational root theorem"
                ))
            break

        steps.append(SolvingStep(
            "Rational root found",
            f"{current} = 0",
            f"x = {fraction_to_string(root)} is a root"
        ))
        roots.append(root)
        current = current.deflate(root)

        # Repeat while the same root still divides the polynomial
        while current.degree() > 0 and current.evaluate(root) == 0:
            roots.append(root)
            current = current.deflate(root)
            steps.append(SolvingStep(
                "Multiplicity",
                f"{current} = 0",
                f"Root x = {fraction_to_string(root)} has multiplicity > 1"
            ))

    return roots, current


def _find_rational_root(polynomial: Polynomial) -> Fraction | None:
    coeffs = polynomial.to_integer_coeffs()
    if not coeffs:
        return None
    const = coeffs[0]
    lead = coeffs[-1]
    if const == 0:
        return Fraction(0)
    p_candidates = _integer_factors(abs(const))
    q_candidates = _integer_factors(abs(lead))
    candidates = set()
    for p in p_candidates:
        for q in q_candidates:
            if q == 0:
                continue
            candidates.add(Fraction(p, q))
            candidates.add(Fraction(-p, q))
    for candidate in sorted(candidates):
        if polynomial.evaluate(candidate) == 0:
            return candidate
    return None


def _integer_factors(value: int) -> List[int]:
    if value == 0:
        return [0]
    factors = set()
    for i in range(1, abs(value) + 1):
        if value % i == 0:
            factors.add(i)
    return sorted(factors)


def _solve_quadratic(polynomial: Polynomial) -> tuple[List[Fraction], List[SymbolicRoot], List[complex]]:
    coeffs = polynomial.coeffs()
    if len(coeffs) != 3:
        raise ValueError("Polynomial is not quadratic")
    c, b, a = coeffs[0], coeffs[1], coeffs[2]
    two_a = 2 * a
    discriminant = b * b - 4 * a * c
    rationals: List[Fraction] = []
    symbolics: List[SymbolicRoot] = []
    approximations: List[complex] = []

    if discriminant == 0:
        root = -b / two_a
        rationals.extend([root, root])
        return rationals, symbolics, approximations

    if discriminant > 0 and _is_perfect_square_fraction(discriminant):
        sqrt_disc = _sqrt_fraction(discriminant)
        root_pos = (-b + sqrt_disc) / two_a
        root_neg = (-b - sqrt_disc) / two_a
        rationals.extend([root_pos, root_neg])
        return rationals, symbolics, approximations

    sqrt_expr = _sqrt_expression(discriminant)
    neg_b = -b
    neg_b_str = fraction_to_string(neg_b)
    den_str = fraction_to_string(two_a)
    base = f"({neg_b_str} + {sqrt_expr}) / {den_str}"
    conjugate = f"({neg_b_str} - {sqrt_expr}) / {den_str}"
    sqrt_val = cmath.sqrt(complex(discriminant))
    root_pos = (neg_b + sqrt_val) / two_a
    root_neg = (neg_b - sqrt_val) / two_a
    symbolics.append(SymbolicRoot(base, root_pos))
    symbolics.append(SymbolicRoot(conjugate, root_neg))
    return rationals, symbolics, approximations


def _solve_quadratic_with_steps(polynomial: Polynomial, steps: List[SolvingStep]) -> tuple[List[Fraction], List[SymbolicRoot], List[complex]]:
    coeffs = polynomial.coeffs()
    if len(coeffs) != 3:
        raise ValueError("Polynomial is not quadratic")
    c, b, a = coeffs[0], coeffs[1], coeffs[2]

    steps.append(SolvingStep(
        "Quadratic equation",
        f"{polynomial} = 0",
        f"Using quadratic formula: x = [-b ± √(b² - 4ac)] / 2a"
    ))

    two_a = 2 * a
    discriminant = b * b - 4 * a * c

    steps.append(SolvingStep(
        "Compute discriminant",
        f"D = b² - 4ac = ({fraction_to_string(b)})² - 4({fraction_to_string(a)})({fraction_to_string(c)})",
        f"D = {fraction_to_string(discriminant)}"
    ))

    rationals: List[Fraction] = []
    symbolics: List[SymbolicRoot] = []
    approximations: List[complex] = []

    if discriminant == 0:
        root = -b / two_a
        steps.append(SolvingStep(
            "Repeated root",
            f"√D = 0",
            f"x = -({fraction_to_string(b)}) / (2 × {fraction_to_string(a)}) = {fraction_to_string(root)}"
        ))
        rationals.extend([root, root])
        return rationals, symbolics, approximations

    if discriminant > 0 and _is_perfect_square_fraction(discriminant):
        sqrt_disc = _sqrt_fraction(discriminant)
        root_pos = (-b + sqrt_disc) / two_a
        root_neg = (-b - sqrt_disc) / two_a
        steps.append(SolvingStep(
            "Real roots",
            f"√D = {fraction_to_string(sqrt_disc)}",
            f"x₁ = [-{fraction_to_string(b)} + {fraction_to_string(sqrt_disc)}] / (2 × {fraction_to_string(a)}) = {fraction_to_string(root_pos)}\n"
            f"x₂ = [-{fraction_to_string(b)} - {fraction_to_string(sqrt_disc)}] / (2 × {fraction_to_string(a)}) = {fraction_to_string(root_neg)}"
        ))
        rationals.extend([root_pos, root_neg])
        return rationals, symbolics, approximations

    # Complex roots
    sqrt_expr = _sqrt_expression(discriminant)
    neg_b = -b
    neg_b_str = fraction_to_string(neg_b)
    den_str = fraction_to_string(two_a)

    steps.append(SolvingStep(
        "Complex roots",
        f"Using complex arithmetic with √D = {sqrt_expr}",
        f"x₁ = ({neg_b_str} + {sqrt_expr}) / {den_str}\n"
        f"x₂ = ({neg_b_str} - {sqrt_expr}) / {den_str}"
    ))

    # For exact fraction arithmetic, compute complex roots carefully
    sqrt_val = cmath.sqrt(complex(discriminant))
    # Keep the roots as complex numbers but they'll be formatted as fractions
    root_pos = (neg_b + sqrt_val) / two_a
    root_neg = (neg_b - sqrt_val) / two_a

    symbolics.append(SymbolicRoot(
        f"({neg_b_str} + {sqrt_expr}) / {den_str}",
        root_pos
    ))
    symbolics.append(SymbolicRoot(
        f"({neg_b_str} - {sqrt_expr}) / {den_str}",
        root_neg
    ))
    return rationals, symbolics, approximations


def _is_perfect_square_fraction(value: Fraction) -> bool:
    if value < 0:
        return False
    num_sqrt = isqrt(value.numerator)
    den_sqrt = isqrt(value.denominator)
    return num_sqrt * num_sqrt == value.numerator and den_sqrt * den_sqrt == value.denominator


def _sqrt_fraction(value: Fraction) -> Fraction:
    if value < 0:
        raise ValueError("Cannot take square root of negative fraction exactly")
    num_sqrt = isqrt(value.numerator)
    den_sqrt = isqrt(value.denominator)
    if num_sqrt * num_sqrt != value.numerator or den_sqrt * den_sqrt != value.denominator:
        raise ValueError("Fraction is not a perfect square")
    return Fraction(num_sqrt, den_sqrt)


def _sqrt_expression(value: Fraction) -> str:
    if value < 0:
        abs_expr = Fraction(-value.numerator, value.denominator)
        sqrt_str = _sqrt_expression_positive(abs_expr)
        return f"{sqrt_str} * i"

    return _sqrt_expression_positive(value)

def _sqrt_expression_positive(value: Fraction) -> str:
    """Handle sqrt expressions for positive values, simplifying perfect squares."""
    from math import isqrt

    # Check if it's a perfect square
    if value.denominator == 1 and value.numerator >= 0:
        sqrt_val = isqrt(value.numerator)
        if sqrt_val * sqrt_val == value.numerator:
            return str(sqrt_val)

    # For non-perfect squares, return sqrt(expression)
    return f"sqrt({fraction_to_string(value)})"


def _durand_kerner_roots(polynomial: Polynomial, max_iterations: int = 128, tolerance: float = 1e-12) -> List[complex]:
    degree = polynomial.degree()
    if degree <= 0:
        return []
    lead = polynomial.leading_coefficient()
    monic = polynomial.divide_by_constant(lead)
    coeffs = monic.coeffs()
    start = complex(0.4, 0.9)
    roots = [start ** (i + 1) for i in range(degree)]
    for _ in range(max_iterations):
        next_roots: List[complex] = []
        converged = True
        for i, root in enumerate(roots):
            value = _evaluate_complex(coeffs, root)
            denom = complex(1.0, 0.0)
            for j, other in enumerate(roots):
                if i == j:
                    continue
                denom *= root - other
            if abs(denom) < 1e-18:
                denom = complex(1e-18, 0.0)
            updated = root - value / denom
            if abs(updated - root) > tolerance:
                converged = False
            next_roots.append(updated)
        roots = next_roots
        if converged:
            break
    return roots


def _durand_kerner_roots_with_steps(polynomial: Polynomial, steps: List[SolvingStep]) -> List[complex]:
    degree = polynomial.degree()
    if degree <= 0:
        return []

    steps.append(SolvingStep(
        f"Degree {degree} polynomial",
        f"{polynomial} = 0",
        f"Using Durand-Kerner method for numerical root finding"
    ))

    steps.append(SolvingStep(
        "Method",
        "Durand-Kerner",
        "Iterative method for finding polynomial roots simultaneously"
    ))

    lead = polynomial.leading_coefficient()
    monic = polynomial.divide_by_constant(lead)
    coeffs = monic.coeffs()

    steps.append(SolvingStep(
        "Make monic",
        f"Divide by leading coefficient {fraction_to_string(lead)}",
        f"Working polynomial: {monic}"
    ))

    start = complex(0.4, 0.9)
    roots = [start ** (i + 1) for i in range(degree)]

    steps.append(SolvingStep(
        "Initial approximation",
        "Starting values",
        f"Initial roots: {[f'{r:.6f}' for r in roots]}"
    ))

    max_iterations = 128
    tolerance = 1e-12

    for iteration in range(max_iterations):
        next_roots: List[complex] = []
        converged = True

        for i, root in enumerate(roots):
            value = _evaluate_complex(coeffs, root)
            denom = complex(1.0, 0.0)
            for j, other in enumerate(roots):
                if i == j:
                    continue
                denom *= root - other
            if abs(denom) < 1e-18:
                denom = complex(1e-18, 0.0)
            updated = root - value / denom
            if abs(updated - root) > tolerance:
                converged = False
            next_roots.append(updated)

        roots = next_roots

        if iteration < 3:  # Show first few iterations
            steps.append(SolvingStep(
                f"Iteration {iteration + 1}",
                "Root refinement",
                f"Updated roots: {[f'{r:.6f}' for r in roots]}"
            ))

        if converged:
            steps.append(SolvingStep(
                f"Converged at iteration {iteration + 1}",
                "Root finding complete",
                f"Final roots: {[f'{r:.6f}' for r in roots]}"
            ))
            break
    else:
        steps.append(SolvingStep(
            "Maximum iterations reached",
            "Root finding terminated",
            f"Approximate roots: {[f'{r:.6f}' for r in roots]}"
        ))

    return roots


def _evaluate_complex(coeffs: Sequence[Fraction], value: complex) -> complex:
    acc = complex(0.0, 0.0)
    for coeff in reversed(coeffs):
        acc = acc * value + complex(coeff)
    return acc


__all__ = [
    "SymbolicRoot",
    "SolutionResult",
    "solve_equation_text",
    "solve_polynomial",
]
