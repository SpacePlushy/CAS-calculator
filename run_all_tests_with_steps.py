#!/usr/bin/env python3
"""
Run all tests with step-by-step mathematical solutions displayed.
This script runs the complete test suite and shows all the detailed
mathematical steps for each equation type.
"""

import sys
import subprocess
import os

def run_all_tests_with_steps():
    """Run all tests and display step-by-step solutions."""
    print("🧮 CAS Calculator - Complete Test Suite with Step-by-Step Solutions")
    print("=" * 80)
    print("This will show detailed mathematical steps for all equation types:")
    print("  • Linear equations")
    print("  • Quadratic equations (rational & complex roots)")
    print("  • Cubic equations")
    print("  • Quartic equations")
    print("  • Repeated roots (multiplicity)")
    print("  • Edge cases (infinite solutions, no solution)")
    print("=" * 80)

    # Set up environment
    env = os.environ.copy()
    env['PYTHONPATH'] = '/Users/spaceplushy/Development/CAS-calculator/cas_calculator'

    # Run all tests with verbose output and steps displayed
    result = subprocess.run([
        sys.executable, '-m', 'pytest',
        'cas_calculator/tests/',
        '-v', '-s',  # verbose and show print output
    ], env=env, cwd='/Users/spaceplushy/Development/CAS-calculator')

    print("\n" + "=" * 80)
    if result.returncode == 0:
        print("✅ ALL TESTS PASSED! 🎉")
        print("All 23 tests completed successfully with step-by-step solutions displayed.")
    else:
        print(f"❌ Some tests failed (exit code: {result.returncode})")
    print("=" * 80)

    return result.returncode

if __name__ == "__main__":
    exit(run_all_tests_with_steps())
