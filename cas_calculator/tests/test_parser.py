import unittest
from fractions import Fraction

from cas_calculator.parser import parse_equation, parse_expression


class ParserTests(unittest.TestCase):
    def test_linear_equation(self) -> None:
        poly = parse_equation("2x + 3 = 11")
        self.assertEqual(poly.coeffs(), [Fraction(-8), Fraction(2)])

    def test_quadratic_expression(self) -> None:
        poly = parse_equation("x^2 - 5x + 6 = 0")
        self.assertEqual(poly.coeffs(), [Fraction(6), Fraction(-5), Fraction(1)])

    def test_parentheses_and_implicit_multiplication(self) -> None:
        poly = parse_equation("2(x + 3) = 11")
        self.assertEqual(poly.coeffs(), [Fraction(-5), Fraction(2)])

    def test_product_expression(self) -> None:
        poly = parse_equation("(x + 1)(x - 1) = 0")
        self.assertEqual(poly.coeffs(), [Fraction(-1), Fraction(0), Fraction(1)])

    def test_expression_without_equals(self) -> None:
        poly = parse_equation("x^2 + 1")
        self.assertEqual(poly.coeffs(), [Fraction(1), Fraction(0), Fraction(1)])

    def test_parse_expression_direct(self) -> None:
        poly = parse_expression("x(x - 1)")
        self.assertEqual(poly.coeffs(), [Fraction(0), Fraction(-1), Fraction(1)])

    def test_unary_minus(self) -> None:
        poly = parse_equation("-x + 4 = 0")
        self.assertEqual(poly.coeffs(), [Fraction(4), Fraction(-1)])

    def test_decimal_number(self) -> None:
        poly = parse_equation("0.5x - 1 = 0")
        self.assertEqual(poly.coeffs(), [Fraction(-1), Fraction(1, 2)])

    def test_multiple_equals_error(self) -> None:
        with self.assertRaises(ValueError):
            parse_equation("x = 1 = 0")

    def test_non_constant_division_error(self) -> None:
        with self.assertRaises(ValueError):
            parse_equation("x/(x + 1) = 0")

    def test_invalid_symbol(self) -> None:
        with self.assertRaises(ValueError):
            parse_equation("y + 1 = 0")


if __name__ == "__main__":
    unittest.main()
