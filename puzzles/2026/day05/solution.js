export const formatInput = input =>
  input.split(' ').map(value => {
    const trimmed = value.slice(1, -1);
    if (trimmed === 'oct') {
      return v => Number(v).toString(8);
    }
    if (trimmed === 'bksp') {
      return v => (v.length === 1 ? '0' : v.slice(0, -1));
    }
    if (trimmed.startsWith('*')) {
      const num = +trimmed.slice(1);
      return v => `${v * num}`;
    }
    if (trimmed.startsWith('/')) {
      const num = +trimmed.slice(1);
      return v => `${Math.floor(v / num)}`;
    }
    if (trimmed.includes('->')) {
      const [a, b] = trimmed.split('->');
      return v => v.replaceAll(a, b);
    }
    const num = +trimmed;
    return v => `${v === '0' ? '' : v}${num}`;
  });

const getPermutationValues = (arr, str, depth, history = new Set()) => {
  let values = new Set();
  const h = new Set(history);
  arr.forEach((btn, index) => {
    const nextStr = btn(str);
    if (nextStr.length < 5 && !h.has(nextStr)) {
      h.add(nextStr);
      if (depth === 1) {
        values.add(+nextStr);
      } else {
        values = values.union(getPermutationValues(nextStr === str ? arr.toSpliced(index, 1) : arr, nextStr, depth - 1, h));
      }
    }
  });
  return values;
};

const findSum = (input, maxBtnsCount = Infinity) => {
  let values = new Set();
  for (let i = 1; i <= maxBtnsCount; i += 1) {
    const newValues = getPermutationValues(input, '0', i);
    if (newValues.difference(values).size === 0) {
      break;
    }
    values = values.union(newValues);
  }
  return Array.from(values).sum();
};

export const part1 = input => findSum(input, 3);

export const part2 = input => findSum(input);
