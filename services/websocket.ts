export type WSMessage = {
    type: string;
    payload: any;
};

class WebSocketService {
    private ws: WebSocket | null = null;
    private baseUrl: string = '';
    private token: string = '';
    private listeners: ((message: WSMessage) => void)[] = [];
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;

    connect(url: string, token: string) {
        // Eğer zaten bağlıysa ve URL/Token değişmediyse tekrar bağlanma
        if (this.ws && this.baseUrl === url && this.token === token && this.ws.readyState === WebSocket.OPEN) {
            return;
        }

        this.baseUrl = url;
        this.token = token;
        const fullUrl = `${url}?token=${token}`;

        // Varsa eski bağlantıyı kapat
        if (this.ws) {
            this.ws.close();
        }

        this.ws = new WebSocket(fullUrl);

        this.ws.onopen = () => {
            console.log('WebSocket connected');
            this.reconnectAttempts = 0;
        };

        this.ws.onmessage = (event) => {
            try {
                const message: WSMessage = JSON.parse(event.data);
                this.listeners.forEach(listener => listener(message));
            } catch (error) {
                console.error('Error parsing WebSocket message:', error);
            }
        };

        this.ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        this.ws.onclose = (event) => {
            console.log('WebSocket closed:', event.reason);
            this.attemptReconnect();
        };
    }

    private attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Attempting reconnect #${this.reconnectAttempts}...`);
            setTimeout(() => {
                if (this.baseUrl && this.token) {
                    this.connect(this.baseUrl, this.token);
                }
            }, 3000 * this.reconnectAttempts);
        }
    }

    addMessageListener(listener: (message: WSMessage) => void) {
        this.listeners.push(listener);
    }

    removeMessageListener(listener: (message: WSMessage) => void) {
        this.listeners = this.listeners.filter(l => l !== listener);
    }

    send(message: WSMessage) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(message));
        } else {
            console.error('WebSocket is not open. State:', this.ws?.readyState);
        }
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }
}

export const socketService = new WebSocketService();
