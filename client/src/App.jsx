import React, { useEffect, useState } from "react";
import './App.css';
import Messange from "./components/messange/messange.jsx";

const App = () => {

  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  const [messages, setMessages] = useState([])
  const [ws, setWs] = useState(null)

  useEffect(() => {
    // only open websocket when name is set
    if (!name) return;

    console.log('Attempting to connect WebSocket with name:', name);
    const socket = new WebSocket(`ws://127.0.0.1:8000/ws/${name}/`);
    
    socket.onmessage = (event) => {
      console.log('Received message:', event.data);
      try {
        const data = JSON.parse(event.data);
        setMessages(prev => [...prev, { username: data.username, message: data.message }]);
      } catch (e) {
        console.error('Error parsing message:', e);
        // Fallback for non-JSON messages
        const [username, messageText] = event.data.split('-');
        if (username && messageText) {
          setMessages(prev => [...prev, { username, message: messageText }]);
        }
      }
    };
    
    socket.onopen = () => {
      console.log('WebSocket connected successfully');
      setWs(socket);
    };
    
    socket.onerror = (e) => {
      console.error('WebSocket error:', e);
    };
    
    socket.onclose = (e) => {
      console.log('WebSocket closed:', e.reason);
    };

    setWs(socket);

    return () => {
      console.log('Closing WebSocket connection');
      socket.close();
    };
  }, [name]);

  const sendMessage = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket not connected');
      return;
    }
    if (!name) {
      console.warn('Please enter your name first');
      return;
    }
    if (!message.trim()) {
      console.warn('Message is empty');
      return;
    }
    
    try {
      const messageData = {
        username: name,
        message: message.trim()
      };
      console.log('Sending message:', messageData);
      ws.send(JSON.stringify(messageData));
      setMessage('');
    } catch (e) {
      console.error('Error sending message:', e);
    }
  };

  return (
    <div className="Win">

      <div className="chat">
        {
          messages.map(mess => <Messange mess={mess} />)
        }
      </div>

      <div className="controls">
  <input type="text" className="name" placeholder="Введите Имя" value={name} onChange={e => setName(e.target.value)}/>
  <input type="text" className="message" placeholder="Введите сообщение" value={message} onChange={e =>setMessage(e.target.value)}/>
        <button onClick={sendMessage}>Отправить</button>
      </div>  

    </div>
  );
};

export default App;