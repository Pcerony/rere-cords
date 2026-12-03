import { RegistrationError } from './event-registration-core.js';
export { RegistrationError, validatePhotos, inspectPhoto, MAX_BODY_BYTES } from './event-registration-core.js';

export function isPhase2Reference(value) {
    if (typeof value !== 'string' || !/^https?:\/\/[^/\\?#]+/i.test(value) || /[\s\\]/.test(value) ||
        /^https?:\/\/[^/?#]*@/i.test(value)) return false;
    try {
        const url = new URL(value);
        return !!url.hostname && !url.username && !url.password;
    } catch { return false; }
}

export function validatePhase2Submission(input, photoCount = 0) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new RegistrationError('form');
    const field = (key, limit, multiline = false) => {
        const raw = input[key] ?? '';
        if (typeof raw !== 'string') throw new RegistrationError(key);
        const value = raw.trim();
        if ([...value].length > limit || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]|[\ud800-\udfff]/u.test(value) ||
            (!multiline && /[\r\n\t]/.test(value))) throw new RegistrationError(key);
        return value || null;
    };
    const submissionId = field('submissionId', 36)?.toLowerCase();
    if (!submissionId || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(submissionId)) throw new RegistrationError('submissionId');
    const email = field('email', 254);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RegistrationError('email');
    const authorName = field('authorName', 120);
    const submissionType = field('submissionType', 6);
    if (!['idea', 'sketch', 'link', 'work'].includes(submissionType)) throw new RegistrationError('submissionType');
    const contentText = field('contentText', 2000, true);
    const referenceUrl = field('referenceUrl', 2048);
    if (referenceUrl && !isPhase2Reference(referenceUrl)) throw new RegistrationError('referenceUrl');
    if (!Number.isInteger(photoCount) || photoCount < 0 || photoCount > 3) throw new RegistrationError('photos');
    if (!contentText && !referenceUrl && !photoCount) throw new RegistrationError('content');
    if (input.privacyAccepted !== true) throw new RegistrationError('privacyAccepted');
    return { submissionId, email, authorName, submissionType, contentText, referenceUrl, privacyAccepted: true };
}
