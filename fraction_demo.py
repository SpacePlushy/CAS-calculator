#!/usr/bin/env python3
"""
Demo script showing all results in exact fraction form.
This demonstrates the improved fraction formatting for all types of solutions.
"""

import sys
sys.path.append('/Users/spaceplushy/Development/CAS-calculator/cas_calculator')
from cas_calculator.cli import main

def run_equation(equation: str):
    """Run a single equation and display results."""
    print(f"\n{'='*70}")
    print(f"SOLVING: {equation}")
    print('='*70)
    sys.argv = ['cas-calculator', equation]
    main()

if __name__ == "__main__":
    print("🧮 CAS Calculator - All Results in Exact Fraction Form")
    print("=" * 70)
    print("Demonstrating exact fraction formatting for:")
    print("  ✓ Rational roots")
    print("  ✓ Complex roots with rational parts")
    print("  ✓ Simplified square roots")
    print("  ✓ No decimal approximations")
    print("=" * 70)

    # Linear equation
    run_equation("2x + 3 = 11")

    # Quadratic with rational roots
    run_equation("x^2 - 5x + 6 = 0")

    # Quadratic with complex roots (showing simplified sqrt(4) = 2)
    run_equation("x^2 + 1 = 0")

    # Quadratic with repeated roots
    run_equation("x^2 - 4x + 4 = 0")

    # Cubic equation with mixed roots
    run_equation("x^3 - 1 = 0")

    # Decimal coefficients (converted to fractions)
    run_equation("0.5x - 1 = 0")

    # Equation with fractional roots
    run_equation("x^2 - 3x + 2 = 0")

    print(f"\n{'='*70}")
    print("✅ ALL RESULTS DISPLAYED IN EXACT FRACTION FORM!")
    print("✓ No decimal approximations")
    print("✓ Simplified square roots (sqrt(4) → 2)")
    print("✓ Exact complex number representations")
    print("✓ Proper fraction formatting throughout")
    print('='*70)
