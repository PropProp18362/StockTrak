type MessageHandler = (payload: unknown) => void;

type WebSocketStatus = "idle" | "connecting" | "open" | "closed" | "error";

export class WebSocketManager {
  private connection: WebSocket | null = null;
  private status: WebSocketStatus = "idle";
  private handlers = new Set<MessageHandler>();

  constructor(private readonly url: string) {}

  connect() {
    if (typeof window === "undefined" || this.status === "open") {
      return;
    }

    this.status = "connecting";
    this.connection = new WebSocket(this.url);

    this.connection.addEventListener("open", () => {
      this.status = "open";
    });

    this.connection.addEventListener("message", (event) => {
      const payload = (() => {
        try {
          return JSON.parse(event.data);
        } catch {
          return event.data;
        }
      })();

      this.handlers.forEach((handler) => handler(payload));
    });

    this.connection.addEventListener("close", () => {
      this.status = "closed";
    });

    this.connection.addEventListener("error", () => {
      this.status = "error";
    });
  }

  disconnect() {
    this.connection?.close();
    this.connection = null;
    this.status = "closed";
  }

  onMessage(handler: MessageHandler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  getStatus() {
    return this.status;
  }
}
