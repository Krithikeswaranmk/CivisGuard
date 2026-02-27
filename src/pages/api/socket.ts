import { Server } from "socket.io";
import type { NextApiRequest, NextApiResponse } from "next";
import type { Socket as NetSocket } from "net";
import type { Server as HTTPServer } from "http";

interface SocketServer extends HTTPServer {
    io?: Server;
}

interface SocketWithIO extends NetSocket {
    server: SocketServer;
}

interface NextApiResponseWithSocket extends NextApiResponse {
    socket: SocketWithIO;
}

export default function handler(req: NextApiRequest, res: NextApiResponseWithSocket) {
    if (res.socket.server.io) {
        console.log("Socket server already running");
        res.end();
        return;
    }

    console.log("Initializing Socket.io server...");
    const io = new Server(res.socket.server as any);
    res.socket.server.io = io;

    io.on("connection", (socket) => {
        console.log("Client connected:", socket.id);

        socket.on("privacy_score_updated", (data) => {
            console.log("Privacy score update received for user:", data.userId);
            // Broadcast to all clients (in production, use rooms for security)
            io.emit("privacy_score_updated", data);
        });

        socket.on("disconnect", () => {
            console.log("Client disconnected:", socket.id);
        });
    });

    res.end();
}
