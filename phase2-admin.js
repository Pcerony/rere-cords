import { isPhase2Reference } from './phase2-core.js';

const COPY = {
    zh: {
        status: '审核状态', all: '全部', pending: '待审核', reviewed: '已审核', refresh: '刷新', prev: '上一页', next: '下一页',
        email: '邮箱', author: '姓名', anonymous: '匿名', type: '类型', idea: '创意', sketch: '草图', link: '参考链接', work: '作品方案',
        loading: '正在读取投稿…', empty: '没有符合条件的投稿。', failed: '读取失败，请刷新重试。',
        review: '标记为已审核', undo: '标记为待审核', updateFailed: '未能确认更新，请刷新重试。',
        preview: '生成图片预览链接', open: '打开图片（5分钟内有效）', imageFailed: '无法生成预览链接，请重试。'
    },
    en: {
        status: 'Review status', all: 'All', pending: 'Pending', reviewed: 'Reviewed', refresh: 'Refresh', prev: 'Previous', next: 'Next',
        email: 'Email', author: 'Author', anonymous: 'Anonymous', type: 'Type', idea: 'Idea', sketch: 'Sketch', link: 'Reference link', work: 'Work plan',
        loading: 'Loading submissions…', empty: 'No matching submissions.', failed: 'Could not load submissions. Refresh to retry.',
        review: 'Mark reviewed', undo: 'Mark pending', updateFailed: 'Could not confirm the update. Refresh to retry.',
        preview: 'Get image preview link', open: 'Open image (valid for 5 minutes)', imageFailed: 'Could not create the preview link. Try again.'
    }
};

export function createPhase2Admin(client) {
    const get = (name) => document.getElementById('phase2-' + name);
    const dashboard = get('admin-dashboard');
    const message = get('admin-message');
    const records = get('records');
    const filter = get('filter');
    const previous = get('prev');
    const next = get('next');
    const indicator = get('page');
    const refresh = get('refresh');
    const pageSize = 25;
    let authorized = false;
    let page = 0;
    let generation = 0;
    const previewTimers = new Set();
    let copy = COPY.zh;
    const say = (key) => { message.textContent = copy[key] || ''; };
    const isCurrent = (current) => authorized && current === generation;
    const element = (tag, text, className) => {
        const node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        if (className) node.className = className;
        return node;
    };
    const button = (text, secondary = false) => {
        const node = element('button', text, secondary ? 'admin-button admin-button-secondary' : 'admin-button');
        node.type = 'button';
        return node;
    };
    const anchor = (text, href) => {
        const node = element('a', text);
        node.href = href;
        node.target = '_blank';
        node.rel = 'noopener noreferrer';
        return node;
    };
    function clear() {
        ++generation;
        clearPreviews();
        authorized = false;
        dashboard.hidden = true;
        records.replaceChildren();
        indicator.textContent = '';
        say('');
        page = 0;
        filter.value = 'all';
        previous.disabled = next.disabled = true;
    }
    function clearPreviews() {
        for (const timer of previewTimers) clearTimeout(timer);
        previewTimers.clear();
    }
    function render(record, current) {
        const article = element('article', undefined, 'registration-record');
        article.append(element('h3', record.submission_code, 'record-code'),
            element('p', copy[record.reviewed ? 'reviewed' : 'pending'], 'record-status'));
        const details = element('dl');
        for (const [label, value] of [
            [copy.email, record.email], [copy.author, record.author_name || copy.anonymous],
            [copy.type, copy[record.submission_type]]
        ]) details.append(element('dt', label), element('dd', value));
        if (isPhase2Reference(record.reference_url)) {
            const value = element('dd');
            value.append(anchor(record.reference_url, record.reference_url));
            details.append(element('dt', copy.link), value);
        }
        article.append(details);
        if (record.content_text) article.append(element('p', record.content_text, 'phase2-record-text'));
        const photos = element('div', undefined, 'record-photos');
        for (const [index, file] of (record.phase2_submission_files || []).entries()) {
            const generate = button(`${copy.preview} ${index + 1}`, true);
            generate.addEventListener('click', async () => {
                if (!isCurrent(current)) return;
                generate.disabled = true;
                try {
                    const { data, error } = await client.storage.from('phase2-submission-sketches').createSignedUrl(file.object_path, 300);
                    if (!isCurrent(current)) return;
                    if (error || !isPhase2Reference(data?.signedUrl)) throw Error('Missing preview URL');
                    const link = anchor(`${copy.open} ${index + 1}`, data.signedUrl);
                    generate.replaceWith(link);
                    link.focus();
                    const timer = setTimeout(() => {
                        previewTimers.delete(timer);
                        if (isCurrent(current)) { generate.disabled = false; link.replaceWith(generate); }
                    }, 300000);
                    previewTimers.add(timer);
                } catch {
                    if (isCurrent(current)) { say('imageFailed'); generate.disabled = false; }
                }
            });
            photos.append(generate);
        }
        if (photos.childElementCount) article.append(photos);
        const toggle = button(copy[record.reviewed ? 'undo' : 'review']);
        toggle.addEventListener('click', async () => {
            if (!isCurrent(current)) return;
            toggle.disabled = true;
            try {
                const { error } = await client.rpc('admin_set_phase2_reviewed', { p_id: record.id, p_reviewed: !record.reviewed });
                if (!isCurrent(current)) return;
                if (error) throw error;
                await load();
            } catch {
                if (isCurrent(current)) { say('updateFailed'); toggle.disabled = false; }
            }
        });
        article.append(toggle);
        return article;
    }
    async function load() {
        if (!authorized) return;
        const current = ++generation;
        clearPreviews();
        previous.disabled = next.disabled = true;
        records.replaceChildren();
        indicator.textContent = '';
        say('loading');
        try {
            let query = client.from('phase2_submissions')
                .select('id,submission_code,email,author_name,submission_type,content_text,reference_url,reviewed,created_at,phase2_submission_files(object_path)', { count: 'exact' })
                .order('created_at', { ascending: false }).order('id');
            if (filter.value !== 'all') query = query.eq('reviewed', filter.value === 'reviewed');
            const { data, error, count } = await query.range(page * pageSize, (page + 1) * pageSize - 1);
            if (!isCurrent(current)) return;
            if (error) throw error;
            const last = Math.max(0, Math.ceil(count / pageSize) - 1);
            if (page > last) { page = last; return load(); }
            records.replaceChildren(...data.map((record) => render(record, current)));
            say(data.length ? '' : 'empty');
            indicator.textContent = `${page + 1} / ${last + 1}`;
            previous.disabled = page === 0;
            next.disabled = page >= last;
        } catch { if (isCurrent(current)) say('failed'); }
    }
    filter.addEventListener('change', () => { page = 0; load(); });
    refresh.addEventListener('click', load);
    previous.addEventListener('click', () => { if (!previous.disabled) { page--; load(); } });
    next.addEventListener('click', () => { if (!next.disabled) { page++; load(); } });
    return {
        clear, load,
        setAuthorized(value) { clear(); authorized = value === true; },
        setLocale(locale) {
            copy = COPY[locale] || COPY.zh;
            dashboard.querySelector('label[for="phase2-filter"]').textContent = copy.status;
            for (const option of filter.options) option.textContent = copy[option.value];
            previous.textContent = copy.prev;
            next.textContent = copy.next;
            refresh.textContent = copy.refresh;
            if (!dashboard.hidden) load();
        }
    };
}
