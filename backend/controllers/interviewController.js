import {
  createInterviewRecord,
  findInterviewByRoomId,
  listInterviewsForUser,
  updateInterview,
} from '../config/store.js';
import {
  generateRoomId,
  isValidRoomId,
  normalizeRoomId,
  sanitizeText,
} from '../utils/generateRoomId.js';

export async function createInterview(req, res, next) {
  try {
    const title = sanitizeText(req.body?.title, 160) || 'Technical Interview';
    const topic = sanitizeText(req.body?.topic, 120) || 'Full-Stack Development';
    const scheduledAt = req.body?.scheduledAt ? new Date(req.body.scheduledAt) : new Date();

    if (Number.isNaN(scheduledAt.getTime())) {
      return res.status(400).json({ message: 'Please provide a valid scheduled date and time.' });
    }

    let roomId = generateRoomId(6);
    let tries = 0;
    while (await findInterviewByRoomId(roomId)) {
      roomId = generateRoomId(6);
      tries += 1;
      if (tries > 10) {
        return res.status(500).json({ message: 'Unable to generate a unique room ID. Please retry.' });
      }
    }

    const interview = await createInterviewRecord({
      roomId,
      title,
      topic,
      interviewerId: req.user.id,
      scheduledAt: scheduledAt.toISOString(),
    });

    return res.status(201).json({
      message: 'Interview room created.',
      interview,
    });
  } catch (error) {
    return next(error);
  }
}

export async function joinInterview(req, res, next) {
  try {
    const rawRoomId = req.body?.roomId || '';
    const roomId = normalizeRoomId(rawRoomId);

    if (!isValidRoomId(roomId)) {
      return res.status(400).json({ message: 'Enter a valid Room ID (for example: NC-4K8P2M).' });
    }

    const interview = await findInterviewByRoomId(roomId);
    if (!interview) {
      return res.status(404).json({ message: 'Interview room not found. Check the Room ID and try again.' });
    }

    if (req.user.role === 'interviewee') {
      if (interview.intervieweeId && String(interview.intervieweeId) !== String(req.user.id)) {
        return res.status(403).json({ message: 'This interview room already has an assigned interviewee.' });
      }
      const nextStatus = interview.status === 'scheduled' ? 'live' : interview.status;
      const updated = await updateInterview(roomId, {
        intervieweeId: req.user.id,
        status: nextStatus,
      });
      return res.status(200).json({ interview: updated });
    }

    if (String(interview.interviewerId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Only the host interviewer can manage this room.' });
    }

    const updated =
      interview.status === 'scheduled'
        ? await updateInterview(roomId, { status: 'live' })
        : interview;

    return res.status(200).json({ interview: updated });
  } catch (error) {
    return next(error);
  }
}

export async function getMyInterviews(req, res, next) {
  try {
    const interviews = await listInterviewsForUser(req.user.id, req.user.role);
    const upcoming = interviews.filter((i) => i.status !== 'ended');
    const previous = interviews.filter((i) => i.status === 'ended');

    return res.status(200).json({
      interviews,
      upcoming,
      previous,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getInterviewByRoomId(req, res, next) {
  try {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!isValidRoomId(roomId)) {
      return res.status(400).json({ message: 'Invalid Room ID format.' });
    }

    const interview = await findInterviewByRoomId(roomId);
    if (!interview) {
      return res.status(404).json({ message: 'Interview room not found.' });
    }

    const isInterviewer = String(interview.interviewerId) === String(req.user.id);
    const isInterviewee =
      interview.intervieweeId && String(interview.intervieweeId) === String(req.user.id);

    // Automatically attach joining interviewee if the room is open and unassigned
    if (!isInterviewer && !isInterviewee) {
      if (req.user.role === 'interviewee' && !interview.intervieweeId) {
        const updated = await updateInterview(roomId, {
          intervieweeId: req.user.id,
          status: interview.status === 'scheduled' ? 'live' : interview.status,
        });
        return res.status(200).json({ interview: updated });
      }
      return res.status(403).json({ message: 'You do not have access to this interview room.' });
    }

    return res.status(200).json({ interview });
  } catch (error) {
    return next(error);
  }
}

export async function endInterview(req, res, next) {
  try {
    const roomId = normalizeRoomId(req.params.roomId);
    const interview = await findInterviewByRoomId(roomId);
    if (!interview) {
      return res.status(404).json({ message: 'Interview room not found.' });
    }

    const isInterviewer = String(interview.interviewerId) === String(req.user.id);
    const isInterviewee =
      interview.intervieweeId && String(interview.intervieweeId) === String(req.user.id);

    if (!isInterviewer && !isInterviewee) {
      return res.status(403).json({ message: 'You are not a participant in this interview.' });
    }

    const updated = await updateInterview(roomId, { status: 'ended' });
    const io = req.app.get('io');
    if (io) {
      io.to(roomId).emit('interview:ended', {
        roomId,
        endedBy: req.user.name,
        role: req.user.role,
      });
    }

    return res.status(200).json({ interview: updated });
  } catch (error) {
    return next(error);
  }
}
