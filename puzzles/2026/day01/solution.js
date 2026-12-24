export const formatInput = input => input.toNumArray('\n');

const getTop3 = (input, reversed) => {
  const count = new Map();
  input.forEach(n => {
    count.set(n, (count.get(n) ?? 0) + 1);
  });
  return Array.from(count.entries())
    .toSorted((a, b) => (b[1] - a[1]) * (reversed ? -1 : 1))
    .slice(0, 3)
    .map(n => n[0])
    .mul();
};

export const part1 = input => getTop3(input);

export const part2 = input => getTop3(input, true);
