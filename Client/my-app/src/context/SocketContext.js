import React, { createContext } from 'react';
import io from 'socket.io-client';

// Khởi tạo kết nối socket đến server
const socket = io('http://localhost:5001');
const SocketContext = createContext(socket);

export const SocketProvider = ({ children }) => {
    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
};

export default SocketContext;