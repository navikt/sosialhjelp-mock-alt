const PENDING_LOGIN_KEY = 'sosialhjelp-mock-alt:pending-login';
const PENDING_LOGIN_LIFETIME_MS = 60_000;

export const savePendingLogin = (fnr: string): boolean => {
    try {
        window.sessionStorage.setItem(
            PENDING_LOGIN_KEY,
            JSON.stringify({ fnr, expiresAt: Date.now() + PENDING_LOGIN_LIFETIME_MS })
        );
        return true;
    } catch {
        return false;
    }
};

export const takePendingLogin = (): string | null => {
    try {
        const stored = window.sessionStorage.getItem(PENDING_LOGIN_KEY);
        window.sessionStorage.removeItem(PENDING_LOGIN_KEY);
        if (!stored) return null;

        const pending: unknown = JSON.parse(stored);
        if (!pending || typeof pending !== 'object' || !('fnr' in pending) || !('expiresAt' in pending)) return null;

        const { fnr, expiresAt } = pending;
        const now = Date.now();
        return typeof fnr === 'string' &&
            /^\d{11}$/.test(fnr) &&
            typeof expiresAt === 'number' &&
            expiresAt > now &&
            expiresAt <= now + PENDING_LOGIN_LIFETIME_MS
            ? fnr
            : null;
    } catch {
        return null;
    }
};

export const submitMockOAuthLogin = (returnTo: string, fnr: string): void => {
    const form = document.createElement('form');
    form.method = 'post';
    form.action = returnTo;

    const username = document.createElement('input');
    username.type = 'hidden';
    username.name = 'username';
    username.value = fnr;

    const claims = document.createElement('input');
    claims.type = 'hidden';
    claims.name = 'claims';
    claims.value = JSON.stringify({ pid: fnr, acr: 'idporten-loa-high', client_id: 'default' });

    form.append(username, claims);
    document.body.appendChild(form);
    form.submit();
};
