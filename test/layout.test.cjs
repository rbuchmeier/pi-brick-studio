const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

test('every decimal places a stud-up piece on the existing build', () => {
  const source = ['pieces', 'layouts', 'model'].map(name =>
    readFileSync(path.join(__dirname, '../dist', name + '.js'), 'utf8')
  ).join('\n');
  const {bricks, decks, digits} = vm.runInNewContext(source +
    '\n;({ bricks: sculptureBricks, decks: [lowerDeck.grid, upperDeck.grid], digits: birthdayDigits })');

  // Track the highest surface in each stud column, including the prebuilt decks.
  const columns = new Map();
  for (const deck of decks) {
    for (let x = deck.x; x < deck.x + deck.width; x++) {
      for (let z = deck.z; z < deck.z + deck.depth; z++) {
        columns.set([x,z].join(','), {height: deck.y, studded: true});
      }
    }
  }

  assert.equal(bricks.length, digits.length);
  const epsilon = 1e-8;
  for (const [index, brick] of bricks.entries()) {
    const digit = Number(digits[index]);
    const step = 'Step ' + (index + 1) + ' (digit ' + digit + ')';
    assert.equal(brick.studs.length, digit, step);
    const bottom = brick.faces[0].points[0][1];
    const top = brick.faces[1].points[0][1];
    assert.ok(brick.faces[0].points.every(p => p[1] === bottom), step + ' has a tilted base');
    assert.ok(Math.abs(top - bottom - (digit === 0 || digit === 9 ? 1/3 : 1)) < epsilon, step);
    const cells = [];
    for (const stud of brick.studs) {
      for (const [i, [x,y,z]] of stud.base.entries()) {
        const cap = stud.top[i];
        assert.ok(y === top && cap[0] === x && cap[2] === z && cap[1] > y, step + ' has a tilted stud');
      }
      const [x,,z] = stud.base[0];
      cells.push([Math.floor(x), Math.floor(z)].join(','));
    }
    if (digit === 0) cells.push([brick.placement.x, brick.placement.z].join(','));
    assert.equal(new Set(cells).size, cells.length, step + ' has duplicate studs');
    let connected = false;
    for (const cell of cells) {
      const below = columns.get(cell);
      assert.ok(below && below.height <= bottom + epsilon, step + ' is outside a deck or blocked from above');
      if (below.studded && Math.abs(below.height - bottom) < epsilon) connected = true;
    }
    assert.ok(connected, step + ' has no supporting stud');
    for (const cell of cells) columns.set(cell, {height: top, studded: digit !== 0});
  }
});
