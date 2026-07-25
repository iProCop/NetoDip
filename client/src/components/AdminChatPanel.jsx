import { useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';
import { Paperclip, Send, X } from 'lucide-react';
import { adminApi, supportApi } from '../api';
import './AdminChatPanel.css';

export default function AdminChatPanel({ user, onClose, mode = 'admin' }) {
  const { user: currentUser } = useSelector((s) => s.auth);
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const socketRef = useRef(null);

  useEffect(() => {
    const loader =
      mode === 'manager'
        ? supportApi.managerList({ userId: user.id })
        : adminApi.getUserSupportRequests(user.id);

    loader
      .then((data) => {
        setRequests(data);
        if (data.length) setSelectedId(data[0].id);
      })
      .catch(() => setRequests([]));
  }, [user.id, mode]);

  useEffect(() => {
    if (!selectedId) return;

    supportApi.getMessages(selectedId).then(setMessages).catch(() => setMessages([]));

    socketRef.current = io({ path: '/socket.io', withCredentials: true });
    socketRef.current.emit('message', {
      type: 'subscribeToChat',
      payload: { chatId: Number(selectedId) },
    });
    socketRef.current.on('chat:message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => socketRef.current?.disconnect();
  }, [selectedId]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || !selectedId) return;
    await supportApi.sendMessage(selectedId, text);
    setText('');
    const data = await supportApi.getMessages(selectedId);
    setMessages(data);
  };

  const activeRequest = requests.find((item) => item.id === selectedId);

  return (
    <div className="admin-chat-panel">
      <div className="admin-chat-panel__header">
        <strong>Техподдержка</strong>
        <span>{user.name}</span>
        <button type="button" onClick={onClose} aria-label="Закрыть чат">
          <X size={18} />
        </button>
      </div>

      {!requests.length ? (
        <p className="admin-chat-panel__empty">У пользователя пока нет обращений.</p>
      ) : (
        <>
          {requests.length > 1 && (
            <div className="admin-chat-panel__tabs">
              {requests.map((request) => (
                <button
                  key={request.id}
                  type="button"
                  className={selectedId === request.id ? 'is-active' : ''}
                  onClick={() => setSelectedId(request.id)}
                >
                  #{request.id}
                </button>
              ))}
            </div>
          )}

          <div className="admin-chat-panel__messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`admin-chat-panel__bubble ${
                  String(message.author?.id) === String(currentUser?.id) ? 'is-mine' : 'is-other'
                }`}
              >
                <span className="admin-chat-panel__author">{message.author?.name}</span>
                <p>{message.text}</p>
                <time>{new Date(message.createdAt || message.sentAt).toLocaleTimeString('ru-RU', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}</time>
              </div>
            ))}
          </div>

          {activeRequest?.isActive && (
            <form className="admin-chat-panel__form" onSubmit={sendMessage}>
              <Paperclip size={18} />
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Сообщение..."
              />
              <button type="submit" aria-label="Отправить">
                <Send size={18} />
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
