"""Polynomial utilities for the CAS calculator.

The implementation is inspired by SymPy's approach to manipulating
polynomials (see SymPy's solving documentation retrieved via Context7),
with operations performed over fractions for exact arithmetic.
"""
from __future__ import annotations

from fractions import Fraction
from math import gcd
from typing import Iterable, List


def _to_fraction(value: Fraction | int | float) -> Fraction:
    if isinstance(value, Fraction):
        return value
    if isinstance(value, int):
        return Fraction(value, 1)
    if isinstance(value, float):
        return Fraction(str(value))
    # Accept strings representing rationals via Fraction constructor
    return Fraction(value)


def _lcm(a: int, b: int) -> int:
    if a == 0 or b == 0:
        return 0
    return abs(a * b) // gcd(a, b)


class Polynomial:
    def __init__(self, coeffs: Iterable[Fraction | int | float]):
        self._coeffs: List[Fraction] = [_to_fraction(c) for c in coeffs]
        if not self._coeffs:
            self._coeffs = [Fraction(0)]
        self._trim()

    def copy(self) -> "Polynomial":
        return Polynomial(self._coeffs)

    @staticmethod
    def zero() -> "Polynomial":
        return Polynomial([Fraction(0)])

    @staticmethod
    def one() -> "Polynomial":
        return Polynomial([Fraction(1)])

    @staticmethod
    def variable() -> "Polynomial":
        return Polynomial([Fraction(0), Fraction(1)])

    def degree(self) -> int:
        if self.is_zero():
            return -1
        return len(self._coeffs) - 1

    def leading_coefficient(self) -> Fraction:
        return self._coeffs[-1]

    def constant_term(self) -> Fraction:
        return self._coeffs[0]

    def coeffs(self) -> List[Fraction]:
        return list(self._coeffs)

    def is_zero(self) -> bool:
        return all(c == 0 for c in self._coeffs)

    def is_constant(self) -> bool:
        return len(self._coeffs) == 1

    def __add__(self, other: "Polynomial") -> "Polynomial":
        max_len = max(len(self._coeffs), len(other._coeffs))
        result = [Fraction(0)] * max_len
        for i in range(max_len):
            a = self._coeffs[i] if i < len(self._coeffs) else Fraction(0)
            b = other._coeffs[i] if i < len(other._coeffs) else Fraction(0)
            result[i] = a + b
        return Polynomial(result)

    def __sub__(self, other: "Polynomial") -> "Polynomial":
        max_len = max(len(self._coeffs), len(other._coeffs))
        result = [Fraction(0)] * max_len
        for i in range(max_len):
            a = self._coeffs[i] if i < len(self._coeffs) else Fraction(0)
            b = other._coeffs[i] if i < len(other._coeffs) else Fraction(0)
            result[i] = a - b
        return Polynomial(result)

    def __neg__(self) -> "Polynomial":
        return Polynomial([-c for c in self._coeffs])

    def __mul__(self, other: "Polynomial") -> "Polynomial":
        result = [Fraction(0)] * (len(self._coeffs) + len(other._coeffs) - 1)
        for i, a in enumerate(self._coeffs):
            for j, b in enumerate(other._coeffs):
                result[i + j] += a * b
        return Polynomial(result)

    def scale(self, scalar: Fraction | int) -> "Polynomial":
        frac = _to_fraction(scalar)
        return Polynomial([c * frac for c in self._coeffs])

    def divide_by_constant(self, scalar: Fraction | int) -> "Polynomial":
        frac = _to_fraction(scalar)
        if frac == 0:
            raise ZeroDivisionError("cannot divide polynomial by zero")
        return Polynomial([c / frac for c in self._coeffs])

    def __pow__(self, exponent: int) -> "Polynomial":
        if exponent < 0:
            raise ValueError("negative exponents are not supported for polynomials")
        result = Polynomial.one()
        base = self.copy()
        exp = exponent
        while exp:
            if exp & 1:
                result = result * base
            base = base * base
            exp >>= 1
        return result

    def evaluate(self, value: complex | Fraction | float) -> complex | Fraction:
        if isinstance(value, Fraction):
            acc = Fraction(0)
            for coeff in reversed(self._coeffs):
                acc = acc * value + coeff
            return acc
        acc = complex(0)
        for coeff in reversed(self._coeffs):
            acc = acc * complex(value) + complex(coeff)
        return acc

    def derivative(self) -> "Polynomial":
        if len(self._coeffs) == 1:
            return Polynomial.zero()
        derived = [self._coeffs[i] * i for i in range(1, len(self._coeffs))]
        return Polynomial(derived)

    def deflate(self, root: Fraction) -> "Polynomial":
        if self.degree() <= 0:
            raise ValueError("cannot deflate constant polynomial")
        r = _to_fraction(root)
        coeffs_desc = list(reversed(self._coeffs))
        new_coeffs_desc: List[Fraction] = [coeffs_desc[0]]
        for coeff in coeffs_desc[1:-1]:
            new_coeffs_desc.append(coeff + new_coeffs_desc[-1] * r)
        remainder = coeffs_desc[-1] + new_coeffs_desc[-1] * r
        if remainder != 0:
            raise ValueError("root is not an exact root of the polynomial")
        quotient = list(reversed(new_coeffs_desc))
        return Polynomial(quotient)

    def to_integer_coeffs(self) -> List[int]:
        denominators = [c.denominator for c in self._coeffs]
        lcm = 1
        for d in denominators:
            lcm = _lcm(lcm, d)
        if lcm == 0:
            lcm = 1
        ints = [int(c * lcm) for c in self._coeffs]
        # Remove common gcd to simplify
        common = 0
        for value in ints:
            common = gcd(common, abs(value))
        if common > 1:
            ints = [value // common for value in ints]
        return ints

    def __repr__(self) -> str:
        return f"Polynomial({self._coeffs!r})"

    def _trim(self) -> None:
        while len(self._coeffs) > 1 and self._coeffs[-1] == 0:
            self._coeffs.pop()


def fraction_to_string(value: Fraction) -> str:
    if value.denominator == 1:
        return str(value.numerator)
    return f"{value.numerator}/{value.denominator}"
