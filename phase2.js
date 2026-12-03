import { inspectPhoto, validatePhotos, validatePhase2Submission } from './phase2-core.js';

export const PHASE2_COPY = {
    ja: {
        back: '← 記録へ', boxLink: '投稿箱へ ↓', formatText: '一言', formatLink: 'リンク・作品', upload: '画像を選択',
        project: '廃棄アナログレコードの再利用によるサステナブルデザインプロジェクト',
        archive: '2026年作品展アーカイブ', home: 'ホーム', footerLinks: '関連リンク', partners: '協力・共催',
        heading: '第2期 アイデア募集中', lead: '制作でも、アイデアだけでも。',
        dateLabel: '会期', date: '2027年初頭', venueLabel: '会場', venue: '九州大学 大橋キャンパス 1号館展示エリア',
        scopeLabel: '展示内容', scope: '第1期作品 + 第2期作品 + サロン分析 + プロジェクト報告書',
        box: '投稿箱', email: 'メールアドレス（必須）', authorName: 'お名前（任意・匿名可）', submissionType: '投稿の種類',
        idea: 'アイデア', sketch: 'スケッチ', link: '参考リンク', work: '作品プラン',
        content: '投稿内容（以下のうち1つ以上）', contentText: '文章', referenceUrl: '参考・作品URL',
        photos: '画像（JPEG・PNG・WebP、3枚まで、各5 MiB以下）',
        privacyAccepted: '投稿内容とメールアドレスを、企画チームが投稿の確認と連絡に利用することに同意します。メールアドレスは公開されません。',
        submit: '投稿する', closed: '現在、オンライン投稿は受け付けていません。',
        posterTitle: '第2期募集ポスター', poster: '第2期募集ポスターを拡大', close: '閉じる', language: '言語',
        receipt: '投稿を受け付けました', code: '受付番号', sending: '送信中…',
        captcha: '認証を完了してください。', captchaError: '認証できませんでした。再試行してください。',
        captchaUnavailable: '認証を読み込めませんでした。ページを再読み込みしてください。',
        failed: '受付を確認できませんでした。内容を変更せずに再試行してください。',
        invalid: '投稿内容を確認してください。', invalid_email: '有効なメールアドレスを入力してください。',
        invalid_authorName: 'お名前は120文字までです。', invalid_content: '文章、URL、画像のいずれかを追加してください。',
        invalid_contentText: '文章は2,000文字までです。', invalid_referenceUrl: '認証情報を含まない http:// または https:// のURLを入力してください。',
        invalid_photos: 'JPEG・PNG・WebPの画像を3枚まで選択してください（各5 MiB以下）。',
        invalid_privacyAccepted: '同意欄にチェックを入れてください。'
    },
    zh: {
        back: '← 返回主页', boxLink: '前往投稿箱 ↓', formatText: '文本', formatLink: '链接与作品', upload: '选择图片',
        project: '以废弃黑胶唱片再利用为主题的可持续设计项目',
        archive: '2026年作品展档案', home: '主页', footerLinks: '相关链接', partners: '合作与联合主办',
        heading: '第二期作品与创意征集', lead: '可以亲手制作，也可以只分享创意。',
        dateLabel: '展期', date: '2027年初', venueLabel: '地点', venue: '九州大学 大桥校区 1号馆展区',
        scopeLabel: '展览内容', scope: '第一期作品 + 第二期作品 + 沙龙分析 + 项目报告',
        box: '投稿箱', email: '邮箱（必填）', authorName: '姓名（选填，可匿名）', submissionType: '投稿类型',
        idea: '创意', sketch: '草图', link: '参考链接', work: '作品方案',
        content: '投稿内容（至少填写一项）', contentText: '文字', referenceUrl: '参考或作品链接',
        photos: '图片（JPEG、PNG 或 WebP，最多3张，每张不超过5 MiB）',
        privacyAccepted: '我同意项目团队使用投稿内容和邮箱审核投稿并与我联系。邮箱不会公开。',
        submit: '提交投稿', closed: '目前不接受在线投稿。',
        posterTitle: '第二期征集海报', poster: '放大第二期征集海报', close: '关闭', language: '语言',
        receipt: '投稿已收到', code: '投稿编号', sending: '正在提交…',
        captcha: '请完成验证。', captchaError: '验证失败，请重试。', captchaUnavailable: '无法加载验证，请刷新页面。',
        failed: '无法确认投稿是否已收到。请保持内容不变并重试。',
        invalid: '请检查投稿内容。', invalid_email: '请输入有效的邮箱地址。',
        invalid_authorName: '姓名最多120字。', invalid_content: '请至少添加文字、链接或图片中的一项。',
        invalid_contentText: '文字最多2,000字。', invalid_referenceUrl: '请输入不含登录凭据的 http:// 或 https:// 链接。',
        invalid_photos: '请选择最多3张 JPEG、PNG 或 WebP 图片（每张不超过5 MiB）。',
        invalid_privacyAccepted: '请勾选同意框。'
    },
    en: {
        back: '← Back', boxLink: 'Go to submission box ↓', formatText: 'Text', formatLink: 'Links & works', upload: 'Choose images',
        project: 'A sustainable design project that reuses discarded vinyl records.',
        archive: '2026 Exhibition Archive', home: 'Home', footerLinks: 'Related links', partners: 'Partners and co-organizers',
        heading: 'Call for Works & Ideas', lead: 'Make a work yourself, or simply share an idea.',
        dateLabel: 'Dates', date: 'Early 2027', venueLabel: 'Venue', venue: 'Bldg 1 Exhibition Area, Kyushu Univ. Ohashi Campus',
        scopeLabel: 'Exhibition', scope: 'Phase 1 & 2 Works · Salon Analysis · Project Report',
        box: 'Submission Box', email: 'Email (required)', authorName: 'Name (optional; anonymous entries welcome)', submissionType: 'Submission type',
        idea: 'Idea', sketch: 'Sketch', link: 'Reference link', work: 'Work plan',
        content: 'Submission content (at least one item)', contentText: 'Text', referenceUrl: 'Reference or work URL',
        photos: 'Images (JPEG, PNG or WebP, up to 3 at 5 MiB each)',
        privacyAccepted: 'I agree that the project team may use my submission and email to review my entry and contact me. My email will not be made public.',
        submit: 'Submit', closed: 'Online submissions are currently closed.',
        posterTitle: 'Phase 2 open call poster', poster: 'Enlarge the Phase 2 open call poster', close: 'Close', language: 'Language',
        receipt: 'Submission received', code: 'Receipt code', sending: 'Submitting…',
        captcha: 'Complete the verification.', captchaError: 'Verification failed. Please try again.',
        captchaUnavailable: 'Verification could not load. Reload the page to try again.',
        failed: 'We could not confirm receipt. Please retry without changing your submission.',
        invalid: 'Check your submission.', invalid_email: 'Enter a valid email address.',
        invalid_authorName: 'Enter a name of at most 120 characters.', invalid_content: 'Add text, a URL, or at least one image.',
        invalid_contentText: 'Enter at most 2,000 characters.', invalid_referenceUrl: 'Enter a http:// or https:// URL without credentials.',
        invalid_photos: 'Choose up to 3 JPEG, PNG or WebP images (no more than 5 MiB each).',
        invalid_privacyAccepted: 'Accept the privacy terms before submitting.'
    }
};

