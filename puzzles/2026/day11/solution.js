export const formatInput = input =>
  input.split('\n').map(line => {
    const [, rule] = line.split(' = ');
    const [exp, cond] = rule.split(' if ');
    const isAdd = exp.includes(' + ');
    const [left, right] = exp.split(isAdd ? ' + ' : ' - ');
    const res = { add: isAdd, value: isAdd ? +right : +left };
    if (cond) {
      res.cond = { value: +cond.split(' ')[2], greater: cond.includes('>') };
    }
    return res;
  });

export const part1 = input =>
  input.reduce((acc, { value, add, cond }) => {
    if (cond) {
      const truthy = cond.greater ? acc > cond.value : acc < cond.value;
      if (!truthy) {
        return acc;
      }
    }
    return add ? acc + value : value - acc;
  }, 2026);

const sortRanges = ([a1], [a2]) => a1 - a2;
const getNum = (num, value, add) => (add ? num - value : value - num);
const satisfy = (num, cond) => (cond.greater ? num > cond.value : num < cond.value);

const addRange = (ranges, [a, b]) => {
  const range = ranges.find(([x, y]) => x - b === 1 || a - y === 1);
  if (range) {
    if (range[0] - b === 1) {
      range[0] = a;
    } else if (a - range[1] === 1) {
      range[1] = b;
    }
  } else {
    ranges.push([a, b]);
  }
};

export const part2 = input =>
  input
    .reverse()
    .reduce(
      (ranges, { value, add, cond }) => {
        let newRanges = [];
        if (cond) {
          ranges.forEach(([a, b]) => {
            let aSatisfy = satisfy(a, cond);
            let bSatisfy = satisfy(b, cond);
            if (!aSatisfy && !bSatisfy) {
              addRange(newRanges, [a, b]);
            } else if (!aSatisfy) {
              addRange(newRanges, [a, cond.value]);
            } else if (!bSatisfy) {
              addRange(newRanges, [cond.value, b]);
            }

            const aa = getNum(add ? a : b, value, add);
            const bb = getNum(add ? b : a, value, add);
            aSatisfy = satisfy(aa, cond);
            bSatisfy = satisfy(bb, cond);
            if (aSatisfy && bSatisfy) {
              addRange(newRanges, [aa, bb]);
            } else if (aSatisfy) {
              addRange(newRanges, [aa, cond.value - 1]);
            } else if (bSatisfy) {
              addRange(newRanges, [cond.value + 1, bb]);
            }
          });
        } else {
          newRanges = ranges.map(([a, b]) => [getNum(add ? a : b, value, add), getNum(add ? b : a, value, add)]);
        }
        return cond || !add ? newRanges.toSorted(sortRanges) : newRanges;
      },
      [[2026, 2026]],
    )
    .map(([a, b]) => b - a + 1)
    .sum();
