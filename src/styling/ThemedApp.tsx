import React from 'react';
import { Theme } from '@navikt/ds-react';
import { useSystemTheme } from './useSystemTheme';

export const ThemedApp = ({ children }: { children: React.ReactNode }) => (
    <Theme theme={useSystemTheme()} className={'min-h-[100dvh]'}>
        {children}
    </Theme>
);
