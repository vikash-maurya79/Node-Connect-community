import { useEffect, useRef, useState } from 'react';
import { FiImage, FiSend, FiX } from 'react-icons/fi';
import api, { getErrorMessage } from '../services/api.js';
import { formatMessageTime } from '../utils/formatters.js';

export default function MessagePanel({ roomId, currentUser, socket }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const endRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadMessages() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/messages/${roomId}`);
        if (active) {
          setMessages(res.data?.messages || []);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Unable to load room messages.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMessages();
    return () => {
      active = false;
    };
  }, [roomId]);

  useEffect(() => {
    if (!socket) return;
    const handleNewMessage = (msg) => {
      if (!msg || String(msg.roomId).toUpperCase() !== String(roomId).toUpperCase()) return;
      setMessages((prev) => {
        if (prev.some((m) => String(m._id) === String(msg._id))) {
          return prev;
        }
        return [...prev, msg];
      });
    };
    socket.on('message:new', handleNewMessage);
    return () => {
      socket.off('message:new', handleNewMessage);
    };
  }, [socket, roomId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, WEBP, or GIF).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError('');
  };

  const clearSelectedFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!text.trim() && !selectedFile) || sending) return;

    setSending(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('roomId', roomId);
      formData.append('text', text.trim());
      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      const res = await api.post('/messages/send', formData);
      const saved = res.data?.message;
      if (saved) {
        setMessages((prev) => {
          if (prev.some((m) => String(m._id) === String(saved._id))) return prev;
          return [...prev, saved];
        });
      }
      setText('');
      clearSelectedFile();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to send message.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto nc-scroll p-4 space-y-3">
        {loading ? (
          <div className="text-center text-xs text-[#1f4591]/70 py-8">Loading messages…</div>
        ) : messages.length === 0 ? (
          <div className="text-center py-10 px-4">
            <p className="text-sm font-medium text-[#061e47]">No messages yet</p>
            <p className="text-xs text-[#1f4591]/70 mt-1">
              Share notes, code snippets, or screenshots with the other participant.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = String(msg.senderId) === String(currentUser?.id);
            return (
              <div
                key={msg._id}
                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 text-[11px] text-[#1f4591]/70 mb-1 px-1">
                  <span className="font-medium text-[#061e47]/80">
                    {isMine ? 'You' : msg.senderName}
                  </span>
                  <span aria-hidden="true">&middot;</span>
                  <span className="font-mono tabular-nums">{formatMessageTime(msg.createdAt)}</span>
                </div>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    isMine
                      ? 'bg-[#2b6ad0] text-white rounded-br-sm'
                      : 'bg-[#f4f8fe] text-[#061e47] border border-[#061e47]/10 rounded-bl-sm'
                  }`}
                >
                  {msg.imageUrl && (
                    <a
                      href={msg.imageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block mb-2 rounded-lg overflow-hidden"
                    >
                      <img
                        src={msg.imageUrl}
                        alt="Shared in interview chat"
                        className="max-h-48 w-full object-cover rounded-lg"
                      />
                    </a>
                  )}
                  {msg.text && <p className="whitespace-pre-wrap break-words">{msg.text}</p>}
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-[#061e47]/10 bg-white space-y-2">
        {error && (
          <p role="alert" className="text-xs text-red-700 px-1">
            {error}
          </p>
        )}

        {previewUrl && (
          <div className="relative inline-block rounded-lg overflow-hidden border border-[#061e47]/15">
            <img src={previewUrl} alt="Upload preview" className="h-16 w-24 object-cover" />
            <button
              type="button"
              onClick={clearSelectedFile}
              aria-label="Remove selected image"
              className="absolute top-1 right-1 p-0.5 rounded-full bg-[#061e47]/80 text-white"
            >
              <FiX className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileChange}
            className="sr-only"
            id="chat-image-upload"
          />
          <label
            htmlFor="chat-image-upload"
            title="Upload image"
            aria-label="Attach image"
            className="p-2.5 rounded-xl border border-[#061e47]/15 text-[#1f4591] hover:bg-[#eaf2fd] transition-colors shrink-0 cursor-pointer"
          >
            <FiImage className="w-4 h-4" aria-hidden="true" />
          </label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message…"
            aria-label="Chat message"
            className="flex-1 min-w-0 px-3.5 py-2 text-sm bg-[#f4f8fe] border border-[#061e47]/10 rounded-xl text-[#061e47] placeholder:text-[#1f4591]/45 focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
          />
          <button
            type="submit"
            disabled={sending || (!text.trim() && !selectedFile)}
            aria-label="Send message"
            className="p-2.5 rounded-xl bg-[#2b6ad0] hover:bg-[#1f4591] disabled:opacity-50 text-white transition-colors shrink-0"
          >
            <FiSend className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
