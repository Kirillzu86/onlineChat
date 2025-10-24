from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from ws_manager import manager
import json

app = FastAPI()


@app.websocket("/ws/{username}/")
async def websocket_endpoint(websocket: WebSocket, username: str):
    # accept the incoming websocket connection
    await websocket.accept()
    await manager.connect(websocket)
    try:
        while True:
            message = await websocket.receive_text()
            # try parse incoming message as JSON { username, message }
            try:
                payload = json.loads(message)
                # normalize fields
                user = payload.get('username', username)
                text = payload.get('message', '')
                out = json.dumps({ 'username': user, 'message': text })
            except Exception:
                # fallback: treat message as plain text
                out = json.dumps({ 'username': username, 'message': message })

            # broadcast to all clients (including sender)
            await manager.broadcast(out)
    except WebSocketDisconnect:
        # clean up when client disconnects
        manager.disconnect(websocket)
        await manager.broadcast(json.dumps({ 'username': username, 'message': 'left the chat' }))