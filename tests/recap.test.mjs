import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('root is a closed exhibition recap with a tentative next exhibition', () => {
    const html = read('index.html');
    assert.match(html, /2026\.11\.23.*2026\.11\.25/);
    assert.match(html, /2027年上半期/);
    assert.match(html, /1号館2階/);
    assert.match(html, /RERE-CORDSサロン/);
    assert.match(html, /第2期の作品募集はまだ始まっていません/);
    assert.doesNotMatch(html, /href="[^"]*(registration|reservation|submission)/);
    assert.match(html, /href="archive-2026.html"/);
    assert.match(html, /src="assets\/exhibition-day2-b5\.jpg"/);
    assert.ok(existsSync(new URL('../assets/exhibition-day2-b5.jpg', import.meta.url)));
    assert.match(html, /og:image" content="https:\/\/rerecords\.space\/assets\/exhibition-square-cover\.jpg"/);
    assert.ok(existsSync(new URL('../assets/exhibition-square-cover.jpg', import.meta.url)));
});

test('original site remains reachable as a clearly marked archive', () => {
    const html = read('archive-2026.html');
    assert.match(html, /content="noindex, follow"/);
    assert.match(html, /作品募集・作品展は終了しました/);
    assert.match(html, /href="\.\/"/);
});

test('each floating comment uses its own responsive outline', () => {
    const html = read('index.html');
    for (let n = 1; n <= 6; n += 1) {
        assert.match(html, new RegExp('<clipPath id="bubble-outline-' + n + '" clipPathUnits="objectBoundingBox">'));
        assert.ok(existsSync(new URL('../assets/bubbles/bubble-traced-' + n + '.jpg', import.meta.url)));
    }
    assert.match(html, /imgEl\.style\.clipPath = .*#bubble-outline-/);
    assert.doesNotMatch(read('recap.css'), /clip-path:\s*ellipse\(/);
});
