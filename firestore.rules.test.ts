import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validateArticlePayload } from './src/utils/networkNewsLogic';

const SERVER_TIME = 1795700000000;
const VALID_AUTH = { uid: 'eng-user-01', emailVerified: true, serverTimeMs: SERVER_TIME };

function createValidPayload(): Record<string, unknown> {
  return {
    ownerId: 'eng-user-01',
    title: 'BGP FlowSpec DDoS Mitigation Best Practices',
    sourceUrl: 'https://blog.apnic.net/2026/11/25/bgp-flowspec-ddos',
    sourceName: 'APNIC Blog',
    publishedAt: '2026-11-25T08:00:00.000Z',
    summaryTH: 'แนวทางการใช้ BGP FlowSpec ตามมาตรฐาน RFC 8955 เพื่อกระจายกฎกรองทราฟฟิก DDoS ไปยังขอบเครือข่ายอัตโนมัติ',
    summaryEN: 'Operational guide for deploying BGP FlowSpec (RFC 8955) across service provider peering routers.',
    eli5TH: 'ใช้ BGP ส่งกฎ Firewall ไปบล็อก DDoS ที่เราเตอร์ต้นทางแทนการทำ Blackhole ทั้ง IP',
    category: 'Routing & Switching',
    difficulty: 'advanced',
    tags: ['BGP', 'FlowSpec', 'RFC 8955', 'DDoS'],
    createdAt: SERVER_TIME,
    updatedAt: SERVER_TIME,
  };
}

test('Phase 0 Security TDD: Valid payload passes all Eight-Pillars checks', () => {
  const res = validateArticlePayload('art-apnic-flowspec-1', createValidPayload(), VALID_AUTH);
  assert.equal(res.allowed, true);
});

test('Dirty Dozen #1 (Identity Spoofing): Rejects create when ownerId != request.auth.uid', () => {
  const payload = { ...createValidPayload(), ownerId: 'victim-uid-999' };
  const res = validateArticlePayload('art-1', payload, VALID_AUTH);
  assert.equal(res.allowed, false);
});

test('Dirty Dozen #2 (Unverified Email): Rejects write when email_verified is false', () => {
  const res = validateArticlePayload('art-1', createValidPayload(), {
    ...VALID_AUTH,
    emailVerified: false,
  });
  assert.equal(res.allowed, false);
});

test('Dirty Dozen #3 (Shadow Field Injection): Rejects payload with extra undocumented field', () => {
  const payload = { ...createValidPayload(), isAdmin: true };
  const res = validateArticlePayload('art-1', payload, VALID_AUTH);
  assert.equal(res.allowed, false);
});

test('Dirty Dozen #4 (Path Variable Poisoning): Rejects malformed document ID', () => {
  const res = validateArticlePayload('bad$id!with/slash', createValidPayload(), VALID_AUTH);
  assert.equal(res.allowed, false);
});

test('Dirty Dozen #5 (Denial of Wallet / Oversized String): Rejects summaryTH > 2000 chars', () => {
  const payload = { ...createValidPayload(), summaryTH: 'ก'.repeat(2005) };
  const res = validateArticlePayload('art-1', payload, VALID_AUTH);
  assert.equal(res.allowed, false);
});

test('Dirty Dozen #6 (Unbounded Array Attack): Rejects tags array with > 10 items', () => {
  const payload = {
    ...createValidPayload(),
    tags: Array.from({ length: 12 }, (_, i) => `TAG-${i}`),
  };
  const res = validateArticlePayload('art-1', payload, VALID_AUTH);
  assert.equal(res.allowed, false);
});

test('Dirty Dozen #7 (Array Element Type Poisoning): Rejects non-string tag elements', () => {
  const payload = { ...createValidPayload(), tags: [99999] };
  const res = validateArticlePayload('art-1', payload, VALID_AUTH);
  assert.equal(res.allowed, false);
});

test('Dirty Dozen #8 (Invalid Category Enum): Rejects category outside network taxonomy', () => {
  const payload = { ...createValidPayload(), category: 'Crypto Web3' };
  const res = validateArticlePayload('art-1', payload, VALID_AUTH);
  assert.equal(res.allowed, false);
});

test('Dirty Dozen #9 (Timestamp Forgery on Create): Rejects forged past createdAt', () => {
  const payload = { ...createValidPayload(), createdAt: SERVER_TIME - 60000 };
  const res = validateArticlePayload('art-1', payload, VALID_AUTH);
  assert.equal(res.allowed, false);
});

test('Dirty Dozen #10 (Immutable Field Mutation on Update): Rejects changing sourceUrl on update', () => {
  const existing = createValidPayload();
  const updated = {
    ...existing,
    sourceUrl: 'https://evil.example.com/phishing',
    updatedAt: SERVER_TIME + 5000,
  };
  const res = validateArticlePayload(
    'art-1',
    updated,
    { ...VALID_AUTH, serverTimeMs: SERVER_TIME + 5000 },
    existing
  );
  assert.equal(res.allowed, false);
});

test('Dirty Dozen #11 & #12 (Static Rule Invariants in firestore.rules): Verifies production rules file contains all mandatory guards', () => {
  const rulesText = fs.readFileSync('firestore.rules', 'utf-8');
  assert.ok(rulesText.includes("rules_version = '2';"));
  assert.ok(rulesText.includes('allow read, write: if false;'));
  assert.ok(rulesText.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesText.includes('ownsParentArticle(incoming().articleId)'));
  assert.ok(rulesText.includes('allow list: if isSignedIn() && existing().ownerId == request.auth.uid;'));
  assert.ok(rulesText.includes("affectedKeys().hasOnly(['summaryTH', 'eli5TH', 'category', 'difficulty', 'tags', 'updatedAt'])"));
});
