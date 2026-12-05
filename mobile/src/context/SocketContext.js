import React, { createContext, useContext, useEffect, useState } from 'react';
import { connectSocket, disconnectSocket } from '../services/socket';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    let active = true;

    if (!user) {
      disconnectSocket();
      return undefined;
    }

    connectSocket()
      .then((instance) => {
        if (active) setSocket(instance);
      })
      .catch(() => {
        if (active) setSocket(null);
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => () => disconnectSocket(), []);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
