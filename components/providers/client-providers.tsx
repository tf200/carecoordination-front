"use client";

import { SnackbarProvider } from "notistack";
import { ReactNode } from "react";
import { ThemeProvider } from "./theme-provider";
import { WebSocketProvider } from "./websocket-provider";

interface ClientProvidersProps {
    children: ReactNode;
}

export function ClientProviders({ children }: ClientProvidersProps) {
    return (
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
            <WebSocketProvider>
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
            </WebSocketProvider>
        </ThemeProvider>
    );
}
