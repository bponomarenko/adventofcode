import { getRelativeCoord } from '../../utils/grid.js';
import { BinaryHeap } from '../../utils/binary-heap.js';

export const formatInput = input => input.toGrid();

const countPrintTime = grid => grid.map((row, y) => row.map((tile, x) => {
  const factor = 1 + y + x * 1000;
  switch (tile) {
    case '|':
      return 2 * factor;
    case '-':
      return 3 * factor;
    case 'F':
      return 5 * factor;
    case '7':
      return 7 * factor;
    case 'L':
      return 11 * factor;
    case 'J':
      return 13 * factor;
    default:
      return 0;
  }
}).sum()).sum();

const dirs = ['n', 's', 'e', 'w'];
const left = new Set(['-', 'F', 'L']);
const right = new Set(['-', '7', 'J']);
const top = new Set(['|', 'F', '7']);
const bottom = new Set(['|', 'L', 'J']);

const deduceConns = (adj, withDot) => {
  const check = (opts, value) => {
    const cond = opts.has(value);
    return withDot ? cond || value === '.' : cond;
  };

  const conns = [];
  if (check(top, adj.n) && check(bottom, adj.s) && !left.has(adj.w) && !right.has(adj.e)) {
    conns.push('|');
  }
  if (check(left, adj.w) && check(right, adj.e) && !top.has(adj.n) && !bottom.has(adj.s)) {
    conns.push('-');
  }
  if (check(top, adj.n) && check(left, adj.w) && !right.has(adj.e) && !bottom.has(adj.s)) {
    conns.push('J');
  }
  if (check(top, adj.n) && check(right, adj.e) && !left.has(adj.w) && !bottom.has(adj.s)) {
    conns.push('L');
  }
  if (check(bottom, adj.s) && check(left, adj.w) && !right.has(adj.e) && !top.has(adj.n)) {
    conns.push('7');
  }
  if (check(bottom, adj.s) && check(right, adj.e) && !left.has(adj.w) && !top.has(adj.n)) {
    conns.push('F');
  }
  return conns;
};

const getAdj = (grid, x, y) => Object.fromEntries(dirs.map(dir => {
  const [xd, yd] = getRelativeCoord(x, y, dir);
  return [dir, grid[yd]?.[xd]];
}));

const partialDeduce = grid => {
  let deduced;
  do {
    deduced = false;

    for (let y = 0; y < grid.height; y += 1) {
      for (let x = 0; x < grid.width; x += 1) {
        const tile = grid[y][x];
        if (tile !== '.') {
          continue;
        }

        const adj = getAdj(grid, x, y);
        let conns = deduceConns(adj);
        if (conns.length === 0) {
          conns = deduceConns(adj, true);
        }

        if (conns.length === 1) {
          grid[y][x] = conns[0];
          deduced = true;
        }
      }
    }
  } while (deduced);
};

export const part1 = input => {
  partialDeduce(input);
  return countPrintTime(input);
};

const getNextDir = (dir, tile) => {
  switch (tile) {
    case 'F':
      return dir === 'n' ? 'e' : 's';
    case '7':
      return dir === 'n' ? 'w' : 's';
    case 'J':
      return dir === 's' ? 'w' : 'n';
    case 'L':
      return dir === 's' ? 'e' : 'n';
    default:
      return dir;
  }
};

const findLongestPath = (grid, start, finish) => {
  const visited = new Set();
  const queue = new BinaryHeap(state => state.score, state => state.hash);
  // queue.push({ pos: start, score: 0, hash: start.join('-') });

  while (queue.size) {
    // 1. Get next state
    const state = queue.pop();

    //   // 2. Check if we got to the exit
    //   if (state.pos === finish) {
    //    return state.score;
    //   }

    //   // 3. Mark it as visited
    //   visited.add(state.hash);

  //   // 3. Find next states
  //   for (...) {
  //     const newPos = ...;
  //     const hash = newPos.join('-');
  //     if (visited.has(hash)) {
  //       return;
  //     }
  //     const score = state.score + scoreChange;
  //     if (queue.has({ hash })) {
  //       const queuedItem = queue.get({ hash });
  //       if (score < queuedItem.score) {
  //         queuedItem.score = score;
  //         queue.reposition(queuedItem);
  //       }
  //     } else {
  //       queue.push({ pos: newPos, score, hash });
  //     }
  //   }
  }
  return null;
};

export const part2 = input => {
  partialDeduce(input);

  // full deduce
  const path = [{ x: 0, y: 0, dir: 'e' }];

  while (path.length) {
    const { x, y, dir } = path.at(-1);
    const [nx, ny] = getRelativeCoord(x, y, dir);
    if (nx === 0 && ny === 0) {
      if (input.every(row => row.every(t => t !== '.'))) {
        break;
      }
    } else {
      const tile = input[ny][nx];
      if (tile === '.') {
        const options = deduceConns(getAdj(input, nx, ny), true);
        if (options.length) {
          const option = options.pop();
          input[ny][nx] = option;
          path.push({ x: nx, y: ny, dir: getNextDir(dir, option), options });
          continue;
        }
      } else {
        path.push({ x: nx, y: ny, dir: getNextDir(dir, tile) });
        continue;
      }
    }

    // Do the revert
    while (path.length && !path.at(-1).options?.length) {
      const prev = path.pop();
      if (prev.options) {
        input[prev.y][prev.x] = '.';
      }
    }
    const last = path.at(-1);
    if (last) {
      const option = last.options.pop();
      input[last.y][last.x] = option;
      last.dir = getNextDir(path.at(-2).dir, option);
    }
  }
  return countPrintTime(input);
};
