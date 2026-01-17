"use client";

import { createContext } from 'react';

export interface WebSocketContextType {
    socket: WebSocket | null;
    isConnected: boolean;
    lastMessage: MessageEvent | null;
}

export const WebSocketContext = createContext<WebSocketContextType | null>(null);
