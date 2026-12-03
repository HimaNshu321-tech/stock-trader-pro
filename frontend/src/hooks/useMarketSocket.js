import { useEffect, useRef, useState } from 'react';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:5000';

export function useMarketSocket({ enabled = true, onMarketTick, onOrderExecuted }) {
  const [wsConnected, setWsConnected] = useState(false);
  const socketRef = useRef(null);
  const reconnectTimerRef = useRef(null);

  const tickHandlerRef = useRef(onMarketTick);
  const orderHandlerRef = useRef(onOrderExecuted);

  useEffect(() => {
    tickHandlerRef.current = onMarketTick;
  }, [onMarketTick]);

  useEffect(() => {
    orderHandlerRef.current = onOrderExecuted;
  }, [onOrderExecuted]);

  useEffect(() => {
    if (!enabled) return;
    let isUnmounted = false;

    const connect = () => {
      if (isUnmounted) return;
      const ws = new WebSocket(WS_URL);
      socketRef.current = ws;

      ws.onopen = () => {
        if (isUnmounted) {
          ws.close();
          return;
        }
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        if (isUnmounted) return;
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'MARKET_TICK' && tickHandlerRef.current) {
            tickHandlerRef.current(msg.ticks, msg.marketClock);
          } else if (msg.type === 'ORDER_EXECUTED' && orderHandlerRef.current) {
            orderHandlerRef.current(msg.order);
          }
        } catch {
          // Ignore malformed packets
        }
      };

      ws.onclose = () => {
        if (!isUnmounted) {
          setWsConnected(false);
          reconnectTimerRef.current = setTimeout(connect, 3000);
        }
      };

      ws.onerror = () => {
        if (!isUnmounted && ws.readyState === WebSocket.OPEN) ws.close();
      };
    };

    const initTimer = setTimeout(connect, 100);

    return () => {
      isUnmounted = true;
      clearTimeout(initTimer);
      clearTimeout(reconnectTimerRef.current);
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.close();
      }
    };
  }, [enabled]);

  return { wsConnected };
}