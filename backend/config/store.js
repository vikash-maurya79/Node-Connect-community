import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { isMongoConnected } from './db.js';
import { getInitialSeedComments, getInitialSeedPosts } from './seedData.js';
import User from '../models/User.js';
import Interview from '../models/Interview.js';
import Message from '../models/Message.js';
import AIConversation from '../models/AIConversation.js';
import CommunityPost from '../models/CommunityPost.js';
import Comment from '../models/Comment.js';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'node-connect-db.json');

let memoryStore = null;

function createObjectId() {
  return crypto.randomBytes(12).toString('hex');
}

function loadStore() {
  if (memoryStore) return memoryStore;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DATA_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      memoryStore = {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        interviews: Array.isArray(parsed.interviews) ? parsed.interviews : [],
        messages: Array.isArray(parsed.messages) ? parsed.messages : [],
        aiConversations: Array.isArray(parsed.aiConversations) ? parsed.aiConversations : [],
        communityPosts:
          Array.isArray(parsed.communityPosts) && parsed.communityPosts.length > 0
            ? parsed.communityPosts
            : getInitialSeedPosts(),
        comments: Array.isArray(parsed.comments) ? parsed.comments : getInitialSeedComments(),
      };
      return memoryStore;
    } catch {
      // Corrupt JSON fallback recreates clean seeded file
    }
  }
  memoryStore = {
    users: [],
    interviews: [],
    messages: [],
    aiConversations: [],
    communityPosts: getInitialSeedPosts(),
    comments: getInitialSeedComments(),
  };
  persistStore();
  return memoryStore;
}

function persistStore() {
  if (!memoryStore) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(memoryStore, null, 2), 'utf8');
}

function toPlain(doc) {
  if (!doc) return null;
  if (typeof doc.toObject === 'function') {
    const obj = doc.toObject();
    return { ...obj, _id: String(obj._id) };
  }
  return { ...doc, _id: String(doc._id) };
}

export async function ensureSeeded() {
  if (isMongoConnected()) {
    const count = await CommunityPost.countDocuments();
    if (count === 0) {
      const posts = getInitialSeedPosts();
      const postIdMap = new Map();
      for (const p of posts) {
        const fakeAuthorId = createObjectId();
        const created = await CommunityPost.create({
          authorId: fakeAuthorId,
          authorName: p.authorName,
          authorRole: p.authorRole,
          title: p.title,
          description: p.description,
          companyName: p.companyName,
          interviewExperience: p.interviewExperience,
          questions: p.questions,
          difficulty: p.difficulty,
          technology: p.technology,
          likes: p.likes,
          createdAt: new Date(p.createdAt),
        });
        postIdMap.set(p._id, created._id);
      }
      const comments = getInitialSeedComments();
      for (const c of comments) {
        const mappedPostId = postIdMap.get(c.postId);
        if (mappedPostId) {
          await Comment.create({
            postId: mappedPostId,
            authorId: createObjectId(),
            authorName: c.authorName,
            authorRole: c.authorRole,
            content: c.content,
            createdAt: new Date(c.createdAt),
          });
        }
      }
    }
    return;
  }
  loadStore();
}

/* ---------------- USERS ---------------- */
export async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (isMongoConnected()) {
    return toPlain(await User.findOne({ email: normalized }));
  }
  const db = loadStore();
  return db.users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function findUserById(id) {
  const sid = String(id);
  if (isMongoConnected()) {
    try {
      return toPlain(await User.findById(sid));
    } catch {
      return null;
    }
  }
  const db = loadStore();
  return db.users.find((u) => String(u._id) === sid) || null;
}

export async function createUser({ name, email, password, role }) {
  const normalizedEmail = email.trim().toLowerCase();
  if (isMongoConnected()) {
    const doc = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
    });
    return toPlain(doc);
  }
  const db = loadStore();
  const user = {
    _id: createObjectId(),
    name: name.trim(),
    email: normalizedEmail,
    password,
    role,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  persistStore();
  return { ...user };
}

