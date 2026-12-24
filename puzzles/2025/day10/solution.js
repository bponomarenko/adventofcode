import BinaryHeap from '../../utils/binary-heap.js';

export const formatInput = input =>
  input.split('\n').map(line => {
    const parts = line.split(' ');
    const indicator = parts[0]
      .slice(1, -1)
      .split('')
      .reverse()
      .map(c => (c === '#' ? 1 : 0))
      .join('');
    const buttons = parts.slice(1, -1).map(btn => btn.slice(1, -1).toNumArray(','));
    const jolts = parts.at(-1).slice(1, -1).toNumArray(',');
    return { indicator: parseInt(indicator, 2), buttons, jolts };
  });

const countPresses = (input, countFn) => input.map(countFn).sum();

export const part1 = input =>
  countPresses(input, machine => {
    const buttons = machine.buttons.map(button => button.map(i => 1 << i).sum());
    const visited = new Set();
    const queue = new BinaryHeap(
      state => state.count,
      state => state.indicator,
    );
    queue.push({ indicator: 0, count: 0 });

    while (queue.size) {
      // 1. Get next state
      const state = queue.pop();

      // 2. Check if we got to the exit
      if (state.indicator === machine.indicator) {
        return state.count;
      }

      // 3. Mark it as visited
      visited.add(state.indicator);

      // 3. Find next states
      buttons.forEach(button => {
        const indicator = state.indicator ^ button;
        if (visited.has(indicator)) {
          return;
        }
        const count = state.count + 1;
        if (queue.has({ indicator })) {
          const queuedItem = queue.get({ indicator });
          if (count < queuedItem.count) {
            queuedItem.count = count;
            queue.reposition(queuedItem);
          }
        } else {
          queue.push({ indicator, count });
        }
      });
    }
    return null;
  });

const asc = (a, b) => a.length - b.length;

export const part2 = input =>
  countPresses(input, machine => {
    console.log(machine);
    const endJoltsHash = new Array(machine.jolts.length).fill(0).join('-');
    const queue = new BinaryHeap(
      state => state.count,
      state => state.hash,
    );
    const visited = new Set();
    queue.push({
      jolts: machine.jolts,
      buttons: machine.jolts
        .map((_, i) => machine.buttons.filter(btn => btn.includes(i)).map(jolts => ({ jolts, hash: jolts.join('-'), jolt: i })))
        .sort(asc),
      count: 0,
      hash: machine.jolts.join('-'),
    });

    while (queue.size) {
      // 1. Get next state
      const state = queue.pop();

      // 2. Check if we got to the exit
      if (state.hash === endJoltsHash) {
        return state.count;
      }

      // 3. Mark it as visited
      visited.add(state.hash);

      // 3. Find next states
      let isSingleBtn;
      let btn;
      let delta;

      for (let j = 0; j < state.buttons.length; j += 1) {
        const group = state.buttons[j];
        isSingleBtn = group.length === 1;
        btn = group.find(b => {
          delta = Math.min(...b.jolts.map(i => state.jolts[i]));
          return delta > 0 && (!isSingleBtn || delta >= state.jolts[b.jolt]);
        });
        if (btn) {
          break;
        }
      }

      if (!btn) {
        continue;
      }

      const buttons = state.buttons
        .map(group => group.filter(({ hash }) => hash !== btn.hash))
        .filter(group => group.length)
        .sort(asc);

      for (let inc = isSingleBtn ? delta : 0; inc <= delta; inc += 1) {
        const jolts = Array.from(state.jolts);
        if (inc > 0) {
          btn.jolts.forEach(i => {
            jolts[i] -= inc;
          });
        }

        const hash = jolts.join('-');
        if (inc > 0 && visited.has(hash)) {
          continue;
        }

        const count = state.count + inc;
        if (queue.has({ hash })) {
          const queuedItem = queue.get({ hash });
          if (count < queuedItem.count) {
            queuedItem.count = count;
            queuedItem.buttons = buttons;
            queue.reposition(queuedItem);
          }
        } else {
          queue.push({ jolts, count, hash, buttons });
        }
      }
    }
    return null;
  });
