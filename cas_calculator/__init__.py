"""Top-level package initializer bridging to the inner implementation package."""
from __future__ import annotations

from pathlib import Path

# Ensure the inner implementation directory is on the package search path
_inner_pkg = Path(__file__).resolve().parent / "cas_calculator"
if _inner_pkg.is_dir():
    __path__.append(str(_inner_pkg))  # type: ignore[name-defined]

# Re-export the public API defined by the inner package
from .cas_calculator import *  # noqa: F401,F403
from .cas_calculator import __all__ as _inner_all  # type: ignore[attr-defined]

__all__ = _inner_all
