"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

interface SocketContextType {
    socket: Socket | null;
    isConnected: boolean;
}

export const SocketContext = createContext<SocketContextType>({
    socket: null,
    isConnected: false,
});

export const useSocket = () => useContext(SocketContext);

export default function SocketProvider({ children }: { children: React.ReactNode }) {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        // Initialize socket server if using Next.js API fallback
        fetch("/api/socket").catch(err => console.error("Socket Wake Error:", err));

        const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000";
        const socketInstance = io(socketUrl, {
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
            autoConnect: true,
        });

        socketInstance.on("connect", () => setIsConnected(true));
        socketInstance.on("disconnect", () => setIsConnected(false));
        socketInstance.on("connect_error", (error) => {
            // Silencing to console.warn to prevent intrusive Turbopack error overlays
            // since the socket server is not yet implemented or reachable.
            console.warn("Socket Connection Error (Telemetry Degraded):", error.message);
            setIsConnected(false);
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
        };
    }, []);

    return (
        <SocketContext.Provider value={{ socket, isConnected }}>
            {children}
        </SocketContext.Provider>
    );
}
