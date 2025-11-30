import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.connectionCount = 0;
  }

  connect(url = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000') {
    // ถ้ามี socket อยู่แล้วและเชื่อมต่ออยู่ -> ใช้ต่อ
    if (this.socket?.connected) {
      this.connectionCount++;
      console.log(`✅ Reusing existing socket connection (count: ${this.connectionCount})`);
      return this.socket;
    }

    // สร้าง socket connection ใหม่
    const token = localStorage.getItem('token');
    
    this.socket = io(url, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
      timeout: 20000,
      transports: ['websocket', 'polling'],
      auth: {
        token: token
      }
    });

    // Event listeners for debugging
    this.socket.on('connect', () => {
      console.log('✅ Socket connected:', this.socket.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('🔴 Socket connection error:', error.message);
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('🔄 Socket reconnected after', attemptNumber, 'attempts');
    });

    this.connectionCount = 1;
    return this.socket;
  }

  disconnect() {
    this.connectionCount = Math.max(0, this.connectionCount - 1);
    
    console.log(`Disconnect called. Remaining connections: ${this.connectionCount}`);
    
    // ถ้ายังมี component อื่นใช้อยู่ -> ไม่ disconnect
    if (this.connectionCount > 0) {
      console.log('⚠️ Not disconnecting - other components still using socket');
      return;
    }

    // Disconnect เมื่อไม่มีใครใช้แล้ว
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      console.log('🔌 Socket fully disconnected');
    }
  }

  emit(event, data) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('⚠️ Socket not connected. Cannot emit:', event);
    }
  }

  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    if (this.socket) {
      if (callback) {
        this.socket.off(event, callback);
      } else {
        this.socket.off(event);
      }
    }
  }

  // Helper method to check connection status
  isConnected() {
    return this.socket?.connected || false;
  }
}

export default new SocketService();