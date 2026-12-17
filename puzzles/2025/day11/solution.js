export const formatInput = input => {
  const entries = input.split('\n').map(line => {
    const [name, out] = line.split(': ');
    return [name, out.split(' ')];
  });

  // reduce amount of devices by removing the ones with single output
  let index;
  do {
    index = entries.findIndex(([name, out]) => out.length === 1 && name !== 'fft' && name !== 'dac');
    if (index !== -1) {
      const [name, [out]] = entries.splice(index, 1)[0];
      entries.forEach(([, outputs]) => {
        const i = outputs.indexOf(name);
        if (i !== -1) {
          outputs[i] = out;
        }
      });
    }
  } while (index !== -1);

  return Object.fromEntries(entries);
};

export const part1 = input => {
  const queue = [{ device: 'you', path: ['you'] }];
  let count = 0;

  while (queue.length) {
    const { device, path } = queue.pop();
    if (device === 'out') {
      count += 1;
      continue;
    }

    input[device]?.forEach(out => {
      if (!path.includes(out)) {
        queue.push({ device: out, path: [...path, out] });
      }
    });
  }
  return count;
};

export const part2 = input => {
  const queue = [{ device: 'svr', path: ['svr'] }];
  let count = 0;

  while (queue.length) {
    // console.log();
    const { device, path } = queue.pop();
    if (device === 'out') {
      if (path.includes('dac') && path.includes('fft')) {
        count += 1;
      }
      continue;
    }

    input[device]?.forEach(out => {
      if (!path.includes(out)) {
        queue.push({ device: out, path: [...path, out] });
      }
    });
  }
  return count;
};
