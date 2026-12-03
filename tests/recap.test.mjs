import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('activity wall photos declare intrinsic dimensions for uncropped mobile layout', () => {
    const wall = read('index.html').match(/<div class="event-wall">([^]*?)<\/section>/)[1];
    const images = [...wall.matchAll(/<img\b[^>]+>/g)];
    assert.equal(images.length, 8);
    for (const [image] of images) assert.match(image, /width="\d+" height="\d+"/);
    assert.match(read('recap.css'), /\.event-wall \.wall-item img\s*\{[^}]*object-fit:\s*contain/);
});

test('the concept follows the works wall and the final illustration alternates sides', () => {
    const html = read('index.html');
    assert.match(html, /photo-wall-section[^]*?<\/section>\s*<section[^>]+aria-labelledby="concept-heading"[^]*?<\/section>\s*<section[^>]+aria-labelledby="recap-heading"/);
    assert.match(html, /split-grid--media-left">\s*<img[^>]+concept-wide[^>]+>\s*<div>\s*<h2 id="concept-heading"/);
    assert.match(html, /split-grid--media-right">\s*<div class="next-body">[^]*?<\/div>\s*<img[^>]+timeline-exhibition/);
});

test('root preserves the exhibition recap and links to the Phase 2 open call', () => {
    const html = read('index.html');
    assert.match(html, /2026\.11\.23.*2026\.11\.25/);
    assert.match(html, /2027年初頭/);
    assert.match(html, /1号館展示エリア/);
    assert.match(html, /第1回 RERE-CORDS サロン/);
    assert.match(html, /href="phase2.html"/);
    assert.doesNotMatch(html, /第2期の作品募集はまだ始まっていません/);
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
