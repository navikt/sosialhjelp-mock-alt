export const erLocalhost = () =>
    window.location.origin.indexOf('localhost:') > -1 || window.location.origin.indexOf('127.0.0.1:') > -1;

export const getMockAltApiURL = () =>
    erLocalhost()
        ? 'http://localhost:8989/sosialhjelp/mock-alt-api'
        : 'https://digisos.ekstern.dev.nav.no/sosialhjelp/mock-alt-api';

export const getSoknadURL = () =>
    erLocalhost()
        ? 'http://localhost:3000/sosialhjelp/soknad/informasjon'
        : 'https://digisos.ekstern.dev.nav.no/sosialhjelp/soknad/informasjon';

export const getInnsynURL = () =>
    erLocalhost()
        ? 'http://localhost:3000/sosialhjelp/innsyn'
        : 'https://digisos.ekstern.dev.nav.no/sosialhjelp/innsyn';

export const getFagsystemmockURL = () =>
    erLocalhost()
        ? 'http://localhost:3000/sosialhjelp/fagsystem-mock'
        : 'https://digisos.ekstern.dev.nav.no/sosialhjelp/fagsystem-mock';

export const getRedirectParams = (): string => {
    const returnTo = getReturnTo();
    const newQuery = new URLSearchParams();
    if (returnTo) newQuery.set('returnTo', returnTo);
    return newQuery.toString();
};

export const getReturnTo = (): string | null => {
    const returnTo = new URLSearchParams(window.location.search).get('returnTo');
    if (!returnTo) return null;

    try {
        const url = new URL(returnTo);
        const isLocalhost = ['localhost', '127.0.0.1'].includes(url.hostname) && url.protocol === 'http:';
        const isDevMockLogin = url.origin === 'https://sosiauth2.ekstern.dev.nav.no';
        return isLocalhost || isDevMockLogin ? url.href : null;
    } catch {
        return null;
    }
};

export const addParams = (params: string | null = null, firstChar: string = '?'): string => {
    const returnParams = params ?? getRedirectParams();
    return returnParams ? firstChar + returnParams : '';
};
