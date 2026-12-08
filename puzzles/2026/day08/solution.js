export const formatInput = input => {
  const [seed, start, length] = input.split('\n').map(line => line.split(': ')[1]);
  return [seed, +start, +length];
};

const getPrevPos = (pos, seed) => {
  let n = 0;
  let length = 0;
  while (length < pos) {
    n += 1;
    length = (n * n + n) / 2 + seed.length;
  }
  const prevPos = n + length - pos;
  return prevPos > seed.length ? getPrevPos(prevPos, seed) : prevPos;
};

const findPassword = (seed, start, length) => Array.from(new Array(length), (_, i) => seed[getPrevPos(start + i, seed) - 1]).join('');

export const part1 = input => findPassword(...input);

export const part2 = input => findPassword(input[0], input[1] + 100000000000000, input[2]);
