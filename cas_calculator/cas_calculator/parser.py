"""Expression parser for the CAS calculator.

The parsing strategy mirrors the operator precedence used by SymPy's
polynomial solver examples (see Context7 snippets on solving
polynomials) but is implemented from scratch without external
dependencies.
"""
from __future__ import annotations

from dataclasses import dataclass
from fractions import Fraction
from typing import Iterable, List, Optional

from .polynomial import Polynomial


@dataclass
class Token:
    type: str
    value: str


_VALID_FACTOR_STARTS = {"NUMBER", "VARIABLE", "LPAREN"}


def tokenize(expression: str) -> List[Token]:
    tokens: List[Token] = []
    i = 0
    length = len(expression)
    while i < length:
        ch = expression[i]
        if ch.isspace():
            i += 1
            continue
        if ch.isdigit() or (ch == "." and i + 1 < length and expression[i + 1].isdigit()):
            start = i
            has_decimal = ch == "."
            i += 1
            while i < length and (expression[i].isdigit() or (expression[i] == "." and not has_decimal)):
                if expression[i] == ".":
                    has_decimal = True
                i += 1
            tokens.append(Token("NUMBER", expression[start:i]))
            continue
        if ch.isalpha():
            start = i
            while i < length and expression[i].isalpha():
                i += 1
            name = expression[start:i].lower()
            if name != "x":
                raise ValueError(f"Unsupported symbol '{name}'")
            tokens.append(Token("VARIABLE", "x"))
            continue
        if ch == "*":
            if i + 1 < length and expression[i + 1] == "*":
                tokens.append(Token("POW", "**"))
                i += 2
            else:
                tokens.append(Token("MUL", "*"))
                i += 1
            continue
        if ch == "^":
            tokens.append(Token("POW", "^"))
            i += 1
            continue
        if ch == "+":
            tokens.append(Token("PLUS", "+"))
            i += 1
            continue
        if ch == "-":
            tokens.append(Token("MINUS", "-"))
            i += 1
            continue
        if ch == "/":
            tokens.append(Token("DIV", "/"))
            i += 1
            continue
        if ch == "(":
            tokens.append(Token("LPAREN", "("))
            i += 1
            continue
        if ch == ")":
            tokens.append(Token("RPAREN", ")"))
            i += 1
            continue
        if ch == "=":
            tokens.append(Token("EQUALS", "="))
            i += 1
            continue
        raise ValueError(f"Unexpected character '{ch}' in expression")
    return tokens


class Parser:
    def __init__(self, tokens: Iterable[Token]):
        self.tokens = list(tokens)
        self.position = 0

    def parse(self) -> Polynomial:
        result = self.parse_expression()
        if self._peek() is not None:
            raise ValueError("Unexpected token after complete expression")
        return result

    def parse_expression(self) -> Polynomial:
        node = self.parse_term()
        while True:
            tok = self._peek()
            if tok and tok.type in {"PLUS", "MINUS"}:
                self._advance()
                rhs = self.parse_term()
                if tok.type == "PLUS":
                    node = node + rhs
                else:
                    node = node - rhs
            else:
                break
        return node

    def parse_term(self) -> Polynomial:
        node = self.parse_factor()
        while True:
            tok = self._peek()
            if tok and tok.type in {"MUL", "DIV"}:
                self._advance()
                rhs = self.parse_factor()
                if tok.type == "MUL":
                    node = node * rhs
                else:
                    if not rhs.is_constant():
                        raise ValueError("Division only supported by constants")
                    node = node.divide_by_constant(rhs.constant_term())
                continue
            if tok and self._starts_factor(tok):
                rhs = self.parse_factor()
                node = node * rhs
                continue
            break
        return node

    def parse_factor(self) -> Polynomial:
        tok = self._peek()
        if tok and tok.type == "PLUS":
            self._advance()
            return self.parse_factor()
        if tok and tok.type == "MINUS":
            self._advance()
            return Polynomial.zero() - self.parse_factor()
        return self.parse_power()

    def parse_power(self) -> Polynomial:
        base = self.parse_atom()
        tok = self._peek()
        if tok and tok.type == "POW":
            self._advance()
            exponent_poly = self.parse_factor()
            if not exponent_poly.is_constant():
                raise ValueError("Exponent must be a non-negative integer")
            exponent = exponent_poly.constant_term()
            if exponent.denominator != 1 or exponent < 0:
                raise ValueError("Exponent must be a non-negative integer")
            return base ** int(exponent)
        return base

    def parse_atom(self) -> Polynomial:
        tok = self._peek()
        if tok is None:
            raise ValueError("Unexpected end of expression")
        if tok.type == "NUMBER":
            self._advance()
            return Polynomial([Fraction(tok.value)])
        if tok.type == "VARIABLE":
            self._advance()
            return Polynomial.variable()
        if tok.type == "LPAREN":
            self._advance()
            expr = self.parse_expression()
            if not self._peek() or self._peek().type != "RPAREN":
                raise ValueError("Missing closing parenthesis")
            self._advance()
            return expr
        raise ValueError(f"Unexpected token '{tok.value}'")

    def _peek(self) -> Optional[Token]:
        if self.position < len(self.tokens):
            return self.tokens[self.position]
        return None

    def _advance(self) -> Optional[Token]:
        tok = self._peek()
        if tok is not None:
            self.position += 1
        return tok

    @staticmethod
    def _starts_factor(token: Token) -> bool:
        return token.type in _VALID_FACTOR_STARTS


def parse_tokens(tokens: Iterable[Token]) -> Polynomial:
    tokens_list = list(tokens)
    if not tokens_list:
        return Polynomial.zero()
    parser = Parser(tokens_list)
    return parser.parse()


def parse_equation(equation: str) -> Polynomial:
    tokens = tokenize(equation)
    equals_positions = [i for i, tok in enumerate(tokens) if tok.type == "EQUALS"]
    if len(equals_positions) > 1:
        raise ValueError("Equations with more than one '=' are not supported")
    if equals_positions:
        eq_index = equals_positions[0]
        left_tokens = tokens[:eq_index]
        right_tokens = tokens[eq_index + 1 :]
        if not left_tokens:
            raise ValueError("Left-hand side of the equation is empty")
        left = parse_tokens(left_tokens)
        right = parse_tokens(right_tokens)
    else:
        left = parse_tokens(tokens)
        right = Polynomial.zero()
    return left - right


def parse_expression(expression: str) -> Polynomial:
    return parse_tokens(tokenize(expression))
