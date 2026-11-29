import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WebSocketContext = createContext(null);

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

export const WebSocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [client, setClient] = useState(null);
  const subscriptionsRef = useRef(new Map());

  // Determine WebSocket base URL
  const getWsBaseUrl = () => {
    // Check if running in development (Vite dev server on localhost)
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:8080/ws';
    }
    // In production (any other hostname), use /ws on same host
    return '/ws';
  };

  useEffect(() => {
    // Create STOMP client with SockJS
    const stompClient = new Client({
      webSocketFactory: () => new SockJS(getWsBaseUrl()),
      debug: (str) => {
        console.log('[WebSocket Debug]:', str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('[WebSocket] Connected successfully');
        setIsConnected(true);
      },
      onDisconnect: () => {
        console.log('[WebSocket] Disconnected');
        setIsConnected(false);
      },
      onStompError: (frame) => {
        console.error('[WebSocket] STOMP error:', frame.headers['message']);
        console.error('[WebSocket] Error details:', frame.body);
      },
    });

    // Activate the client
    stompClient.activate();
    setClient(stompClient);

    // Cleanup on unmount
    return () => {
      if (stompClient.active) {
        console.log('[WebSocket] Deactivating client...');
        stompClient.deactivate();
      }
    };
  }, []);

  const subscribe = useCallback((destination, callback) => {
    if (!client || !isConnected) {
      console.warn('[WebSocket] Cannot subscribe: not connected');
      return null;
    }

    // Check if already subscribed
    if (subscriptionsRef.current.has(destination)) {
      console.log('[WebSocket] Already subscribed to:', destination);
      return subscriptionsRef.current.get(destination);
    }

    console.log('[WebSocket] Subscribing to:', destination);
    const subscription = client.subscribe(destination, (message) => {
      try {
        const data = JSON.parse(message.body);
        console.log('[WebSocket] Message received from', destination, ':', data);
        callback(data);
      } catch (error) {
        console.error('[WebSocket] Error parsing message:', error);
      }
    });

    subscriptionsRef.current.set(destination, subscription);
    return subscription;
  }, [client, isConnected]);

  const unsubscribe = useCallback((destination) => {
    const subscription = subscriptionsRef.current.get(destination);
    if (subscription) {
      console.log('[WebSocket] Unsubscribing from:', destination);
      subscription.unsubscribe();
      subscriptionsRef.current.delete(destination);
    }
  }, []);

  const publish = useCallback((destination, body) => {
    if (!client || !isConnected) {
      console.warn('[WebSocket] Cannot publish: not connected');
      return;
    }

    console.log('[WebSocket] Publishing to:', destination, body);
    client.publish({
      destination,
      body: JSON.stringify(body),
    });
  }, [client, isConnected]);

  const value = {
    isConnected,
    subscribe,
    unsubscribe,
    publish,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};
