#!/usr/bin/env python3
"""
Test runner script for the CAS Calculator project.
Run this from the project root directory to execute all tests.
"""

import sys
import subprocess
import os

def run_tests():
    """Run the full test suite."""
    print("🧮 CAS Calculator - Running Test Suite")
    print("=" * 50)

    # Add the package directory to Python path
    env = os.environ.copy()
    env['PYTHONPATH'] = '/Users/spaceplushy/Development/CAS-calculator/cas_calculator'

    # Run pytest
    result = subprocess.run([
        sys.executable, '-m', 'pytest',
        'cas_calculator/tests/',
        '-v',  # verbose output
    ], env=env, cwd='/Users/spaceplushy/Development/CAS-calculator')

    if result.returncode == 0:
        print("\n✅ All tests passed!")
    else:
        print(f"\n❌ Some tests failed (exit code: {result.returncode})")

    return result.returncode

if __name__ == "__main__":
    exit(run_tests())
