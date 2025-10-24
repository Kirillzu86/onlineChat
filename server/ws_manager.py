from fastapi import WebSocket
from typing import List, Optional


class Manager:
    def __init__(self):
        self.connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        # store the websocket connection (accept is handled by caller)
        self.connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        try:
            self.connections.remove(websocket)
        except ValueError:
            pass

    async def broadcast(self, message: str, sender: Optional[WebSocket] = None):
        # send message to all connected clients except the sender (if provided)
        for conn in list(self.connections):
            if sender is not None and conn == sender:
                continue
            try:
                await conn.send_text(message)
            except Exception:
                # remove broken connections
                try:
                    self.connections.remove(conn)
                except ValueError:
                    pass


manager = Manager()