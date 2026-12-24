export const formatInput = input => input.toGrid();

export const part1 = input =>
  input
    .map((row, i) =>
      row
        .map((tree, j) => {
          if (tree !== '#') {
            return 0;
          }

          const maxSize = Math.min(input.height - i, input.width - j);
          let count = 0;
          for (let x = 1; x < maxSize; x += 1) {
            if (input[i][j + x] === '#' && input[i + x][j] === '#' && input[i + x][j + x] === '#') {
              count += 1;
            }
          }
          return count;
        })
        .sum(),
    )
    .sum();

export const part2 = input =>
  input
    .map((row, i) =>
      row
        .map((tree, j) => {
          if (tree !== '#') {
            return 0;
          }

          let count = 0;
          for (let x = 1; x < input.width - j; x += 1) {
            for (let y = 0; y < input.height - i; y += 1) {
              if (input[i + y][j + x] === '#' && input[i + x]?.[j - y] === '#' && input[i + y + x]?.[j + x - y] === '#') {
                count += 1;
              }
            }
          }
          return count;
        })
        .sum(),
    )
    .sum();
