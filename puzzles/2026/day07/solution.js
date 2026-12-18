export const formatInput = input => input.split('\n').map(line => {
  const parts = line.split(' ');
  if (line.includes('from')) {
    return [parts[0], { rel: parts[2].split(',').map(Number), from: parts[4] }];
  }
  if (line.includes('between')) {
    return [parts[0], { between: [parts[3], parts[5]] }];
  }
  return [parts[0], { pos: parts[3].split(',').map(Number) }];
});

const getMap = entries => {
  const map = new Map();
  let arr = entries;
  let len;
  do {
    len = arr.length;
    arr = arr.filter(([name, inst]) => {
      if (inst.pos) {
        map.set(name, inst.pos);
        return false;
      }

      if (inst.rel) {
        if (map.has(inst.from)) {
          const [x, y] = map.get(inst.from);
          map.set(name, [x + inst.rel[0], y + inst.rel[1]]);
          return false;
        }
        if (map.has(name)) {
          const [x, y] = map.get(name);
          map.set(inst.from, [x - inst.rel[0], y - inst.rel[1]]);
          return false;
        }

        // const tuple = [name, inst.from];
        // const entry = arr.find(([n, { between }]) => between && tuple.every(str => str === n || between.includes(str)));
        // if (entry) console.log('boom', name, inst, entry);
      }

      if (inst.between) {
        if (map.has(name)) {
          if (map.has(inst.between[0])) {
            const [x1, y1] = map.get(inst.between[0]);
            const [x2, y2] = map.get(name);
            map.set(inst.between[1], [x2 * 2 - x1, y2 * 2 - y1]);
            return false;
          }
          if (map.has(inst.between[1])) {
            const [x1, y1] = map.get(name);
            const [x2, y2] = map.get(inst.between[1]);
            map.set(inst.between[0], [x1 * 2 - x2, y1 * 2 - y2]);
            return false;
          }
        }
        // const entry = arr.find(([n, { rel }]) => (n === name && (rel?.from === inst.between[0] || rel?.from === inst.between[1])) || (rel?.from === name && (n === inst.between[0] || n === inst.between[1])));
        // if (entry) console.log('boom', name, inst, entry);
        // const entry = arr.find(([n, { rel }]) => rel && ((n === inst.between[0] && rel.from === inst.between[1]) || (rel.from === inst.between[0] && n === inst.between[1])));
        // if (entry) console.log('boom', name, inst, entry);
        if (map.has(inst.between[0]) && map.has(inst.between[1])) {
          const [x1, y1] = map.get(inst.between[0]);
          const [x2, y2] = map.get(inst.between[1]);
          map.set(name, [x1 + (x2 - x1) / 2, y1 + (y2 - y1) / 2]);
          return false;
        }
      }
      return true;
    });

    console.log(map.size, `${arr.length}/${len}`);
  } while (arr.length < len);

  const mm = arr.filter((([name, { between }]) => between?.some(n => map.has(n))));
  const s = new Set(mm.map(([n]) => n));
  console.log(mm.map(([n, { between }]) => [n, between]));
  console.log(map.get('QDPBF'));

  return map;
};

export const part1 = input => getMap(input).get('SHOVEL');

export const part2 = input => getMap(input).get('X');
