import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validatePhase2Submission, inspectPhoto, validatePhotos, MAX_BODY_BYTES } from '../phase2-core.js';
import { createPhase2Handler, isValidCaptchaResult } from '../supabase/functions/phase2-submission/handler.js';
import { createPhase2Admin } from '../phase2-admin.js';
import { resolveAdminTab } from '../project-admin-core.js';
import { sendPhase2Submission } from '../phase2.js';

const origin = 'https://rerecords.space';
const payload = { submissionId: '12345678-1234-4234-8234-123456789abc', email: 'person@example.com', submissionType: 'idea', contentText: 'Reuse a record', privacyAccepted: true };
const image = () => new Blob([Uint8Array.of(255, 216, 255, 0)], { type: 'image/jpeg' });
test('Phase 2 accepts anonymous submissions but requires contact and content', () => {
    assert.equal(validatePhase2Submission(payload).authorName, null);
    assert.throws(() => validatePhase2Submission({ ...payload, email: '' }), /email/);
    assert.throws(() => validatePhase2Submission({ ...payload, contentText: '' }), /content/);
    assert.equal(validatePhase2Submission({ ...payload, contentText: '' }, 1).contentText, null);
    assert.throws(() => validatePhase2Submission({ ...payload, contentText: '🎵'.repeat(2001) }));
    assert.doesNotThrow(() => validatePhase2Submission({ ...payload, contentText: '🎵'.repeat(2000) }));
    for (const referenceUrl of ['javascript:alert(1)', 'https:example.com', 'https://a:b@example.com', 'https:///example.com']) {
        assert.throws(() => validatePhase2Submission({ ...payload, referenceUrl }), /referenceUrl/);
    }
});
test('Phase 2 rejects invalid signatures, size and photo count', async () => {
    await assert.rejects(inspectPhoto(new Blob(['not jpeg'], { type: 'image/jpeg' })), /photos/);
    assert.throws(() => validatePhotos(Array.from({ length: 4 }, image)), /photos/);
    assert.throws(() => validatePhotos([{ type: 'image/jpeg', size: 5242881 }]), /photos/);
});

function fixture({ failUpload = false, failCommit = false } = {}) {
    const stored = new Set();
    let digest;
    const handle = createPhase2Handler({
        config: { origins: [origin] },
        verifyCaptcha: async (token) => ({ success: true, hostname: 'rerecords.space', action: token }),
        storage: {
            async upload(path) {
                if (failUpload && path.endsWith('/1.jpg')) throw Error('upload');
                stored.add(path);
            },
            async remove(paths) { paths.forEach((path) => stored.delete(path)); }
        },
        repository: { async commit(input) {
            if (digest && digest !== input.digest) throw Error('conflict');
            const inserted = !digest;
            digest = input.digest;
            if (failCommit) throw Error('response lost');
            return { inserted, code: 'RRC-P2-TEST' };
        } }
    });
    return { handle, stored };
}
function post({ from = origin, token = 'phase2_submission', photos = [image()] } = {}) {
    const body = new FormData();
    body.set('payload', JSON.stringify(payload));
    body.set('captchaToken', token);
    photos.forEach((photo) => body.append('photos', photo, 'sketch.jpg'));
    return new Request(origin, { method: 'POST', headers: { origin: from }, body });
}
test('Phase 2 rejects disallowed origins and captcha actions', async () => {
    const { handle } = fixture();
    assert.equal((await handle(post({ from: 'https://other.test' }))).status, 403);
    assert.equal((await handle(post({ token: 'registration' }))).status, 403);
    assert.equal(isValidCaptchaResult({ success: true, action: 'phase2_submission', hostname: 'other.test' }, [origin]), false);
});
test('Phase 2 bounds streamed multipart bytes without Content-Length', async () => {
    const request = new Request(origin, {
        method: 'POST', duplex: 'half',
        headers: { origin, 'content-type': 'multipart/form-data; boundary=test' },
        body: new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(MAX_BODY_BYTES + 1)); controller.close(); } })
    });
    assert.equal((await fixture().handle(request)).status, 413);
});
test('Phase 2 returns the same receipt and removes only duplicate attempt files', async () => {
    const { handle, stored } = fixture();
    const first = await handle(post());
    const retry = await handle(post());
    assert.equal(first.status, 201);
    assert.equal(retry.status, 200);
    assert.deepEqual(await first.json(), await retry.json());
    assert.equal(stored.size, 1);
});
test('Phase 2 cleans up before commit but preserves uploads if commit outcome is ambiguous', async () => {
    const before = fixture({ failUpload: true });
    assert.equal((await before.handle(post({ photos: [image(), image()] }))).status, 503);
    assert.equal(before.stored.size, 0);
    const after = fixture({ failCommit: true });
    assert.equal((await after.handle(post())).status, 503);
    assert.equal(after.stored.size, 1);
});

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('Phase 2 schema separates private submissions and service-only writes', () => {
    const sql = read('supabase/migrations/202612030001_phase2_submissions.sql');
    assert.match(sql, /^begin;[\s\S]*commit;\s*$/);
    assert.match(sql, /email text not null/);
    assert.match(sql, /author_name text check/);
    assert.match(sql, /phase2-submission-sketches', false, 5242880/);
    assert.equal([...sql.matchAll(/enable row level security/g)].length, 2);
    assert.match(sql, /object_path = storage.objects.name/);
    assert.match(sql, /grant execute on function public.commit_phase2_submission\([^;]+ to service_role;/);
    assert.match(sql, /pg_advisory_xact_lock/);
});
test('Phase 2 form, languages and admin wiring ship together', async () => {
    const html = read('phase2.html');
    assert.match(html, /id="phase2-form"/);
    for (const name of ['email', 'authorName', 'submissionType', 'contentText', 'referenceUrl', 'photos', 'privacyAccepted']) assert.ok(html.includes('name="' + name + '"'));
    const { PHASE2_COPY } = await import('../phase2.js');
    for (const [, key] of html.matchAll(/data-(?:copy|alt|label)="([^"]+)"/g)) {
        for (const locale of ['ja', 'zh', 'en']) assert.ok(PHASE2_COPY[locale][key], locale + ':' + key);
    }
    const admin = read('safety-tool-admin.html');
    assert.match(admin, /id="phase2-tab"[^>]+aria-controls="phase2-admin-dashboard"/);
    assert.match(read('safety-tool-admin.js'), /phase2Admin\.setAuthorized\(access\.registrations\)/);
    assert.match(read('safety-tool-admin.js'), /phase2Admin\.clear\(\)/);
});

test('Phase 2 exposes all four submission types as native radios', () => {
    const html = read('phase2.html');
    const radios = [...html.matchAll(/<input type="radio" name="submissionType" value="([^"]+)"([^>]*)>/g)];
    assert.deepEqual(radios.map(([, value]) => value), ['idea', 'sketch', 'link', 'work']);
    assert.deepEqual(radios.filter(([, , attrs]) => /\bchecked\b/.test(attrs)).map(([, value]) => value), ['idea']);
});

test('Phase 2 browser transport requires a real receipt and sends multipart data', async () => {
    const code = 'RRC-P2-' + 'A'.repeat(32);
    const deliver = (status, result) => sendPhase2Submission('/submit', 'public', payload, [image()], 'token', async (url, request) => {
        assert.equal(url, '/submit');
        assert.equal(request.headers.apikey, 'public');
        assert.equal(request.body.get('captchaToken'), 'token');
        assert.equal(request.body.getAll('photos').length, 1);
        assert.deepEqual(JSON.parse(request.body.get('payload')), payload);
        return Response.json(result, { status });
    });
    assert.equal(await deliver(200, { ok: true, code }), code);
    assert.equal(await deliver(201, { ok: true, code }), code);
    await assert.rejects(deliver(503, { ok: true, code }));
    await assert.rejects(deliver(200, { ok: true, code: 'bad' }));
});

test('Phase 2 tab is available only to registration administrators', () => {
    assert.equal(resolveAdminTab('phase2', { registrations: true, equipment: false }), 'phase2');
    assert.equal(resolveAdminTab('phase2', { registrations: false, equipment: true }), 'equipment');
    assert.equal(resolveAdminTab('phase2', {}), null);
});

class AdminNode {
    handlers = {};
    children = [];
    value = 'all';
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = nodes; }
    addEventListener(name, handler) { this.handlers[name] = handler; }
    replaceWith(node) { this.replacement = node; }
    get childElementCount() { return this.children.length; }
}
function adminPanel(t, client) {
    const nodes = new Map();
    const get = (id) => {
        if (!nodes.has(id)) nodes.set(id, new AdminNode());
        return nodes.get(id);
    };
    globalThis.document = { getElementById: get, createElement: () => new AdminNode() };
    t.after(() => { delete globalThis.document; });
    return { panel: createPhase2Admin(client), get };
}

