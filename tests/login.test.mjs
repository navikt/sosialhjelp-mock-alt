import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { savePendingLogin, submitMockOAuthLogin, takePendingLogin } from '../src/utils/mockOAuthLogin.ts';
import { addParams, getRedirectParams, getReturnTo } from '../src/utils/restUtils.ts';

const fnr = '00000000000';
const key = 'sosialhjelp-mock-alt:pending-login';

function makeStorage() {
    const values = new Map();
    return {
        getItem: (name) => values.get(name) ?? null,
        setItem: (name, value) => values.set(name, value),
        removeItem: (name) => values.delete(name),
    };
}

afterEach(() => {
    delete globalThis.window;
    delete globalThis.document;
});

test('a pending login is consumed once', () => {
    globalThis.window = { sessionStorage: makeStorage() };

    assert.equal(savePendingLogin(fnr), true);
    assert.equal(takePendingLogin(), fnr);
    assert.equal(takePendingLogin(), null);
});

test('expired, malformed and invalid pending logins are discarded', () => {
    const sessionStorage = makeStorage();
    globalThis.window = { sessionStorage };
    const invalidValues = [
        '{',
        JSON.stringify({ fnr, expiresAt: Date.now() - 1 }),
        JSON.stringify({ fnr, expiresAt: Date.now() + 120_000 }),
        JSON.stringify({ fnr: 'not-an-ident', expiresAt: Date.now() + 30_000 }),
    ];

    for (const value of invalidValues) {
        sessionStorage.setItem(key, value);
        assert.equal(takePendingLogin(), null);
        assert.equal(sessionStorage.getItem(key), null);
    }
});

test('unavailable storage does not start or complete a pending login', () => {
    globalThis.window = {
        get sessionStorage() {
            throw new Error('Storage unavailable');
        },
    };
    assert.equal(savePendingLogin(fnr), false);
    assert.equal(takePendingLogin(), null);
});

test('a pending login is not used if it cannot be removed', () => {
    globalThis.window = {
        sessionStorage: {
            getItem: () => JSON.stringify({ fnr, expiresAt: Date.now() + 30_000 }),
            removeItem: () => {
                throw new Error('Storage unavailable');
            },
        },
    };
    assert.equal(takePendingLogin(), null);
});

test('only an allowed returnTo is preserved in navigation', () => {
    const allowed = 'https://sosiauth2.ekstern.dev.nav.no/default/login?state=123';
    globalThis.window = {
        location: { search: `?returnTo=${encodeURIComponent(allowed)}&redirect=https://example.com` },
    };
    assert.equal(getReturnTo(), allowed);
    assert.equal(addParams(getRedirectParams()), `?returnTo=${encodeURIComponent(allowed)}`);
    assert.equal(addParams(getRedirectParams(), '&'), `&returnTo=${encodeURIComponent(allowed)}`);

    window.location.search = '?returnTo=https%3A%2F%2Fexample.com%2Flogin&redirect=https%3A%2F%2Fexample.com';
    assert.equal(getReturnTo(), null);
    assert.equal(getRedirectParams(), '');
    assert.equal(addParams(''), '');
});

test('local returnTo URLs are allowed but insecure or malformed remote URLs are rejected', () => {
    globalThis.window = { location: { search: '' } };
    for (const url of ['http://localhost:8080/login', 'http://127.0.0.1:8080/login']) {
        window.location.search = `?returnTo=${encodeURIComponent(url)}`;
        assert.equal(getReturnTo(), url);
    }
    for (const url of [
        'http://sosiauth2.ekstern.dev.nav.no/login',
        'https://sosiauth2.ekstern.dev.nav.no.evil.test/login',
        'invalid',
    ]) {
        window.location.search = `?returnTo=${encodeURIComponent(url)}`;
        assert.equal(getReturnTo(), null);
    }
});

test('login submits the selected user and expected claims to returnTo', () => {
    const elements = [];
    let submitted = false;
    const form = {
        append: (...inputs) => elements.push(...inputs),
        submit: () => {
            submitted = true;
        },
    };
    globalThis.document = {
        createElement: (tag) => (tag === 'form' ? form : {}),
        body: { appendChild: (element) => assert.equal(element, form) },
    };

    submitMockOAuthLogin('https://sosiauth2.ekstern.dev.nav.no/default/login', fnr);

    assert.equal(submitted, true);
    assert.equal(form.method, 'post');
    assert.equal(form.action, 'https://sosiauth2.ekstern.dev.nav.no/default/login');
    assert.deepEqual(elements[0], { type: 'hidden', name: 'username', value: fnr });
    assert.deepEqual(JSON.parse(elements[1].value), { pid: fnr, acr: 'idporten-loa-high', client_id: 'default' });
});
