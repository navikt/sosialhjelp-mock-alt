import { useSyncExternalStore } from 'react';

const query = '(prefers-color-scheme: dark)';

const subscribe = (onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
};

export const useSystemTheme = (): 'light' | 'dark' =>
    useSyncExternalStore(subscribe, () => (window.matchMedia(query).matches ? 'dark' : 'light'));