test('Phase 2 logout invalidates a pending list and clears private content', async (t) => {
    let queries = 0;
    let finish;
    const pending = new Promise((resolve) => { finish = resolve; });
    const query = { select: () => query, order: () => query, range: () => pending };
    const { panel, get } = adminPanel(t, { from() { queries++; return query; } });
    await panel.load();
    assert.equal(queries, 0);
    panel.setAuthorized(true);
    const loading = panel.load();
    panel.clear();
    finish({ data: [{ email: 'private@example.com' }], count: 1 });
    await loading;
    assert.equal(get('phase2-admin-dashboard').hidden, true);
    assert.equal(get('phase2-admin-message').textContent, '');
    assert.equal(get('phase2-page').textContent, '');
    assert.deepEqual(get('phase2-records').children, []);
});

test('Phase 2 logout discards an in-flight sketch URL and reviewed response', async (t) => {
    let sign;
    let review;
    const signed = new Promise((resolve) => { sign = resolve; });
    const reviewed = new Promise((resolve) => { review = resolve; });
    const record = {
        id: 'test', email: 'private@example.com', submission_type: 'sketch',
        phase2_submission_files: [{ object_path: 'test/sketch.jpg' }]
    };
    const query = { select: () => query, order: () => query, range: async () => ({ data: [record], count: 1 }) };
    let queries = 0;
    const { panel, get } = adminPanel(t, {
        from() { queries++; return query; },
        storage: { from(bucket) {
            assert.equal(bucket, 'phase2-submission-sketches');
            return { createSignedUrl(path, seconds) {
                assert.equal(path, 'test/sketch.jpg');
                assert.equal(seconds, 300);
                return signed;
            } };
        } },
        rpc(name, args) {
            assert.equal(name, 'admin_set_phase2_reviewed');
            assert.deepEqual(args, { p_id: 'test', p_reviewed: true });
            return reviewed;
        }
    });
    panel.setAuthorized(true);
    await panel.load();
    const article = get('phase2-records').children[0];
    const preview = article.children.find((child) => child.className === 'record-photos').children[0];
    const signing = preview.handlers.click();
    const updating = article.children.at(-1).handlers.click();
    panel.clear();
    sign({ data: { signedUrl: 'https://example.com/private' } });
    review({ error: null });
    await Promise.all([signing, updating]);
    assert.equal(preview.replacement, undefined);
    assert.equal(queries, 1);
    assert.deepEqual(get('phase2-records').children, []);
});
