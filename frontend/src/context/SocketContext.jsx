import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      setSocket((current) => {
        current?.disconnect();
        return null;
      });
      setConnected(false);
      return undefined;
    }

    const socketInstance = io(
      `${import.meta.env.VITE_SOCKET_URL || "http://localhost:8011"}/leaderboard`,
      {
        withCredentials: true,
        // Start with polling so a transient WebSocket handshake failure
        // does not prevent Socket.IO from establishing a session.
        transports: ["polling", "websocket"],
        upgrade: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 500,
        auth: { token: localStorage.getItem("token") },
      },
    );

    socketInstance.on("connect", () => setConnected(true));
    socketInstance.on("disconnect", () => setConnected(false));
    socketInstance.on("connect_error", (error) => {
      setConnected(false);
      if (import.meta.env.DEV) {
        console.warn("[NEXORA Socket] connection error:", error?.message || error);
      }
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
      setConnected(false);
    };
  }, [isAuthenticated, user?.id]);

  const joinEventRoom = (eventId) => {
    if (socket?.connected && eventId) socket.emit("join-event", eventId);
  };

  const leaveEventRoom = (eventId) => {
    if (socket?.connected && eventId) socket.emit("leave-event", eventId);
  };

  return (
    <SocketContext.Provider
      value={{ socket, connected, joinEventRoom, leaveEventRoom }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;
