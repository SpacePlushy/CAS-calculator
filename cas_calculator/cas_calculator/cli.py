"""Command-line interface for the CAS calculator."""
from __future__ import annotations

import argparse
from collections import Counter
from typing import Iterable, List, Tuple

from .polynomial import fraction_to_string
from .solver import SolutionResult, SolvingStep, solve_equation_text


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description=(
            "Solve single-variable polynomial equations using a CAS-style "
            "approach."
        )
    )
    parser.add_argument(
        "equation",
        help="Equation to solve, e.g. 'x^2 - 5x + 6 = 0' or '2x + 3 = 11'.",
    )
    return parser


def format_solution(result: SolutionResult) -> str:
    lines: List[str] = []

    # Display step-by-step solution if available
    if result.steps:
        lines.append("=" * 60)
        lines.append("STEP-BY-STEP SOLUTION")
        lines.append("=" * 60)

        for i, step in enumerate(result.steps, 1):
            lines.append(f"\nStep {i}: {step.description}")
            lines.append("-" * 40)
            if step.equation:
                lines.append(f"Equation: {step.equation}")
            lines.append(f"Explanation: {step.explanation}")
            lines.append("")

        lines.append("=" * 60)
        lines.append("FINAL SOLUTION")
        lines.append("=" * 60)

    # Display the actual solutions
    if result.status == "all_reals":
        lines.append("Infinite solutions: all real numbers satisfy the equation.")
    elif result.status == "no_solution":
        lines.append("No solution exists for the provided equation.")
    else:
        # Collect all roots
        if result.rational_roots:
            counts = Counter(result.rational_roots)
            for root in sorted(counts.keys()):
                root_str = fraction_to_string(root)
                multiplicity = counts[root]
                if multiplicity > 1:
                    lines.append(f"x = {root_str} (multiplicity {multiplicity})")
                else:
                    lines.append(f"x = {root_str}")

        if result.symbolic_roots:
            for root in result.symbolic_roots:
                if root.approximation is not None:
                    approx = _format_complex(root.approximation)
                    lines.append(f"x = {root.expression} ≈ {approx}")
                else:
                    lines.append(f"x = {root.expression}")

        if result.approximate_roots:
            for value, multiplicity in _group_approximate_roots(result.approximate_roots):
                approx = _format_complex(value)
                if multiplicity > 1:
                    lines.append(f"x ≈ {approx} (multiplicity {multiplicity})")
                else:
                    lines.append(f"x ≈ {approx}")

        if not (result.rational_roots or result.symbolic_roots or result.approximate_roots):
            lines.append("No solution could be determined.")

    return "\n".join(lines)


def _format_complex(value: complex, tolerance: float = 1e-9) -> str:
    real = value.real
    imag = value.imag

    def _float_to_exact_fraction(f: float) -> str:
        """Convert a float to exact fraction representation if possible."""
        from fractions import Fraction
        try:
            # Try to represent as a fraction with reasonable denominator limit
            frac = Fraction(f).limit_denominator(1000)
            if abs(frac - f) < 1e-10:  # Close enough to be considered exact
                return fraction_to_string(frac)
            else:
                return f"{f:.6f}"
        except:
            return f"{f:.6f}"

    if abs(imag) <= tolerance:
        return _float_to_exact_fraction(real)
    if abs(real) <= tolerance:
        imag_str = _float_to_exact_fraction(abs(imag))
        sign = "-" if imag < 0 else ""
        return f"{sign}{imag_str}i"

    real_str = _float_to_exact_fraction(real)
    imag_str = _float_to_exact_fraction(abs(imag))
    sign = "+" if imag >= 0 else "-"
    return f"{real_str} {sign} {imag_str}i"


def _group_approximate_roots(values: Iterable[complex], rounding: int = 8) -> List[Tuple[complex, int]]:
    buckets: dict[Tuple[float, float], Tuple[complex, int]] = {}
    for value in values:
        key = (round(value.real, rounding), round(value.imag, rounding))
        if key in buckets:
            current_value, count = buckets[key]
            buckets[key] = (current_value, count + 1)
        else:
            buckets[key] = (value, 1)
    items = list(buckets.values())
    items.sort(key=lambda item: (item[0].real, item[0].imag))
    return items


def run_cli(argv: List[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        result = solve_equation_text(args.equation)
    except ValueError as exc:
        parser.exit(status=2, message=f"Error: {exc}\n")
    output = format_solution(result)
    print(output)
    return 0


def main() -> None:
    run_cli()


if __name__ == "__main__":
    main()
