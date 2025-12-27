"use client";

import { SnackbarProvider } from "notistack";
import { ReactNode } from "react";

interface ClientProvidersProps {
    children: ReactNode;
}

export function ClientProviders({ children }: ClientProvidersProps) {
    return (
        <SnackbarProvider
            maxSnack={3}
            anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
            }}
            autoHideDuration={4000}
        >
            {children}
        </SnackbarProvider>
    );
}
