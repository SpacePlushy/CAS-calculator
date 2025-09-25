import io
import unittest
from contextlib import redirect_stdout, redirect_stderr

from cas_calculator.cli import format_solution, run_cli
from cas_calculator.solver import SolutionResult, solve_equation_text
from cas_calculator.polynomial import Polynomial


class CLITests(unittest.TestCase):
    def test_run_cli_linear(self) -> None:
        buffer = io.StringIO()
        with redirect_stdout(buffer):
            exit_code = run_cli(["2x + 3 = 11"])
        self.assertEqual(exit_code, 0)
        output = buffer.getvalue().strip()
        self.assertIn("x = 4", output)
        print(f"\n{'='*60}")
        print("CLI LINEAR TEST OUTPUT")
        print('='*60)
        print(output)
        print('='*60)

    def test_infinite_solution_format(self) -> None:
        result = solve_equation_text("0 = 0")
        message = format_solution(result)
        self.assertIn("Infinite solutions", message)
        print(f"\n{'='*60}")
        print("TESTING INFINITE SOLUTION FORMAT")
        print('='*60)
        print(message)
        print('='*60)

    def test_step_by_step_display(self) -> None:
        """Test that step-by-step solutions are properly displayed."""
        result = solve_equation_text("x^2 - 3x + 2 = 0")
        message = format_solution(result)
        self.assertIn("STEP-BY-STEP SOLUTION", message)
        self.assertIn("Step 1:", message)
        self.assertIn("Original equation", message)
        self.assertIn("x = 1", message)
        self.assertIn("x = 2", message)
        print(f"\n{'='*60}")
        print("TESTING STEP-BY-STEP DISPLAY")
        print('='*60)
        print(message)
        print('='*60)

    def test_cli_invalid_input(self) -> None:
        buffer = io.StringIO()
        with redirect_stderr(buffer):
            with self.assertRaises(SystemExit):
                run_cli(["y + 1 = 0"])
        self.assertIn("Unsupported symbol", buffer.getvalue())

    def test_format_solution_groups_approximate_roots(self) -> None:
        result = SolutionResult(
            status="finite",
            polynomial=Polynomial.variable(),
            rational_roots=[],
            symbolic_roots=[],
            approximate_roots=[
                complex(1.0000000001, 0.0),
                complex(1.0000000002, 0.0),
                complex(0.0, 2.0),
            ],
            steps=[],
        )
        message = format_solution(result)
        approx = "\u2248"
        self.assertIn(f"x {approx} 1.000000 (multiplicity 2)", message)
        self.assertIn(f"x {approx} 2i", message)


if __name__ == "__main__":
    unittest.main()
