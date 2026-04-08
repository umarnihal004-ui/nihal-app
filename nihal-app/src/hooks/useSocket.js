/**
 * hooks/useSocket.js — Socket.IO connection hook
 *
 * Connects to the Flask-SocketIO server and subscribes to real-time
 * 'alert' events. Returns the alert queue and helper functions.
 */
import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL  = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const MAX_ALERTS  = 12;

export default function useSocket() {
  const socketRef            = useRef(null);
  const [alerts, setAlerts]  = useState([]);
  const [connected, setConn] = useState(false);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1500,
      reconnectionAttempts: 10,
    });

    socketRef.current = socket;

    socket.on('connect',    () => setConn(true));
    socket.on('disconnect', () => setConn(false));

    socket.on('alert', (data) => {
      setAlerts((prev) => {
        // Avoid exact duplicates within 500 ms
        const recent = prev[0];
        if (recent && recent.timestamp === data.timestamp) return prev;
        return [{ ...data, _uid: `${Date.now()}-${Math.random()}` }, ...prev].slice(0, MAX_ALERTS);
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const clearAlert = useCallback((uid) => {
    setAlerts((prev) => prev.filter((a) => a._uid !== uid));
  }, []);

  const clearAll = useCallback(() => setAlerts([]), []);

  return { alerts, connected, clearAlert, clearAll };
}
