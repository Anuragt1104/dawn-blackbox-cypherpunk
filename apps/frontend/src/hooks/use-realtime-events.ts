'use client';

import { useEffect, useRef } from 'react';
import { backendWsUrl } from '../lib/env';
import type { BroadcastEvent } from '../lib/types';

const RECONNECT_INTERVAL_MS = 5_000;

export const useRealtimeEvents = (onEvent: (event: BroadcastEvent) => void) => {
  const handlerRef = useRef(onEvent);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    handlerRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    const connect = () => {
      try {
        const socket = new WebSocket(`${backendWsUrl}/ws`);
        socketRef.current = socket;

        socket.onmessage = (message) => {
          try {
            const event = JSON.parse(message.data.toString()) as BroadcastEvent;
            handlerRef.current?.(event);
          } catch (error) {
            console.warn('Failed to parse realtime event', error);
          }
        };

        socket.onclose = () => {
          if (reconnectRef.current) {
            clearTimeout(reconnectRef.current);
          }
          reconnectRef.current = setTimeout(connect, RECONNECT_INTERVAL_MS);
        };

        socket.onerror = () => {
          socket.close();
        };
      } catch (error) {
        console.warn('Failed to establish websocket connection', error);
      }
    };

    connect();

    return () => {
      if (reconnectRef.current) {
        clearTimeout(reconnectRef.current);
      }
      socketRef.current?.close();
    };
  }, []);
};