/* ---------------- INTERVIEWS ---------------- */
export async function createInterviewRecord({ roomId, title, topic, interviewerId, scheduledAt }) {
  if (isMongoConnected()) {
    const doc = await Interview.create({
      roomId,
      title,
      topic,
      interviewerId,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
      status: 'scheduled',
    });
    return hydrateInterview(toPlain(doc));
  }
  const db = loadStore();
  const record = {
    _id: createObjectId(),
    roomId,
    title,
    topic,
    interviewerId: String(interviewerId),
    intervieweeId: null,
    status: 'scheduled',
    scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  db.interviews.unshift(record);
  persistStore();
  return hydrateInterview(record);
}

async function hydrateInterview(item) {
  if (!item) return null;
  const interviewer = item.interviewerId ? await findUserById(item.interviewerId) : null;
  const interviewee = item.intervieweeId ? await findUserById(item.intervieweeId) : null;
  return {
    ...item,
    _id: String(item._id),
    interviewerId: String(item.interviewerId),
    intervieweeId: item.intervieweeId ? String(item.intervieweeId) : null,
    interviewer: interviewer
      ? { id: String(interviewer._id), name: interviewer.name, email: interviewer.email, role: interviewer.role }
      : null,
    interviewee: interviewee
      ? { id: String(interviewee._id), name: interviewee.name, email: interviewee.email, role: interviewee.role }
      : null,
  };
}

export async function findInterviewByRoomId(roomId) {
  const normalized = roomId.trim().toUpperCase();
  if (isMongoConnected()) {
    const doc = await Interview.findOne({ roomId: normalized });
    return doc ? hydrateInterview(toPlain(doc)) : null;
  }
  const db = loadStore();
  const found = db.interviews.find((i) => i.roomId.toUpperCase() === normalized);
  return found ? hydrateInterview(found) : null;
}

export async function updateInterview(roomId, patch) {
  const normalized = roomId.trim().toUpperCase();
  if (isMongoConnected()) {
    const doc = await Interview.findOneAndUpdate(
      { roomId: normalized },
      { $set: patch },
      { new: true }
    );
    return doc ? hydrateInterview(toPlain(doc)) : null;
  }
  const db = loadStore();
  const idx = db.interviews.findIndex((i) => i.roomId.toUpperCase() === normalized);
  if (idx === -1) return null;
  db.interviews[idx] = { ...db.interviews[idx], ...patch };
  persistStore();
  return hydrateInterview(db.interviews[idx]);
}

export async function listInterviewsForUser(userId, role) {
  const sid = String(userId);
  if (isMongoConnected()) {
    const filter = role === 'interviewer' ? { interviewerId: sid } : { intervieweeId: sid };
    const docs = await Interview.find(filter).sort({ createdAt: -1 });
    return Promise.all(docs.map((d) => hydrateInterview(toPlain(d))));
  }
  const db = loadStore();
  const items = db.interviews.filter((i) =>
    role === 'interviewer' ? String(i.interviewerId) === sid : String(i.intervieweeId) === sid
  );
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return Promise.all(items.map((i) => hydrateInterview(i)));
}

/* ---------------- MESSAGES ---------------- */
export async function listMessagesByRoom(roomId) {
  const normalized = roomId.trim().toUpperCase();
  if (isMongoConnected()) {
    const docs = await Message.find({ roomId: normalized }).sort({ createdAt: 1 });
    return docs.map((d) => toPlain(d));
  }
  const db = loadStore();
  return db.messages
    .filter((m) => m.roomId.toUpperCase() === normalized)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((m) => ({ ...m }));
}

export async function createMessageRecord({
  roomId,
  senderId,
  senderName,
  senderRole,
  messageType,
  text,
  imageUrl,
}) {
  const normalized = roomId.trim().toUpperCase();
  if (isMongoConnected()) {
    const doc = await Message.create({
      roomId: normalized,
      senderId,
      senderName,
      senderRole,
      messageType,
      text: text || '',
      imageUrl: imageUrl || null,
    });
    return toPlain(doc);
  }
  const db = loadStore();
  const msg = {
    _id: createObjectId(),
    roomId: normalized,
    senderId: String(senderId),
    senderName,
    senderRole,
    messageType,
    text: text || '',
    imageUrl: imageUrl || null,
    createdAt: new Date().toISOString(),
  };
  db.messages.push(msg);
  persistStore();
  return { ...msg };
}

/* ---------------- AI CONVERSATIONS (STRICT USER + ROLE ISOLATION) ---------------- */
export async function getAIConversation(userId, role, interviewId) {
  const sid = String(userId);
  const rid = String(interviewId).trim().toUpperCase();
  if (isMongoConnected()) {
    const doc = await AIConversation.findOne({ userId: sid, role, interviewId: rid });
    return doc ? toPlain(doc) : null;
  }
  const db = loadStore();
  const found = db.aiConversations.find(
    (c) => String(c.userId) === sid && c.role === role && c.interviewId.toUpperCase() === rid
  );
  return found ? { ...found, messages: [...found.messages] } : null;
}

export async function appendAIMessages(userId, role, interviewId, newMessages) {
  const sid = String(userId);
  const rid = String(interviewId).trim().toUpperCase();
  const now = new Date().toISOString();

  if (isMongoConnected()) {
    const doc = await AIConversation.findOneAndUpdate(
      { userId: sid, role, interviewId: rid },
      {
        $push: { messages: { $each: newMessages } },
        $set: { updatedAt: new Date(now) },
        $setOnInsert: { createdAt: new Date(now), userId: sid, role, interviewId: rid },
      },
      { new: true, upsert: true }
    );
    return toPlain(doc);
  }

  const db = loadStore();
  let conv = db.aiConversations.find(
    (c) => String(c.userId) === sid && c.role === role && c.interviewId.toUpperCase() === rid
  );
  if (!conv) {
    conv = {
      _id: createObjectId(),
      userId: sid,
      role,
      interviewId: rid,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    db.aiConversations.push(conv);
  }
  conv.messages.push(...newMessages);
  conv.updatedAt = now;
  persistStore();
  return { ...conv, messages: [...conv.messages] };
}

/* ---------------- COMMUNITY ---------------- */
export async function listCommunityPosts({ search = '', difficulty = '', company = '' } = {}) {
  const q = search.trim().toLowerCase();
  const diff = difficulty.trim();
  const comp = company.trim().toLowerCase();

  let posts = [];
  let comments = [];

  if (isMongoConnected()) {
    const filter = {};
    if (diff && ['Easy', 'Medium', 'Hard'].includes(diff)) {
      filter.difficulty = diff;
    }
    posts = (await CommunityPost.find(filter).sort({ createdAt: -1 })).map((d) => toPlain(d));
    comments = (await Comment.find({}).sort({ createdAt: 1 })).map((d) => toPlain(d));
  } else {
    const db = loadStore();
    posts = [...db.communityPosts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    comments = [...db.comments].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    if (diff && ['Easy', 'Medium', 'Hard'].includes(diff)) {
      posts = posts.filter((p) => p.difficulty === diff);
    }
  }

  if (comp) {
    posts = posts.filter((p) => (p.companyName || '').toLowerCase().includes(comp));
  }
  if (q) {
    posts = posts.filter(
      (p) =>
        (p.title || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.companyName || '').toLowerCase().includes(q) ||
        (p.technology || '').toLowerCase().includes(q) ||
        (p.authorName || '').toLowerCase().includes(q)
    );
  }

  const countMap = new Map();
  for (const c of comments) {
    const pid = String(c.postId);
    countMap.set(pid, (countMap.get(pid) || 0) + 1);
  }

  return posts.map((p) => ({
    ...p,
    _id: String(p._id),
    authorId: String(p.authorId),
    likes: Array.isArray(p.likes) ? p.likes.map(String) : [],
    commentCount: countMap.get(String(p._id)) || 0,
  }));
}

export async function findCommunityPostById(id) {
  const sid = String(id);
  if (isMongoConnected()) {
    try {
      const doc = await CommunityPost.findById(sid);
      return doc ? toPlain(doc) : null;
    } catch {
      return null;
    }
  }
  const db = loadStore();
  return db.communityPosts.find((p) => String(p._id) === sid) || null;
}

export async function createCommunityPostRecord(data) {
  if (isMongoConnected()) {
    const doc = await CommunityPost.create(data);
    return { ...toPlain(doc), commentCount: 0 };
  }
  const db = loadStore();
  const post = {
    _id: createObjectId(),
    authorId: String(data.authorId),
    authorName: data.authorName,
    authorRole: data.authorRole,
    title: data.title,
    description: data.description,
    companyName: data.companyName,
    interviewExperience: data.interviewExperience || '',
    questions: Array.isArray(data.questions) ? data.questions : [],
    difficulty: data.difficulty || 'Medium',
    technology: data.technology || 'General',
    likes: [],
    createdAt: new Date().toISOString(),
  };
  db.communityPosts.unshift(post);
  persistStore();
  return { ...post, commentCount: 0 };
}

export async function deleteCommunityPostById(id) {
  const sid = String(id);
  if (isMongoConnected()) {
    await Comment.deleteMany({ postId: sid });
    const res = await CommunityPost.findByIdAndDelete(sid);
    return Boolean(res);
  }
  const db = loadStore();
  const idx = db.communityPosts.findIndex((p) => String(p._id) === sid);
  if (idx === -1) return false;
  db.communityPosts.splice(idx, 1);
  db.comments = db.comments.filter((c) => String(c.postId) !== sid);
  persistStore();
  return true;
}

export async function toggleCommunityPostLike(id, userId) {
  const sid = String(id);
  const uid = String(userId);
  const post = await findCommunityPostById(sid);
  if (!post) return null;

  const currentLikes = Array.isArray(post.likes) ? post.likes.map(String) : [];
  const exists = currentLikes.includes(uid);
  const nextLikes = exists ? currentLikes.filter((l) => l !== uid) : [...currentLikes, uid];

  if (isMongoConnected()) {
    const updated = await CommunityPost.findByIdAndUpdate(
      sid,
      { $set: { likes: nextLikes } },
      { new: true }
    );
    return updated ? toPlain(updated) : null;
  }
  const db = loadStore();
  const idx = db.communityPosts.findIndex((p) => String(p._id) === sid);
  if (idx === -1) return null;
  db.communityPosts[idx] = { ...db.communityPosts[idx], likes: nextLikes };
  persistStore();
  return { ...db.communityPosts[idx] };
}

export async function listCommentsByPostId(postId) {
  const sid = String(postId);
  if (isMongoConnected()) {
    const docs = await Comment.find({ postId: sid }).sort({ createdAt: 1 });
    return docs.map((d) => toPlain(d));
  }
  const db = loadStore();
  return db.comments
    .filter((c) => String(c.postId) === sid)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((c) => ({ ...c }));
}

export async function createCommentRecord({ postId, authorId, authorName, authorRole, content }) {
  if (isMongoConnected()) {
    const doc = await Comment.create({
      postId,
      authorId,
      authorName,
      authorRole,
      content,
    });
    return toPlain(doc);
  }
  const db = loadStore();
  const comment = {
    _id: createObjectId(),
    postId: String(postId),
    authorId: String(authorId),
    authorName,
    authorRole,
    content,
    createdAt: new Date().toISOString(),
  };
  db.comments.push(comment);
  persistStore();
  return { ...comment };
}
