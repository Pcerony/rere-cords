import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('cover starts on the exhibition and includes two hidden stories', () => {
    const html = readFileSync(new URL('../archive-2026.html', import.meta.url), 'utf8');
    assert.equal([...html.matchAll(/data-cover-slide(?:\s|>)/g)].length, 3);
    assert.equal([...html.matchAll(/data-cover-slide hidden/g)].length, 2);
    assert.doesNotMatch(html, /cover-controls|data-cover-toggle/);
});
