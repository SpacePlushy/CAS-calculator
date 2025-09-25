import unittest
from fractions import Fraction

from cas_calculator.solver import SolutionResult, solve_equation_text
from cas_calculator.cli import format_solution


class SolverTests(unittest.TestCase):
    def display_steps(self, equation: str, result: SolutionResult) -> None:
        """Display the step-by-step solution for a test case."""
        print(f"\n{'='*60}")
        print(f"TESTING: {equation}")
        print('='*60)
        formatted = format_solution(result)
        print(formatted)
        print('='*60)

    def test_linear_solution(self) -> None:
        result = solve_equation_text("2x + 3 = 11")
        self.assertEqual(result.status, "finite")
        self.assertEqual(result.rational_roots, [Fraction(4)])
        self.assertFalse(result.symbolic_roots)
        self.assertFalse(result.approximate_roots)
        self.display_steps("2x + 3 = 11", result)

    def test_quadratic_rational_roots(self) -> None:
        result = solve_equation_text("x^2 - 5x + 6 = 0")
        self.assertCountEqual(result.rational_roots, [Fraction(2), Fraction(3)])
        self.assertFalse(result.symbolic_roots)
        self.display_steps("x^2 - 5x + 6 = 0", result)

    def test_quadratic_complex_roots(self) -> None:
        result = solve_equation_text("x^2 + 1 = 0")
        self.assertEqual(result.status, "finite")
        self.assertFalse(result.rational_roots)
        self.assertEqual(len(result.symbolic_roots), 2)
        # Check that expressions contain the simplified form 2 * i
        expressions = [root.expression for root in result.symbolic_roots]
        self.assertTrue("(0 + 2 * i) / 2" in expressions or "(0 - 2 * i) / 2" in expressions)
        for root in result.symbolic_roots:
            self.assertIsNotNone(root.approximation)
            self.assertAlmostEqual(abs(root.approximation), 1.0, places=5)
        self.display_steps("x^2 + 1 = 0", result)

    def test_cubic_mixed_roots(self) -> None:
        result = solve_equation_text("x^3 - 1 = 0")
        self.assertIn(Fraction(1), result.rational_roots)
        self.assertEqual(len(result.symbolic_roots), 2)
        for root in result.symbolic_roots:
            self.assertIsNotNone(root.approximation)
            self.assertAlmostEqual(abs(root.approximation), 1.0, places=5)
        self.display_steps("x^3 - 1 = 0", result)

    def test_infinite_solutions(self) -> None:
        result = solve_equation_text("0 = 0")
        self.assertEqual(result.status, "all_reals")
        self.display_steps("0 = 0", result)

    def test_no_solution(self) -> None:
        result = solve_equation_text("1 = 0")
        self.assertEqual(result.status, "no_solution")
        self.display_steps("1 = 0", result)

    def test_repeated_root(self) -> None:
        result = solve_equation_text("x^2 - 2x + 1 = 0")
        self.assertEqual(result.rational_roots, [Fraction(1), Fraction(1)])
        self.display_steps("x^2 - 2x + 1 = 0", result)

    def test_quartic_numeric(self) -> None:
        result = solve_equation_text("x^4 - 5x^2 + 6 = 0")
        self.assertEqual(result.status, "finite")
        self.assertFalse(result.rational_roots)
        self.assertGreaterEqual(len(result.approximate_roots), 4)
        near_sqrt2 = sum(
            1 for root in result.approximate_roots if abs(abs(root) - 2 ** 0.5) < 1e-3
        )
        near_sqrt3 = sum(
            1 for root in result.approximate_roots if abs(abs(root) - 3 ** 0.5) < 1e-3
        )
        self.assertGreaterEqual(near_sqrt2, 2)
        self.assertGreaterEqual(near_sqrt3, 2)
        self.display_steps("x^4 - 5x^2 + 6 = 0", result)

    def test_decimal_coefficients(self) -> None:
        result = solve_equation_text("0.5x - 1 = 0")
        self.assertEqual(result.rational_roots, [Fraction(2)])
        self.display_steps("0.5x - 1 = 0", result)

    def test_triple_root(self) -> None:
        result = solve_equation_text("(x - 2)^3 = 0")
        self.assertEqual(result.rational_roots, [Fraction(2), Fraction(2), Fraction(2)])
        self.display_steps("(x - 2)^3 = 0", result)


if __name__ == "__main__":
    unittest.main()
