const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

test('the turning tab knight is the only icon left and also moves in background tabs', () => {
  const source = fs.readFileSync(path.join(__dirname, '../assets/js/ui.js'), 'utf8');
  const first = source.slice(0, source.indexOf('})();') + 5);
  const removed = [], icon = name => ({ remove() { removed.push(name); }, removeAttribute() {} });
  const moving = icon('moving'), icons = [icon('ico'), icon('96'), moving, icon('16')];
  let image, worker, now = 0, frame = 0;
  const window = { matchMedia: () => ({ matches: false }), Worker: true };
  vm.runInNewContext(first, {
    window, performance: { now: () => now },
    Image: function () { image = this; }, Worker: function () { worker = this; },
    document: { hidden: true, querySelector: () => moving, querySelectorAll: () => icons,
      createElement: () => ({ getContext: () => ({ clearRect() {}, drawImage() {} }), toDataURL: () => 'frame' + frame++ }) }
  });
  image.onload();
  assert.deepEqual(removed, ['ico', '96', '16']);
  worker.onmessage(); assert.equal(moving.href, 'frame0');
  now = 3520; worker.onmessage(); assert.equal(moving.href, 'frame32');
});
