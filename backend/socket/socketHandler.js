import jwt from 'jsonwebtoken';
import { findInterviewByRoomId, findUserById } from '../config/store.js';
import { getJwtSecret, parseCookieHeader } from '../middleware/authMiddleware.js';
import { formatSafeUser, normalizeRoomId } from '../utils/generateRoomId.js';

// Map<roomId, Map<socketId, { userId, name, role, micOn, camOn, aiOpen }>>
const roomPresence = new Map();

function getParticipants(roomId) {
  const map = roomPresence.get(roomId);
  if (!map) return [];
  return Array.from(map.values());
}

export function registerSocketHandlers(io) {
  io.use(async (socket, next) => {
    try {
      const authToken = socket.handshake.auth?.token;
      const cookieToken = parseCookieHeader(socket.handshake.headers?.cookie).nc_token;
      const token = authToken || cookieToken;

      if (!token) {
        return next(new Error('Authentication required for real-time connection.'));
      }

      const decoded = jwt.verify(token, getJwtSecret());
      const user = await findUserById(decoded.sub);
      if (!user) {
        return next(new Error('Invalid session user.'));
      }

      socket.user = formatSafeUser(user);
      return next();
    } catch {
      return next(new Error('Invalid authentication token.'));
    }
  });

  io.on('connection', (socket) => {
    const joinedRooms = new Set();

    socket.on('room:join', async ({ roomId: rawRoomId } = {}) => {
      try {
        const roomId = normalizeRoomId(rawRoomId);
        if (!roomId) return;

        const interview = await findInterviewByRoomId(roomId);
        if (!interview) {
          socket.emit('room:error', { message: 'Interview room not found.' });
          return;
        }

        const isInterviewer = String(interview.interviewerId) === String(socket.user.id);
        const isInterviewee =
          interview.intervieweeId && String(interview.intervieweeId) === String(socket.user.id);
        if (!isInterviewer && !isInterviewee) {
          socket.emit('room:error', { message: 'You are not authorized for this room.' });
          return;
        }

        socket.join(roomId);
        joinedRooms.add(roomId);

        if (!roomPresence.has(roomId)) {
          roomPresence.set(roomId, new Map());
        }
        roomPresence.get(roomId).set(socket.id, {
          socketId: socket.id,
          userId: socket.user.id,
          name: socket.user.name,
          role: socket.user.role,
          micOn: true,
          camOn: true,
          aiOpen: false,
        });

        io.to(roomId).emit('room:participants', {
          roomId,
          participants: getParticipants(roomId),
        });

        socket.to(roomId).emit('room:user-joined', {
          socketId: socket.id,
          user: socket.user,
        });
      } catch {
        socket.emit('room:error', { message: 'Failed to join interview room.' });
      }
    });

    socket.on('room:media-state', ({ roomId: rawRoomId, micOn, camOn } = {}) => {
      const roomId = normalizeRoomId(rawRoomId);
      if (!joinedRooms.has(roomId)) return;
      const map = roomPresence.get(roomId);
      if (!map || !map.has(socket.id)) return;
      const entry = map.get(socket.id);
      entry.micOn = Boolean(micOn);
      entry.camOn = Boolean(camOn);
      io.to(roomId).emit('room:participants', {
        roomId,
        participants: getParticipants(roomId),
      });
    });

    // Privacy-safe indicator ONLY: notifies room whether the interviewee opened/closed their AI Assistant tab.
    // NEVER transmits any AI prompts, questions, or responses.
    socket.on('ai:assistant-status', ({ roomId: rawRoomId, isOpen } = {}) => {
      const roomId = normalizeRoomId(rawRoomId);
      if (!joinedRooms.has(roomId)) return;
      const map = roomPresence.get(roomId);
      if (!map || !map.has(socket.id)) return;
      const entry = map.get(socket.id);
      entry.aiOpen = Boolean(isOpen);

      if (socket.user.role === 'interviewee') {
        socket.to(roomId).emit('ai:interviewee-status', {
          roomId,
          intervieweeName: socket.user.name,
          isOpen: Boolean(isOpen),
        });
      }
    });

    // WebRTC peer-to-peer signaling
    socket.on('webrtc:offer', ({ roomId: rawRoomId, targetSocketId, offer } = {}) => {
      const roomId = normalizeRoomId(rawRoomId);
      if (!joinedRooms.has(roomId) || !offer) return;
      if (targetSocketId) {
        io.to(targetSocketId).emit('webrtc:offer', {
          fromSocketId: socket.id,
          fromUser: socket.user,
          offer,
        });
      } else {
        socket.to(roomId).emit('webrtc:offer', {
          fromSocketId: socket.id,
          fromUser: socket.user,
          offer,
        });
      }
    });

    socket.on('webrtc:answer', ({ roomId: rawRoomId, targetSocketId, answer } = {}) => {
      const roomId = normalizeRoomId(rawRoomId);
      if (!joinedRooms.has(roomId) || !answer) return;
      if (targetSocketId) {
        io.to(targetSocketId).emit('webrtc:answer', {
          fromSocketId: socket.id,
          fromUser: socket.user,
          answer,
        });
      } else {
        socket.to(roomId).emit('webrtc:answer', {
          fromSocketId: socket.id,
          fromUser: socket.user,
          answer,
        });
      }
    });

    socket.on('webrtc:ice-candidate', ({ roomId: rawRoomId, targetSocketId, candidate } = {}) => {
      const roomId = normalizeRoomId(rawRoomId);
      if (!joinedRooms.has(roomId) || !candidate) return;
      if (targetSocketId) {
        io.to(targetSocketId).emit('webrtc:ice-candidate', {
          fromSocketId: socket.id,
          candidate,
        });
      } else {
        socket.to(roomId).emit('webrtc:ice-candidate', {
          fromSocketId: socket.id,
          candidate,
        });
      }
    });

    socket.on('webrtc:call-ended', ({ roomId: rawRoomId } = {}) => {
      const roomId = normalizeRoomId(rawRoomId);
      if (!joinedRooms.has(roomId)) return;
      socket.to(roomId).emit('webrtc:call-ended', {
        fromSocketId: socket.id,
        fromUser: socket.user,
      });
    });

    function leaveRoom(roomId) {
      socket.leave(roomId);
      joinedRooms.delete(roomId);
      const map = roomPresence.get(roomId);
      if (map) {
        map.delete(socket.id);
        if (map.size === 0) {
          roomPresence.delete(roomId);
        } else {
          io.to(roomId).emit('room:participants', {
            roomId,
            participants: getParticipants(roomId),
          });
          socket.to(roomId).emit('room:user-left', {
            socketId: socket.id,
            user: socket.user,
          });
        }
      }
    }

    socket.on('room:leave', ({ roomId: rawRoomId } = {}) => {
      const roomId = normalizeRoomId(rawRoomId);
      if (roomId && joinedRooms.has(roomId)) {
        leaveRoom(roomId);
      }
    });

    socket.on('disconnect', () => {
      for (const roomId of Array.from(joinedRooms)) {
        leaveRoom(roomId);
      }
    });
  });
}
