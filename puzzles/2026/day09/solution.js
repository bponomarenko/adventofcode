import { getRelativeCoord } from '../../utils/grid.js';

export const formatInput = input => input.toGrid();

const countPrintTime = grid =>
  grid
    .map((row, y) =>
      row
        .map((tile, x) => {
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
        })
        .sum(),
    )
    .sum();

const dirs = ['n', 's', 'e', 'w'];
const left = new Set(['-', 'F', 'L']);
const right = new Set(['-', '7', 'J']);
const top = new Set(['|', 'F', '7']);
const bottom = new Set(['|', 'L', 'J']);

const deduceConns = (grid, x, y, withDot) => {
  const check = (opts, value) => {
    const cond = opts.has(value);
    return withDot ? cond || value === '.' : cond;
  };

  const adj = Object.fromEntries(
    dirs.map(dir => {
      const [xd, yd] = getRelativeCoord(x, y, dir);
      return [dir, grid[yd]?.[xd]];
    }),
  );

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

const partialDeduce = (grid, log) => {
  let deduced;
  do {
    deduced = false;

    for (let y = 0; y < grid.height; y += 1) {
      for (let x = 0; x < grid.width; x += 1) {
        const tile = grid[y][x];
        if (tile !== '.') {
          continue;
        }

        let conns = deduceConns(grid, x, y);
        if ((x === 7 && y === 0) || (x === 6 && y === 1)) log?.('A', x, y, conns);
        if (conns.length === 0) {
          conns = deduceConns(grid, x, y, true);
        }
        if ((x === 7 && y === 0) || (x === 6 && y === 1)) log?.('B', x, y, conns);

        if (conns.length === 1) {
          grid[y][x] = conns[0];
          deduced = true;
        } else if (conns.length === 0) {
          throw new Error('impossible');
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

const hasLoops = grid => {
  const visited = new Set();
  for (let y = 0; y < grid.height; y += 1) {
    for (let x = 0; x < grid.width; x += 1) {
      let tile = grid[y][x];
      if (tile === '.' || tile === '#') {
        continue;
      }

      let hash = `${x},${y}`;
      if (visited.has(hash)) {
        continue;
      }
      visited.add(hash);

      // oxlint-disable-next-line no-nested-ternary
      let dir = left.has(tile) ? 'e' : top.has(tile) ? 's' : null;
      if (!dir) {
        continue;
      }
      let [dx, dy] = [x, y];
      const path = new Set([hash]);
      while (tile !== '.' && tile !== '#') {
        [dx, dy] = getRelativeCoord(dx, dy, dir);
        hash = `${dx},${dy}`;
        if (path.has(hash)) {
          return true;
        }
        if (visited.has(hash)) {
          break;
        }
        visited.add(hash);
        path.add(hash);
        tile = grid[dy][dx];
        dir = getNextDir(dir, tile);
      }
    }
  }
  return false;
};

const secondaryPartialDeduce = grid => {
  let updated;
  do {
    if (updated) {
      partialDeduce(grid);
    }
    updated = false;

    for (let y = 0; y < grid.height; y += 1) {
      for (let x = 0; x < grid.width; x += 1) {
        const tile = grid[y][x];
        if (tile !== '.') {
          continue;
        }

        const conns = deduceConns(grid, x, y, true).filter(conn => {
          const clone = grid.map(row => Array.from(row));
          clone[y][x] = conn;
          try {
            partialDeduce(clone);
            return !hasLoops(clone);
          } catch (err) {
            return false;
          }
        });
        if (conns.length === 1) {
          grid[y][x] = conns[0];
          updated = true;
        }
      }
    }
  } while (updated);
};

export const part2 = input => {
  partialDeduce(input);
  secondaryPartialDeduce(input);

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
        const options = deduceConns(input, nx, ny, true);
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
