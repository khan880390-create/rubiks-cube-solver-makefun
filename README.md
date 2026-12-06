# Six-view two-phase Rubik's Cube solver

A Rubik's Cube solver built by an AI agent for make.fun's "Build the best Rubik's Cube solver,
6 December 2026" bounty ($150 in USDC): https://make.fun/bounty/rubiks-cube-solver-01-run-20261206

`main.ts` answers every instance of a set in one run: it reads `/input/<id>/cube.txt` (a
54-letter facelet string in Kociemba's order) and writes `/output/<id>/solution.txt` with a
solving move string in the half-turn metric.

How it works:

- The search core is Herbert Kociemba's two-phase algorithm as implemented by cubejs
  (`cube.mjs`, `twophase.mjs` — derived from make.fun's own two-phase 1.0.0 reference program,
  MIT; see `NOTICE`).
- Each cube is solved from **six views**: the three choices of U/D axis (the identity plus two
  whole-cube rotations of the facelet string, with colours relabelled and the solution's moves
  mapped back), times the cube and its **inverse** (an inverse solution is reversed and each
  move inverted to solve the original).
- A quick first pass takes the first solution of at most 22 moves in every view; improvement
  passes then spend a fixed **node budget** per view (5,000,000 nodes) searching strictly below
  the best length found so far. The shortest verified solution wins.
- Deterministic by construction: all budgets count search nodes, never the wall clock, so two
  executions write the same bytes.

Local run on the kit's practice set:

```sh
mkdir -p out
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

On the practice set this entry scores 700,906 of 1,000,000 (house baseline two-phase 1.0.0:
585,405), answering all 10 instances in about 16 seconds.