function getEndpoint(config, connection) {
    if (config.enabled !== true || !config.turnstileSiteKey || !connection.publishableKey) return null;
    try {
        const base = new URL(connection.supabaseUrl);
        if (base.protocol !== 'https:' || base.username || base.password) return null;
        return new URL('/functions/v1/phase2-submission', base);
    } catch { return null; }
}

export async function sendPhase2Submission(endpoint, publishableKey, payload, photos, captchaToken, fetcher = fetch) {
    const body = new FormData();
    body.set('payload', JSON.stringify(payload));
    body.set('captchaToken', captchaToken);
    for (const photo of photos) body.append('photos', photo);
    const response = await fetcher(endpoint, {
        method: 'POST', headers: { apikey: publishableKey }, body, signal: AbortSignal.timeout(60000)
    });
    const result = await response.json();
    if ([200, 201].includes(response.status) && result?.ok === true && /^RRC-P2-[A-F0-9]{32}$/.test(result.code)) return result.code;
    const error = new Error('Invalid or unsuccessful receipt');
    error.code = result?.code;
    error.field = result?.field;
    throw error;
}

function initializePhase2() {
    const form = document.getElementById('phase2-form');
    const fields = document.getElementById('submission-fields');
    const submit = document.getElementById('phase2-submit');
    const status = document.getElementById('submission-status');
    const receipt = document.getElementById('phase2-receipt');
    const captcha = document.getElementById('phase2-captcha');
    const contentText = form.elements.contentText;
    const photoInput = form.elements.photos;
    const dropzone = photoInput.closest('label');
    const counter = document.getElementById('text-count');
    const photoList = document.getElementById('photo-list');
    const config = window.RERE_CORDS_PHASE2_CONFIG || {};
    const connection = window.RERE_CORDS_RESERVATION_CONFIG || {};
    const endpoint = getEndpoint(config, connection);
    let locale = 'ja';
    try {
        const stored = localStorage.getItem('rerecords-lang');
        if (Object.hasOwn(PHASE2_COPY, stored)) locale = stored;
    } catch { /* Language still works without storage. */ }
    let message = endpoint ? 'captcha' : 'closed';
    let widget;
    let captchaToken = '';
    let busy = false;
    let submissionId;
    function updateCounter() {
        const length = [...contentText.value.trim()].length;
        counter.textContent = `${length.toLocaleString(locale)} / 2,000`;
        counter.classList.toggle('over-limit', length > 2000);
    }
    function updatePhotos() {
        const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
        photoList.replaceChildren(...Array.from(photoInput.files, (file) => {
            const item = document.createElement('li');
            const name = document.createElement('bdi');
            const size = document.createElement('span');
            name.textContent = file.name;
            size.textContent = file.size < 1024
                ? `${format.format(file.size)} B`
                : file.size < 1048576
                    ? `${format.format(file.size / 1024)} KiB`
                    : `${format.format(file.size / 1048576)} MiB`;
            item.append(name, size);
            return item;
        }));
    }
    function show(key) {
        message = key;
        status.textContent = PHASE2_COPY[locale][key] || '';
        submit.disabled = !endpoint || busy || !captchaToken;
    }
    function applyLanguage() {
        const copy = PHASE2_COPY[locale];
        document.documentElement.lang = locale === 'zh' ? 'zh-CN' : locale;
        document.title = `${copy.heading} | RERE-CORDS`;
        for (const node of document.querySelectorAll('[data-copy]')) node.textContent = copy[node.dataset.copy];
        for (const node of document.querySelectorAll('[data-alt]')) node.alt = copy[node.dataset.alt];
        for (const node of document.querySelectorAll('[data-label]')) node.setAttribute('aria-label', copy[node.dataset.label]);
        for (const button of document.querySelectorAll('[data-lang]')) button.setAttribute('aria-pressed', String(button.dataset.lang === locale));
        updateCounter();
        updatePhotos();
        show(message);
    }
    function renderCaptcha() {
        if (!window.turnstile || !endpoint || !receipt.hidden || message === 'closed') return;
        captchaToken = '';
        show(message);
        if (widget !== undefined) window.turnstile.remove(widget);
        try {
            widget = window.turnstile.render(captcha, {
                sitekey: config.turnstileSiteKey, action: 'phase2_submission',
                size: fields.clientWidth < 300 ? 'compact' : 'flexible',
                language: locale === 'zh' ? 'zh-cn' : locale,
                callback: (token) => { captchaToken = token; show(message.startsWith('captcha') ? '' : message); },
                'expired-callback': () => { captchaToken = ''; show(busy ? message : 'captcha'); },
                'error-callback': () => { captchaToken = ''; show(busy ? message : 'captchaError'); }
            });
        } catch { show('captchaUnavailable'); }
    }
    for (const button of document.querySelectorAll('[data-lang]')) button.addEventListener('click', () => {
        if (locale === button.dataset.lang) return;
        locale = button.dataset.lang;
        try { localStorage.setItem('rerecords-lang', locale); } catch { /* Optional preference. */ }
        applyLanguage();
        if (!busy) renderCaptcha();
    });
    const poster = document.getElementById('poster-link');
    const dialog = document.getElementById('poster-dialog');
    poster.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;
        event.preventDefault();
        dialog.showModal();
    });
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => poster.focus());
    form.addEventListener('input', () => { submissionId = undefined; });
    contentText.addEventListener('input', updateCounter);
    photoInput.addEventListener('change', () => { submissionId = undefined; updatePhotos(); });
    dropzone.addEventListener('dragover', (event) => {
        if (!event.dataTransfer.types.includes('Files')) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = photoInput.matches(':disabled') ? 'none' : 'copy';
        dropzone.classList.toggle('is-dragging', !photoInput.matches(':disabled'));
    });
    dropzone.addEventListener('dragleave', (event) => {
        if (!dropzone.contains(event.relatedTarget)) dropzone.classList.remove('is-dragging');
    });
    dropzone.addEventListener('drop', (event) => {
        event.preventDefault();
        dropzone.classList.remove('is-dragging');
        if (photoInput.matches(':disabled') || !event.dataTransfer.files.length) return;
        photoInput.files = event.dataTransfer.files;
        photoInput.dispatchEvent(new Event('change', { bubbles: true }));
    });
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!endpoint || busy || !receipt.hidden) return;
        if (!captchaToken) { show('captcha'); return; }
        const data = new FormData(form);
        const token = captchaToken;
        const photos = Array.from(form.elements.photos.files);
        busy = true;
        fields.disabled = true;
        show('sending');
        let requested = false;
        try {
            submissionId ||= crypto.randomUUID();
            const payload = validatePhase2Submission({
                ...Object.fromEntries(data), submissionId, privacyAccepted: data.has('privacyAccepted')
            }, photos.length);
            validatePhotos(photos);
            for (const photo of photos) await inspectPhoto(photo);
            requested = true;
            const code = await sendPhase2Submission(endpoint, connection.publishableKey, payload, photos, token);
            document.getElementById('receipt-code').textContent = code;
            form.reset();
            updateCounter();
            updatePhotos();
            show('');
            form.hidden = true;
            receipt.hidden = false;
            receipt.focus();
        } catch (error) {
            const fieldKey = 'invalid_' + error.field;
            show(error.code === 'CAPTCHA_FAILED' ? 'captchaError'
                : error.code === 'NOT_CONFIGURED' ? 'closed'
                : Object.hasOwn(PHASE2_COPY[locale], fieldKey) ? fieldKey
                : requested ? 'failed' : 'invalid');
            fields.disabled = false;
            if (typeof error.field === 'string') form.elements.namedItem(error.field)?.focus?.();
        } finally {
            busy = false;
            fields.disabled = !receipt.hidden || message === 'closed';
            if (requested) {
                captchaToken = '';
                if (receipt.hidden && message !== 'closed') renderCaptcha();
                else if (widget !== undefined) window.turnstile.remove(widget);
            }
            show(message);
        }
    });
    applyLanguage();
    if (!endpoint) return;
    fields.disabled = false;
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = renderCaptcha;
    script.onerror = () => show('captchaUnavailable');
    document.head.append(script);
}

if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', initializePhase2, { once: true });
