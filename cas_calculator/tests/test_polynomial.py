import unittest
from fractions import Fraction

from cas_calculator.polynomial import Polynomial, fraction_to_string


class PolynomialTests(unittest.TestCase):
    def test_add_subtract_and_multiply(self) -> None:
        p = Polynomial([Fraction(1), Fraction(2)])
        q = Polynomial([Fraction(3), Fraction(4), Fraction(5)])
        self.assertEqual((p + q).coeffs(), [Fraction(4), Fraction(6), Fraction(5)])
        self.assertEqual((q - p).coeffs(), [Fraction(2), Fraction(2), Fraction(5)])
        self.assertEqual((p * q).coeffs(), [Fraction(3), Fraction(10), Fraction(13), Fraction(10)])

    def test_power_and_derivative(self) -> None:
        base = Polynomial([Fraction(1), Fraction(1)])
        cube = base ** 3
        self.assertEqual(cube.coeffs(), [Fraction(1), Fraction(3), Fraction(3), Fraction(1)])
        self.assertEqual(cube.derivative().coeffs(), [Fraction(3), Fraction(6), Fraction(3)])

    def test_scale_and_divide(self) -> None:
        poly = Polynomial([Fraction(2), Fraction(4)])
        scaled = poly.scale(3)
        self.assertEqual(scaled.coeffs(), [Fraction(6), Fraction(12)])
        divided = scaled.divide_by_constant(6)
        self.assertEqual(divided.coeffs(), [Fraction(1), Fraction(2)])
        with self.assertRaises(ZeroDivisionError):
            poly.divide_by_constant(0)

    def test_deflate_success_and_failure(self) -> None:
        poly = Polynomial([Fraction(4), Fraction(-4), Fraction(1)])
        first = poly.deflate(Fraction(2))
        self.assertEqual(first.coeffs(), [Fraction(-2), Fraction(1)])
        second = first.deflate(Fraction(2))
        self.assertEqual(second.coeffs(), [Fraction(1)])
        with self.assertRaises(ValueError):
            poly.deflate(Fraction(3))

    def test_to_integer_coeffs_and_evaluate(self) -> None:
        poly = Polynomial([Fraction(1, 6), Fraction(1, 3), Fraction(1, 2)])
        self.assertEqual(poly.to_integer_coeffs(), [1, 2, 3])
        value = poly.evaluate(Fraction(1, 2))
        self.assertEqual(value, Fraction(11, 24))

    def test_fraction_to_string(self) -> None:
        self.assertEqual(fraction_to_string(Fraction(3, 1)), "3")
        self.assertEqual(fraction_to_string(Fraction(5, 7)), "5/7")


if __name__ == "__main__":
    unittest.main()
