import { Cube, FACES, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

// ---- facelet 3D geometry for whole-cube rotations ----
const idx = (face, r, c) => FACES.indexOf(face) * 9 + r * 3 + c;
const POS = [], NOR = [];
function setFace(face, normal, posFn) {
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    POS[idx(face, r, c)] = posFn(r, c); NOR[idx(face, r, c)] = normal;
  }
}
setFace('U', [0,1,0], (r,c)=>[c-1, 1, r-1]);
setFace('D', [0,-1,0], (r,c)=>[c-1, -1, 1-r]);
setFace('F', [0,0,1], (r,c)=>[c-1, 1-r, 1]);
setFace('B', [0,0,-1], (r,c)=>[1-c, 1-r, -1]);
setFace('R', [1,0,0], (r,c)=>[1, 1-r, 1-c]);
setFace('L', [-1,0,0], (r,c)=>[-1, 1-r, c-1]);
const keyOf = (p, n) => [...p, ...n].join(',');
const LOOKUP = new Map();
for (let i = 0; i < 54; i++) LOOKUP.set(keyOf(POS[i], NOR[i]), i);
const FACE_OF_NORMAL = new Map([['0,1,0','U'],['0,-1,0','D'],['0,0,1','F'],['0,0,-1','B'],['1,0,0','R'],['-1,0,0','L']]);
const NORMAL_OF_FACE = { U:[0,1,0], D:[0,-1,0], F:[0,0,1], B:[0,0,-1], R:[1,0,0], L:[-1,0,0] };

// rotation given by images of basis vectors x,y,z
function makeRotation(ix, iy, iz) {
  const apply = (v) => [v[0]*ix[0]+v[1]*iy[0]+v[2]*iz[0], v[0]*ix[1]+v[1]*iy[1]+v[2]*iz[1], v[0]*ix[2]+v[1]*iy[2]+v[2]*iz[2]];
  return { apply };
}
const ROTATIONS = [
  makeRotation([1,0,0],[0,1,0],[0,0,1]),          // identity: U stays up
  makeRotation([1,0,0],[0,0,-1],[0,1,0]),         // F -> U
  makeRotation([0,1,0],[0,0,1],[1,0,0]),          // R -> U
];

function rotateFacelets(s, rot) {
  const out = new Array(54);
  const centerAt = {}; // face -> original color now there
  for (let i = 0; i < 54; i++) {
    const np = rot.apply(POS[i]), nn = rot.apply(NOR[i]);
    const j = LOOKUP.get(keyOf(np, nn));
    out[j] = s[i];
    if (i % 9 === 4) centerAt[FACE_OF_NORMAL.get(nn.join(','))] = s[i];
  }
  const relabel = {}; for (const f of FACES) relabel[centerAt[f]] = f;
  const str = out.map((ch) => relabel[ch]).join('');
  // move mapping: rotated-frame face f corresponds to original face centerAt[f]
  return { str, faceMap: centerAt };
}

function inverseCube(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) { inv.cp[c.cp[i]] = i; inv.co[c.cp[i]] = (3 - c.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { inv.ep[c.ep[i]] = i; inv.eo[c.ep[i]] = c.eo[i]; }
  return inv;
}
const invMove = (m) => { const f = ((m / 3) | 0) * 3, p = m % 3; return f + (p === 0 ? 2 : p === 1 ? 1 : 0); };
const invertSolution = (moves) => moves.slice().reverse().map(invMove);
const remapMoves = (moves, faceMap) => moves.map((m) => {
  const f = FACES[(m / 3) | 0], p = m % 3;
  return FACES.indexOf(faceMap[f]) * 3 + p;
});

export function solveCube(facelets, budgetPerVariant) {
  initTables();
  let best = null;
  const consider = (moves) => { if (moves && (!best || moves.length < best.length)) best = moves; };
  const variants = [];
  for (const rot of ROTATIONS) {
    const { str, faceMap } = rotateFacelets(facelets, rot);
    const cube = Cube.fromFacelets(str);
    variants.push({ cube, back: (m) => remapMoves(m, faceMap), inv: false });
    variants.push({ cube: inverseCube(cube), back: (m) => remapMoves(invertSolution(m), faceMap), inv: true });
  }
  // quick first pass: first solution <=22 in every variant
  for (const v of variants) {
    const { moves } = solve(v.cube, { maxLength: 22, first: true });
    if (moves) consider(v.back(moves));
  }
  // improvement passes with node budgets, searching strictly below best
  for (const v of variants) {
    if (!best || best.length <= 14) break;
    const { moves } = solve(v.cube, { maxLength: best.length - 1, nodes: budgetPerVariant });
    if (moves) consider(v.back(moves));
  }
  return best;
}

export { moveName };
