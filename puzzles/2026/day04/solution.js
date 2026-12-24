export const formatInput = input => input.split('\n');

const getMinLength = input =>
  input
    .map(barcode => {
      for (let i = 1; i < barcode.length; i += 1) {
        const len = Math.ceil(barcode.length / i);

        const matchingParts = Array.from(new Array(i), (_, j) => {
          const values = Array.from(new Array(len), (__, index) => barcode.at(index * i + j)).filter(value => value && value !== '?');
          return values.length === 0 || new Set(values).size === 1;
        });

        if (matchingParts.every(Boolean)) {
          return i;
        }
      }
      return barcode.length;
    })
    .sum();

export const part1 = getMinLength;

export const part2 = input => getMinLength([input.join('')]);
