import { useEffect, useRef, useCallback } from "react";

export function useWebSocket(onMessage) {
  const ws = useRef(null);
  const onMessageRef = useRef(onMessage);
  const retryRef = useRef(null);
  onMessageRef.current = onMessage;

  const connect = useCallback(() => {
    try {
      const wsUrl = `ws://${window.location.hostname}:8000/ws/tasks/`;
      ws.current = new WebSocket(wsUrl);

      ws.current.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          onMessageRef.current(data);
        } catch {}
      };

      ws.current.onerror = () => {
        // fail silently — WebSocket optional, HTTP fetch still works
      };

      ws.current.onclose = () => {
        retryRef.current = setTimeout(connect, 5000);
      };
    } catch {
      // WebSocket not available — skip
    }
  }, []);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(retryRef.current);
      ws.current?.close();
    };
  }, [connect]);

  return ws;
}
