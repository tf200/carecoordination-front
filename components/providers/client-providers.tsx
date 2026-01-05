"use client";

import { SnackbarProvider } from "notistack";
import { ReactNode } from "react";
import { ThemeProvider } from "./theme-provider";

interface ClientProvidersProps {
    children: ReactNode;
}

export function ClientProviders({ children }: ClientProvidersProps) {
    return (
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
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
        </ThemeProvider>
    );
}
