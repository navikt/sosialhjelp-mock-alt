import React, { useSyncExternalStore } from 'react';
import { Theme } from '@navikt/ds-react';

const query = '(prefers-color-scheme: dark)';

const subscribe = (onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
};

const useSystemTheme = (): 'light' | 'dark' =>
    useSyncExternalStore(subscribe, () => (window.matchMedia(query).matches ? 'dark' : 'light'));

export const ThemedApp = ({ children }: { children: React.ReactNode }) => (
    <Theme theme={useSystemTheme()} className={'min-h-[100dvh]'}>
        {children}
    </Theme>
);
