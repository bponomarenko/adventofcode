import BinaryHeap from '../../utils/binary-heap.js';
import { getStraightAdjacent, getRelativeCoord } from '../../utils/grid.js';

export const formatInput = input => input.split('\n\n').map(row => row.toGrid());

const findShortestPath = (grid, start) => {
  const visited = new Set();
  const queue = new BinaryHeap(
    state => state.length,
    state => state.hash,
  );
  queue.push({ pos: start, length: 0, hash: start.join('-') });

  while (queue.size) {
    const state = queue.pop();
    const [sx, sy] = state.pos;
    if (grid[sy][sx] === 'S') {
      return state.length;
    }
    visited.add(state.hash);

    getStraightAdjacent(...state.pos).forEach(([x, y]) => {
      const hash = `${x}-${y}`;
      if (visited.has(hash)) {
        return;
      }
      const tile = grid[y][x];
      if (tile === '#') {
        return;
      }
      const length = state.length + 1;
      if (queue.has({ hash })) {
        const queuedItem = queue.get({ hash });
        if (length < queuedItem.length) {
          queuedItem.length = length;
          queue.reposition(queuedItem);
        }
      } else {
        queue.push({ pos: [x, y], length, hash });
      }
    });
  }
  return 0;
};

export const part1 = input =>
  input.map(grid => grid.map((row, y) => row.map((tile, x) => (tile === '@' ? findShortestPath(grid, [x, y]) : 0)).sum()).sum()).mul();

const dirs = ['n', 's', 'e', 'w'];

const findShortestGroupPath = grid => {
  const pos = [];
  grid.forEach((row, y) =>
    row.forEach((tile, x) => {
      if (tile === '@') {
        pos.push([x, y]);
      }
    }),
  );
  const visited = new Set();
  const queue = new BinaryHeap(
    state => state.length,
    state => state.hash,
  );
  queue.push({ pos, length: 0, hash: pos.join('-') });

  while (queue.size) {
    const state = queue.pop();
    if (state.pos.every(([sx, sy]) => grid[sy][sx] === 'S')) {
      return state.length;
    }
    visited.add(state.hash);

    // ['n', 's', 'e', 'w'].forEach(dir => {
    for (let dir of dirs) {
      const nextPos = state.pos.map(([x, y]) => {
        if (grid[y][x] === 'S') {
          return [x, y];
        }
        const [nx, ny] = getRelativeCoord(x, y, dir);
        if (grid[ny][nx] === '#') {
          return [x, y];
        }
        return [nx, ny];
      });
      const hash = nextPos.join('-');
      if (visited.has(hash)) {
        continue;
      }
      const length = state.length + 1;
      if (queue.has({ hash })) {
        const queuedItem = queue.get({ hash });
        if (length < queuedItem.length) {
          queuedItem.length = length;
          queue.reposition(queuedItem);
        }
      } else {
        queue.push({ pos: nextPos, length, hash });
      }
    }
  }
  return 0;
};

export const part2 = input => input.map(findShortestGroupPath);
