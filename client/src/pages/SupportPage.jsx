import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';
import { supportApi } from '../api';

export default function SupportPage({ mode = 'client' }) {
  const { user } = useSelector((s) => s.auth);
  const [chats, setChats] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [newChatText, setNewChatText] = useState('');
  const socketRef = useRef(null);

  const loadChats = async () => {
    const data =
      mode === 'client'
        ? await supportApi.clientList({})
        : await supportApi.managerList({});
    setChats(data);
    if (data.length && !selectedId) setSelectedId(data[0].id);
  };

  const loadMessages = async (id) => {
    const data = await supportApi.getMessages(id);
    setMessages(data);
    if (data.length) {
      await supportApi.markRead(id, data[data.length - 1].createdAt);
    }
  };

  useEffect(() => {
    loadChats();
  }, [mode]);

  useEffect(() => {
    if (!selectedId) return;
    loadMessages(selectedId);

    socketRef.current = io({ path: '/socket.io', withCredentials: true });
    socketRef.current.emit('message', {
      type: 'subscribeToChat',
      payload: { chatId: Number(selectedId) },
    });

    socketRef.current.on('chat:message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [selectedId]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || !selectedId) return;
    await supportApi.sendMessage(selectedId, text);
    setText('');
    loadMessages(selectedId);
  };

  const createChat = async (e) => {
    e.preventDefault();
    if (!newChatText.trim()) return;
    await supportApi.create(newChatText);
    setNewChatText('');
    loadChats();
  };

  const closeChat = async () => {
    if (!selectedId) return;
    await supportApi.close(selectedId);
    loadChats();
  };

  return (
    <div className="container">
      <h1 className="page-title">
        {mode === 'client' ? 'Чат с поддержкой' : 'Обращения клиентов'}
      </h1>

      {mode === 'client' && (
        <form className="card" style={{ marginBottom: 16 }} onSubmit={createChat}>
          <label>Новое обращение</label>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <input
              placeholder="Опишите ваш вопрос..."
              value={newChatText}
              onChange={(e) => setNewChatText(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Создать</button>
          </div>
        </form>
      )}

      <div className="chat-layout">
        <div className="chat-list">
          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`chat-item ${selectedId === chat.id ? 'active' : ''}`}
              onClick={() => setSelectedId(chat.id)}
            >
              <div style={{ fontWeight: 500 }}>
                Обращение #{chat.id}
                {chat.hasNewMessages && ' 🔴'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                {new Date(chat.createdAt).toLocaleString('ru')}
              </div>
              {chat.client && (
                <div style={{ fontSize: 13 }}>{chat.client.name}</div>
              )}
              {!chat.isActive && (
                <span className="badge badge-muted" style={{ marginTop: 4 }}>Закрыто</span>
              )}
            </div>
          ))}
        </div>

        <div className="card">
          {selectedId ? (
            <>
              <div className="chat-messages">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`message-bubble ${
                      String(m.author.id) === String(user?.id) ? 'message-mine' : 'message-other'
                    }`}
                  >
                    <div style={{ fontSize: 11, opacity: 0.8 }}>{m.author.name}</div>
                    {m.text}
                  </div>
                ))}
              </div>
              <form onSubmit={sendMessage} style={{ display: 'flex', gap: 8 }}>
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Введите сообщение..."
                />
                <button type="submit" className="btn btn-primary">Отправить</button>
              </form>
              {mode === 'manager' && (
                <button
                  className="btn btn-outline"
                  style={{ marginTop: 12 }}
                  onClick={closeChat}
                >
                  Закрыть обращение
                </button>
              )}
            </>
          ) : (
            <p style={{ color: 'var(--color-text-muted)' }}>Выберите чат</p>
          )}
        </div>
      </div>
    </div>
  );
}
