// Rubik's Cube solver for make.fun's "Build the best Rubik's Cube solver, 6 December 2026" bounty.
//
// Strategy: Kociemba's two-phase search (cube.mjs + twophase.mjs, derived from make.fun's own
// two-phase 1.0.0 / cubejs, MIT — see NOTICE) run over six views of each cube: the three choices
// of U/D axis (identity, F->U, R->U whole-cube rotations) times the cube and its inverse, with a
// fixed node budget per view hunting strictly shorter solutions. Deterministic: budgets count
// search nodes, never the clock, so two runs write identical bytes.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { solveCube } from './solver.mjs';
import { moveName } from './cube.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const BUDGET_PER_VARIANT = 5000000;

for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const moves = solveCube(facelets, BUDGET_PER_VARIANT);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
