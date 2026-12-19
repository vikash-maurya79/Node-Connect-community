import {
  createMessageRecord,
  findInterviewByRoomId,
  listMessagesByRoom,
} from '../config/store.js';
import { isValidRoomId, normalizeRoomId, sanitizeText } from '../utils/generateRoomId.js';

function isParticipant(interview, user) {
  if (!interview || !user) return false;
  return (
    String(interview.interviewerId) === String(user.id) ||
    (interview.intervieweeId && String(interview.intervieweeId) === String(user.id))
  );
}

export async function getMessages(req, res, next) {
  try {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!isValidRoomId(roomId)) {
      return res.status(400).json({ message: 'Invalid Room ID format.' });
    }

    const interview = await findInterviewByRoomId(roomId);
    if (!interview) {
      return res.status(404).json({ message: 'Interview room not found.' });
    }

    if (!isParticipant(interview, req.user)) {
      return res.status(403).json({ message: 'You do not have permission to read messages in this room.' });
    }

    const messages = await listMessagesByRoom(roomId);
    return res.status(200).json({ messages });
  } catch (error) {
    return next(error);
  }
}

export async function sendMessage(req, res, next) {
  try {
    const roomId = normalizeRoomId(req.body?.roomId);
    if (!isValidRoomId(roomId)) {
      return res.status(400).json({ message: 'Invalid Room ID format.' });
    }

    const interview = await findInterviewByRoomId(roomId);
    if (!interview) {
      return res.status(404).json({ message: 'Interview room not found.' });
    }

    if (!isParticipant(interview, req.user)) {
      return res.status(403).json({ message: 'You are not a participant in this interview room.' });
    }

    const text = sanitizeText(req.body?.text, 3000);
    const hasImage = Boolean(req.file);

    if (!text && !hasImage) {
      return res.status(400).json({ message: 'Please type a message or attach an image.' });
    }

    const imageUrl = hasImage ? `/uploads/${req.file.filename}` : null;
    const messageType = hasImage ? 'image' : 'text';

    const message = await createMessageRecord({
      roomId,
      senderId: req.user.id,
      senderName: req.user.name,
      senderRole: req.user.role,
      messageType,
      text,
      imageUrl,
    });

    const io = req.app.get('io');
    if (io) {
      io.to(roomId).emit('message:new', message);
    }

    return res.status(201).json({ message });
  } catch (error) {
    return next(error);
  }
}
