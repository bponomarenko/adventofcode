export const formatInput = input => {
  const lights = new Map();
  input.split('\n').forEach(line => {
    const [s, t] = line.split('-');
    if (!lights.has(+s)) {
      lights.set(+s, []);
    }
    t.split(',')
      .map(Number)
      .forEach(value => {
        if (!lights.has(value)) {
          lights.set(value, []);
        }
        lights.get(+s).push(value);
        lights.get(value).push(+s);
      });
  });
  return lights;
};

const fillTheMatrix = lights => {
  const firstCorner = Array.from(lights.entries()).find(([, v]) => v.length === 2)[0];
  const firstCornerConns = lights.get(firstCorner);
  const placed = new Set([firstCorner, ...firstCornerConns]);
  const matrix = [[firstCorner, firstCornerConns[0]], [firstCornerConns[1]]];
  const matrixSize = Math.sqrt(lights.size);

  let row = 1;

  while (row < matrixSize) {
    const index = matrix[row].length;
    const l1 = lights.get(matrix[row - 1][index]);
    const l2 = lights.get(matrix[row][index - 1]);
    const common = l1.find(v => !placed.has(v) && l2.includes(v));

    matrix[row][index] = common;
    placed.add(common);

    if (index < matrixSize - 1) {
      if (row === 1) {
        const next = l1.find(v => !placed.has(v));
        matrix[row - 1][index + 1] = next;
        placed.add(next);
      }
    } else {
      const next = lights.get(matrix[row][0]).find(v => !placed.has(v));
      row += 1;
      if (row < matrixSize) {
        matrix[row] = [next];
        placed.add(next);
      }
    }
  }
  return matrix;
};

export const part1 = input => {
  const matrix = fillTheMatrix(input);
  const middle = Math.floor(matrix.width / 2);
  return matrix[middle][middle];
};

export const part2 = input => {
  const matrix = fillTheMatrix(input).flipGrid();
  let l1;
  let l2026;
  matrix.forEach((row, y) =>
    row.forEach((l, x) => {
      if (l === 1) {
        l1 = [x, y];
      } else if (l === 2026) {
        l2026 = [x, y];
      }
    }),
  );
  const dx = 47 - l1[0];
  const dy = 30 - l1[1];
  return `${l2026[0] + dx},${l2026[1] + dy}`;
};
