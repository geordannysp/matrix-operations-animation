# Agent Guide

## Goal
Small, dependency-free matrix operations web app (vanilla HTML/CSS/JS, ES modules, no build).

## Direction
Follow the HTML scaffold's broader matrix-operations direction (not the old multiplication-only visualizer README).

## v1 operations
- A + B
- A - B
- k * A (scalar multiplication)
- A * B

## Notes
- Keep UI/code simple and under ~300 total lines.
- No big CSS, no color schemes.
- Operation selection is single-choice.
- Validate dimensions (add/sub same size, A*B needs A.cols == B.rows, scalar numeric).
- Code panel shows C example code for the selected operation.
