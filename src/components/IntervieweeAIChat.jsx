import { useEffect, useRef, useState } from 'react';
import { FiLock, FiSend } from 'react-icons/fi';
import api, { getErrorMessage } from '../services/api.js';
import { formatMessageTime } from '../utils/formatters.js';

const SUGGESTIONS = [
  'Explain REST API clearly',
  'Difference between JavaScript and Java',
  'Explain promises in JavaScript',
  'Authentication vs authorization',
];

export default function IntervieweeAIChat({ interviewId }) {
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      setLoadingHistory(true);
      try {
        const res = await api.get(`/ai/history/${interviewId}`);
        if (active) {
          setMessages(res.data?.messages || []);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Could not load your private AI history.'));
        }
      } finally {
        if (active) setLoadingHistory(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, [interviewId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendQuestion = async (questionText) => {
    const clean = (questionText || prompt).trim();
    if (!clean || sending) return;

    setSending(true);
    setError('');
    setPrompt('');

    try {
      const res = await api.post('/ai/interviewee/chat', {
        interviewId,
        prompt: clean,
      });
      if (Array.isArray(res.data?.messages)) {
        setMessages(res.data.messages);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to get an AI response right now.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-2.5 bg-[#f4f8fe] border-b border-[#061e47]/10 flex items-center gap-2 text-xs text-[#1f4591]">
        <FiLock className="w-3.5 h-3.5 shrink-0 text-[#2b6ad0]" aria-hidden="true" />
        <span>Private to you. Your questions and answers are never shared with the interviewer.</span>
      </div>

      <div className="flex-1 overflow-y-auto nc-scroll p-4 space-y-3">
        {loadingHistory ? (
          <div className="text-center text-xs text-[#1f4591]/70 py-8">Loading private chat…</div>
        ) : messages.length === 0 ? (
          <div className="space-y-4 py-4">
            <div className="px-1">
              <p className="text-sm font-semibold text-[#061e47]">Interviewee AI Assistant</p>
              <p className="text-xs text-[#1f4591]/75 mt-1 leading-relaxed">
                Ask concept questions about JavaScript, REST APIs, MongoDB, SQL, MVC architecture, or OOP.
              </p>
            </div>
            <div className="space-y-2">
              {SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => sendQuestion(item)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#f4f8fe] hover:bg-[#eaf2fd] border border-[#061e47]/10 text-xs font-medium text-[#1f4591] transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={`${idx}-${msg.createdAt || ''}`}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className="text-[11px] text-[#1f4591]/70 mb-1 px-1 flex items-center gap-1.5">
                  <span className="font-medium text-[#061e47]/80">
                    {isUser ? 'You' : 'AI Assistant'}
                  </span>
                  {msg.createdAt && (
                    <>
                      <span aria-hidden="true">&middot;</span>
                      <span className="font-mono tabular-nums">{formatMessageTime(msg.createdAt)}</span>
                    </>
                  )}
                </div>
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                    isUser
                      ? 'bg-[#061e47] text-white rounded-br-sm'
                      : 'bg-[#f4f8fe] text-[#061e47] border border-[#061e47]/10 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}

        {sending && (
          <div className="flex items-start">
            <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-[#eaf2fd] text-xs font-medium text-[#1f4591]">
              Generating explanation…
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion();
        }}
        className="p-3 border-t border-[#061e47]/10 bg-white space-y-2"
      >
        {error && (
          <p role="alert" className="text-xs text-red-700 px-1">
            {error}
          </p>
        )}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask a technical concept…"
            aria-label="Ask interviewee AI assistant"
            className="flex-1 min-w-0 px-3.5 py-2 text-sm bg-[#f4f8fe] border border-[#061e47]/10 rounded-xl text-[#061e47] placeholder:text-[#1f4591]/45 focus:outline-none focus:ring-2 focus:ring-[#68a4f1]"
          />
          <button
            type="submit"
            disabled={sending || !prompt.trim()}
            aria-label="Send question to AI"
            className="p-2.5 rounded-xl bg-[#061e47] hover:bg-[#1f4591] disabled:opacity-50 text-white transition-colors shrink-0"
          >
            <FiSend className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
