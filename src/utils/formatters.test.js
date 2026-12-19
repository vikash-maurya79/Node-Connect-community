import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInviteLink,
  extractRoomIdFromInput,
  formatRoleLabel,
  getInitials,
} from './formatters.js';

test('getInitials computes proper 1-2 character initials', () => {
  assert.equal(getInitials('Rahul Sharma'), 'RS');
  assert.equal(getInitials('Priya'), 'PR');
  assert.equal(getInitials(''), 'NC');
});

test('buildInviteLink and extractRoomIdFromInput round-trip room IDs', () => {
  const link = buildInviteLink('nc-ab12cd', 'https://nodeconnect.example');
  assert.equal(link, 'https://nodeconnect.example/interview/NC-AB12CD');
  assert.equal(extractRoomIdFromInput(link), 'NC-AB12CD');
  assert.equal(extractRoomIdFromInput('  nc-xy98za '), 'NC-XY98ZA');
});

test('formatRoleLabel maps roles to readable prose', () => {
  assert.equal(formatRoleLabel('interviewer'), 'Interviewer');
  assert.equal(formatRoleLabel('interviewee'), 'Interviewee');
  assert.equal(formatRoleLabel('unknown'), 'Member');
});
