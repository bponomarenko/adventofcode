export const formatInput = input => input.split('');

const sequence = 'roygbv';

const getDistance = input => {
  let index = 0;
  return input
    .map(waypoint => {
      const nextIndex = sequence.indexOf(waypoint);
      const res = nextIndex > index ? nextIndex - index : sequence.length - index + nextIndex;
      index = nextIndex;
      return res;
    })
    .sum();
};

export const part1 = input => getDistance(input);

const sortSequence = `${sequence.slice(1)}${sequence[0]}`;

export const part2 = input => getDistance(input.toSorted((a, b) => sortSequence.indexOf(b) - sortSequence.indexOf(a)));
