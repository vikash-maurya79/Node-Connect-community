import { GoogleGenAI } from '@google/genai';
import {
  appendAIMessages,
  findInterviewByRoomId,
  getAIConversation,
} from '../config/store.js';
import { normalizeRoomId, sanitizeText } from '../utils/generateRoomId.js';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildConversationPrompt(history, newPrompt) {
  const recent = Array.isArray(history) ? history.slice(-10) : [];
  if (recent.length === 0) {
    return newPrompt;
  }
  const transcript = recent
    .map((m) => `${m.sender === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
    .join('\n\n');
  return `Previous private conversation:\n${transcript}\n\nLatest question:\n${newPrompt}`;
}

async function verifyRoomParticipant(interviewId, user) {
  const roomId = normalizeRoomId(interviewId);
  if (!roomId) {
    return { ok: false, status: 400, message: 'Interview room ID is required.' };
  }
  const interview = await findInterviewByRoomId(roomId);
  if (!interview) {
    return { ok: false, status: 404, message: 'Interview room not found.' };
  }
  const isInterviewer = String(interview.interviewerId) === String(user.id);
  const isInterviewee =
    interview.intervieweeId && String(interview.intervieweeId) === String(user.id);

  if (!isInterviewer && !isInterviewee) {
    return {
      ok: false,
      status: 403,
      message: 'You must be a participant in this interview room to use its private AI assistant.',
    };
  }
  return { ok: true, roomId };
}

async function handlePrivateAIChat({ req, res, next, expectedRole, systemInstruction }) {
  try {
    // Defense-in-depth: verify role even beyond route middleware
    if (req.user.role !== expectedRole) {
      return res.status(403).json({
        message: `Access denied. This AI assistant is strictly reserved for ${expectedRole}s.`,
      });
    }

    const prompt = sanitizeText(req.body?.prompt, 3000);
    if (!prompt) {
      return res.status(400).json({ message: 'Please enter a question or prompt.' });
    }

    const access = await verifyRoomParticipant(req.body?.interviewId, req.user);
    if (!access.ok) {
      return res.status(access.status).json({ message: access.message });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        message: 'Gemini AI service is not configured. Please set GEMINI_API_KEY in the server environment.',
      });
    }

    const existing = await getAIConversation(req.user.id, expectedRole, access.roomId);
    const input = buildConversationPrompt(existing?.messages || [], prompt);

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const replyText = interaction.output_text?.trim();
    if (!replyText) {
      return res.status(502).json({
        message: 'The AI assistant returned an empty response. Please try rephrasing your question.',
      });
    }

    const now = new Date().toISOString();
    const userMsg = { sender: 'user', text: prompt, createdAt: now };
    const assistantMsg = { sender: 'assistant', text: replyText, createdAt: new Date().toISOString() };

    const updatedConversation = await appendAIMessages(req.user.id, expectedRole, access.roomId, [
      userMsg,
      assistantMsg,
    ]);

    // IMPORTANT PRIVACY RULE: Never broadcast AI messages via Socket.IO.
    return res.status(200).json({
      reply: assistantMsg,
      messages: updatedConversation.messages,
    });
  } catch (error) {
    const status = error?.status || error?.statusCode;
    if (status === 401 || status === 403) {
      return res.status(502).json({
        message: 'Unable to authenticate with the Gemini API. Please check your GEMINI_API_KEY setting.',
      });
    }
    if (status === 429) {
      return res.status(429).json({
        message: 'AI rate limit reached. Please wait a moment and try again.',
      });
    }
    return next(error);
  }
}

export async function intervieweeChat(req, res, next) {
  return handlePrivateAIChat({
    req,
    res,
    next,
    expectedRole: 'interviewee',
    systemInstruction:
      'You are a concise, clear technical concept tutor inside Node-Connect assisting an interviewee. Explain concepts like JavaScript, Node.js, React, MongoDB, SQL, REST APIs, MVC architecture, OOP, and authentication clearly with short structured points and simple examples. Keep answers focused, accurate, and easy to scan during an interview.',
  });
}

export async function interviewerChat(req, res, next) {
  return handlePrivateAIChat({
    req,
    res,
    next,
    expectedRole: 'interviewer',
    systemInstruction:
      'You are an experienced technical hiring partner inside Node-Connect assisting an interviewer. Generate well-structured technical, system design, and HR interview questions tailored to the requested technology, difficulty (beginner, intermediate, advanced), and candidate experience level. Offer crisp expected answer cues, follow-up questions, and difficulty evaluations when asked.',
  });
}

export async function getAIHistory(req, res, next) {
  try {
    const access = await verifyRoomParticipant(req.params.interviewId, req.user);
    if (!access.ok) {
      return res.status(access.status).json({ message: access.message });
    }

    // Strict ownership + role scoping: callers can ONLY read their own conversation
    const conversation = await getAIConversation(req.user.id, req.user.role, access.roomId);

    return res.status(200).json({
      interviewId: access.roomId,
      role: req.user.role,
      messages: conversation?.messages || [],
    });
  } catch (error) {
    return next(error);
  }
}
