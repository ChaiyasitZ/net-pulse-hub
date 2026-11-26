# Security Specification (Phase 0: Payload-First Security TDD)

## 1. Data Invariants

1. **Zero-Trust Global Default**: Any path not explicitly matched in `/articles/{articleId}`, `/bookmarks/{bookmarkId}`, or `/quizAttempts/{attemptId}` is denied (`allow read, write: if false`).
2. **Strict Identity & Verification**: All write operations require an authenticated user (`request.auth != null`) with a verified email (`request.auth.token.email_verified == true`) and `incoming().ownerId == request.auth.uid`.
3. **Path Variable Hardening**: Every single-document target (`get`, `create`, `update`, `delete`) validates its document ID with `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
4. **Relational Integrity (Master Gate)**: A `Bookmark` or `QuizAttempt` can only be created if the referenced `/articles/{articleId}` exists (or is created atomically in the same batch via `getAfter`) and belongs to the same `request.auth.uid`.
5. **Anti-Update-Gap & Temporal Integrity**: `createdAt` must equal `request.time` on creation and remain immutable on update. `updatedAt` must equal `request.time` on creation and update. `QuizAttempt` records are immutable history logs (`allow update: if false`).
6. **Query Enforcer**: Every `allow list` rule enforces `existing().ownerId == request.auth.uid` on `resource.data`.

## 2. The "Dirty Dozen" Payloads

1. **Payload 1 (Identity Spoofing on Article Create)**: `ownerId: "victim-uid-999"` while authenticated as `"attacker-uid-111"` -> `PERMISSION_DENIED`.
2. **Payload 2 (Unverified Email Write)**: Valid Article payload sent by user with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Payload 3 (Shadow Field Injection on Create)**: Article payload with extra field `"isAdmin": true` -> `PERMISSION_DENIED` via `hasOnly()`.
4. **Payload 4 (Path Variable Poisoning)**: Creating `/articles/bad$id!with@spaces` -> `PERMISSION_DENIED` via `isValidId()`.
5. **Payload 5 (Denial of Wallet / Oversized Summary)**: Article with `summaryTH` length 5,000 (> 2000 limit) -> `PERMISSION_DENIED`.
6. **Payload 6 (Unbounded Array Attack)**: Article with 15 `tags` (> 10 max) -> `PERMISSION_DENIED`.
7. **Payload 7 (Array Type Poisoning)**: Article with `tags: [12345]` (non-string element at index 0) -> `PERMISSION_DENIED`.
8. **Payload 8 (Invalid Category Enum)**: Article with `category: "Crypto Mining"` -> `PERMISSION_DENIED`.
9. **Payload 9 (Timestamp Forgery on Create)**: Article with client-forged past `createdAt` (`createdAt != request.time`) -> `PERMISSION_DENIED`.
10. **Payload 10 (Immutable Field Mutation on Update)**: Updating an Article's `ownerId` or `createdAt` or `sourceUrl` -> `PERMISSION_DENIED` via `affectedKeys().hasOnly(...)`.
11. **Payload 11 (Orphaned Bookmark Creation)**: Creating `/bookmarks/bm-1` pointing to a non-existent or other-user's `articleId` -> `PERMISSION_DENIED`.
12. **Payload 12 (Cross-Tenant List Scraping)**: Listing `/bookmarks` or `/articles` without filtering `ownerId == request.auth.uid` -> `PERMISSION_DENIED`.
