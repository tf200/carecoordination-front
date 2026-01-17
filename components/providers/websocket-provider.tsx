"use client";

import { useEffect, useRef, useState, useCallback, ReactNode } from 'react';
import { WebSocketContext } from '@/lib/contexts/websocket-context';
import { getWsTicket } from '@/lib/services/websocket';

export function WebSocketProvider({ children }: { children: ReactNode }) {
    const [isConnected, setIsConnected] = useState(false);
    const [lastMessage, setLastMessage] = useState<MessageEvent | null>(null);
    const socketRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
    const isConnecting = useRef(false);

    const connect = useCallback(async () => {
        if (socketRef.current?.readyState === WebSocket.OPEN || isConnecting.current) return;

        // Prevent connection loop if not authenticated
        const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
        if (!token) {
            console.log('WS: No access token found, skipping connection');
            return;
        }

        isConnecting.current = true;
        try {
            const ticket = await getWsTicket();

            const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || '';
            const wsUrl = baseUrl.replace(/^http/, 'ws') + '/ws/notifications?ticket=' + ticket;

            const ws = new WebSocket(wsUrl);

            ws.onopen = () => {
                console.log('WS Connected');
                setIsConnected(true);
                isConnecting.current = false;
            };

            ws.onmessage = (event) => {
                setLastMessage(event);
            };

            ws.onclose = () => {
                console.log('WS Closed');
                setIsConnected(false);
                socketRef.current = null;
                isConnecting.current = false;

                // Reconnect after 3s
                clearTimeout(reconnectTimeoutRef.current);
                reconnectTimeoutRef.current = setTimeout(connect, 3000);
            };

            ws.onerror = (error) => {
                console.error('WS Error:', error);
                ws.close();
            };

            socketRef.current = ws;
        } catch (error) {
            console.error('WS Connection failed:', error);
            isConnecting.current = false;
            // Retry after 5s on auth failure
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = setTimeout(connect, 5000);
        }
    }, []);

    useEffect(() => {
        // Authenticated check? Assuming axios handles token.
        // If no token, getWsTicket might fail. 
        // Logic handles retry.
        connect();

        return () => {
            if (socketRef.current) {
                // Prevent reconnect on unmount
                socketRef.current.onclose = null;
                socketRef.current.close();
            }
            clearTimeout(reconnectTimeoutRef.current);
        };
    }, [connect]);

    return (
        <WebSocketContext.Provider value={{ socket: socketRef.current, isConnected, lastMessage }}>
            {children}
        </WebSocketContext.Provider>
    );
}
