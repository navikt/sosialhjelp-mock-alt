import { Alert, Button, Heading } from '@navikt/ds-react';
import React, { useEffect, useState } from 'react';
import {
    addParams,
    erLocalhost,
    getInnsynURL,
    getRedirectParams,
    getReturnTo,
    getSoknadURL,
} from '../../utils/restUtils';
import { savePendingLogin, submitMockOAuthLogin, takePendingLogin } from '../../utils/mockOAuthLogin';
import { Link } from 'react-router-dom';
import { Knappegruppe, StyledSelect } from '../../styling/Styles';
import { usePersonListe } from '../../generated/frontend-controller/frontend-controller';

export const Login = () => {
    const [valgtFnr, setValgtFnr] = useState<string>();
    const { data: personliste } = usePersonListe();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => setValgtFnr(personliste?.[0].fnr), [personliste]);

    const [redirect, setRedirect] = useState(getSoknadURL);
    const [storageError, setStorageError] = useState(false);
    const returnTo = getReturnTo();

    useEffect(() => {
        if (returnTo) {
            const fnr = takePendingLogin();
            if (fnr && (erLocalhost() || new URL(returnTo).origin === 'https://sosiauth2.ekstern.dev.nav.no')) {
                submitMockOAuthLogin(returnTo, fnr);
            }
        }
    }, [returnTo]);

    if (!valgtFnr || !personliste) return;

    const params = getRedirectParams();

    const handleOnClick = () => {
        if (returnTo) {
            submitMockOAuthLogin(returnTo, valgtFnr);
            return;
        }

        if (!savePendingLogin(valgtFnr)) {
            setStorageError(true);
            return;
        }
        window.location.href = redirect;
    };

    return (
        <div className={'flex flex-col gap-4'}>
            <Heading level="2" size="large">
                Logg inn
            </Heading>
            <Alert variant="warning" className={'mb-2'}>
                <Heading spacing size="small" level="3">
                    DETTE ER KUN FOR TESTING!
                </Heading>
                Alt som gjøres i mock-miljø er tilgjengelig for alle. Ikke legg inn noe sensitiv informasjon!
            </Alert>
            {storageError && (
                <Alert variant="error" role="alert">
                    Nettleseren kunne ikke lagre brukervalget. Åpne tjenesten direkte og velg bruker ved innlogging.
                </Alert>
            )}
            <StyledSelect onChange={(event) => setValgtFnr(event.target.value)} label="Velg bruker" value={valgtFnr}>
                {personliste.map(({ fnr, navn }) => (
                    <option key={fnr} value={fnr}>
                        {`${navn.fornavn} ${navn.mellomnavn} ${navn.etternavn} (${fnr})`}
                    </option>
                ))}
            </StyledSelect>
            {!returnTo && (
                <StyledSelect
                    onChange={(event) => setRedirect(event.target.value)}
                    label="Velg tjeneste"
                    value={redirect}
                >
                    <option key="soknaden" value={getSoknadURL()}>
                        Søknaden
                    </option>
                    <option key="innsyn" value={getInnsynURL()}>
                        Innsyn
                    </option>
                </StyledSelect>
            )}
            <Knappegruppe>
                <Button variant="primary" onClick={() => handleOnClick()}>
                    Logg inn
                </Button>
                <Button as={Link} variant="secondary" to={'/person' + addParams(params)}>
                    Opprett bruker
                </Button>
                <Button as={Link} variant="secondary" to={'/' + addParams(params)}>
                    Gå til oversikten
                </Button>
            </Knappegruppe>
        </div>
    );
};
