# Agents

## Overview
This repository centres on a computer algebra system (CAS) calculator and assumes a few supporting actors when automating work with it.

## Solver Agent
- Uses the `cas_calculator` package to parse input equations and produce exact or approximate solutions.
- Surfaces the step-by-step reasoning exposed by `solver.py` so users can follow each transformation.

## CLI Agent
- Wraps the solver in a command-line experience via `cas_calculator/cli.py`.
- Validates user input and renders formatted solution summaries including multiplicities and symbolic forms.

## Quality Agent
- Exercises `tests/` to keep parsing and solving behaviour stable.
- Pays attention to rational root extraction, quadratic handling, and Durand-Kerner approximations.
