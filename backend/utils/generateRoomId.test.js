import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAccessAIForRole,
  generateRoomId,
  isValidDifficulty,
  isValidEmail,
  isValidRole,
  isValidRoomId,
  normalizeRoomId,
} from './generateRoomId.js';

test('generateRoomId produces valid NC-XXXXXX code', () => {
  const id = generateRoomId(6);
  assert.equal(isValidRoomId(id), true);
  assert.match(id, /^NC-[A-Z0-9]{6}$/);
});

test('normalizeRoomId cleans whitespace and uppercases', () => {
  assert.equal(normalizeRoomId(' nc-4k8p2m '), 'NC-4K8P2M');
});

test('isValidEmail accepts valid emails and rejects bad ones', () => {
  assert.equal(isValidEmail('rahul.sharma@nodeconnect.in'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail(''), false);
});

test('isValidRole accepts only interviewer and interviewee', () => {
  assert.equal(isValidRole('interviewer'), true);
  assert.equal(isValidRole('interviewee'), true);
  assert.equal(isValidRole('admin'), false);
});

test('canAccessAIForRole strictly isolates interviewer and interviewee AI', () => {
  assert.equal(canAccessAIForRole('interviewer', 'interviewer'), true);
  assert.equal(canAccessAIForRole('interviewee', 'interviewee'), true);
  assert.equal(canAccessAIForRole('interviewer', 'interviewee'), false);
  assert.equal(canAccessAIForRole('interviewee', 'interviewer'), false);
});

test('isValidDifficulty validates Easy, Medium, Hard', () => {
  assert.equal(isValidDifficulty('Easy'), true);
  assert.equal(isValidDifficulty('Medium'), true);
  assert.equal(isValidDifficulty('Hard'), true);
  assert.equal(isValidDifficulty('Extreme'), false);
});
