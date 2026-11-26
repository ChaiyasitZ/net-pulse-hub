import type {
  DifficultyLevel,
  FilterOptions,
  GlossaryTerm,
  NetworkCategory,
  NewsArticle,
  QuizQuestion,
  RawRssItem,
} from '../types/news';

export const VALID_CATEGORIES: readonly NetworkCategory[] = [
  'Routing & Switching',
  'Security',
  'Cloud Networking',
  'Wireless',
  'SD-WAN/SASE',
  'Automation/NetDevOps',
  'Outage & Incident',
] as const;

export const VALID_DIFFICULTIES: readonly DifficultyLevel[] = [
  'beginner',
  'intermediate',
  'advanced',
] as const;

export const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;

/**
 * Generates a deterministic, URL-safe Firestore document ID (^[a-zA-Z0-9_\-]+$, max 64 chars)
 * from an article's canonical source URL to prevent duplicates across RSS refreshes.
 */
export function generateDeterministicId(sourceUrl: string): string {
  const normalized = sourceUrl.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '');
  let hash1 = 0x811c9dc5;
  let hash2 = 0x01000193;
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized.charCodeAt(i);
    hash1 ^= ch;
    hash1 = Math.imul(hash1, 0x01000193);
    hash2 ^= ch;
    hash2 = Math.imul(hash2, 0x85ebca6b);
  }
  const slug = normalized
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const h1 = (hash1 >>> 0).toString(16).padStart(8, '0');
  const h2 = (hash2 >>> 0).toString(16).padStart(8, '0');
  return `art-${slug || 'item'}-${h1}${h2}`.slice(0, 64);
}

/**
 * Deduplicates incoming articles against existing articles by canonical sourceUrl or ID.
 */
export function deduplicateArticlesByUrl(
  existing: NewsArticle[],
  incoming: NewsArticle[]
): { added: NewsArticle[]; merged: NewsArticle[] } {
  const seenUrls = new Set<string>();
  const seenIds = new Set<string>();

  for (const item of existing) {
    seenUrls.add(item.sourceUrl.trim().toLowerCase());
    seenIds.add(item.id);
  }

  const added: NewsArticle[] = [];
  for (const item of incoming) {
    const normUrl = item.sourceUrl.trim().toLowerCase();
    if (!normUrl || seenUrls.has(normUrl) || seenIds.has(item.id)) {
      continue;
    }
    seenUrls.add(normUrl);
    seenIds.add(item.id);
    added.push(item);
  }

  const merged = [...added, ...existing].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return { added, merged };
}

/**
 * Filters and sorts articles by query, category, difficulty, source, and bookmark state.
 */
export function filterAndSortArticles(
  articles: NewsArticle[],
  options: FilterOptions
): NewsArticle[] {
  const query = options.searchQuery.trim().toLowerCase();

  return articles
    .filter((article) => {
      if (options.onlyBookmarked && options.bookmarkedIds) {
        if (!options.bookmarkedIds.has(article.id)) {
          return false;
        }
      }
      if (options.category !== 'ALL' && article.category !== options.category) {
        return false;
      }
      if (options.difficulty !== 'ALL' && article.difficulty !== options.difficulty) {
        return false;
      }
      if (options.sourceName !== 'ALL' && article.sourceName !== options.sourceName) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [
        article.title,
        article.summaryTH,
        article.summaryEN,
        article.eli5TH,
        article.sourceName,
        article.category,
        ...article.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    })
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

/**
 * Automatically matches Glossary terms that appear in an article's title, summaries, or tags.
 */
export function matchGlossaryTermsForArticle(
  article: NewsArticle,
  glossary: GlossaryTerm[]
): GlossaryTerm[] {
  const combinedText = [
    article.title,
    article.summaryTH,
    article.summaryEN,
    article.eli5TH,
    ...article.tags,
  ]
    .join(' ')
    .toLowerCase();

  return glossary.filter((term) => {
    if (combinedText.includes(term.acronym.toLowerCase())) {
      return true;
    }
    return term.keywords.some((kw) => combinedText.includes(kw.toLowerCase()));
  });
}

/**
 * Calculates quiz score and percentage for an article's comprehension test.
 */
export function calculateQuizResult(
  questions: QuizQuestion[],
  answers: Record<number, number>
): { score: number; total: number; percentage: number; passed: boolean } {
  const total = questions.length;
  if (total === 0) {
    return { score: 0, total: 0, percentage: 0, passed: false };
  }
  let score = 0;
  questions.forEach((q, idx) => {
    if (answers[idx] === q.correctIndex) {
      score += 1;
    }
  });
  const percentage = Math.round((score / total) * 100);
  return {
    score,
    total,
    percentage,
    passed: percentage >= 66,
  };
}

/**
 * Pure XML parser for RSS 2.0 (<item>) and Atom (<entry>) feeds.
 * Strips HTML tags and truncates snippet to respect copyright (never stores full article text).
 */
export function parseRssXmlItems(
  xmlText: string,
  sourceName: string,
  defaultCategory: NetworkCategory,
  maxItems = 5
): RawRssItem[] {
  if (!xmlText || typeof xmlText !== 'string') {
    return [];
  }

  const items: RawRssItem[] = [];
  const blockRegex = /<(?:item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/(?:item|entry)>/gi;
  let match: RegExpExecArray | null;

  while ((match = blockRegex.exec(xmlText)) !== null && items.length < maxItems) {
    const block = match[1];

    const title = extractXmlTag(block, 'title');
    let link = extractXmlTag(block, 'link');
    if (!link) {
      const hrefMatch = block.match(/<link[^>]+href=["']([^"']+)["']/i);
      if (hrefMatch) {
        link = hrefMatch[1];
      }
    }
    const pubDateRaw =
      extractXmlTag(block, 'pubDate') ||
      extractXmlTag(block, 'published') ||
      extractXmlTag(block, 'updated') ||
      extractXmlTag(block, 'dc:date');

    const descRaw =
      extractXmlTag(block, 'description') ||
      extractXmlTag(block, 'summary') ||
      extractXmlTag(block, 'content:encoded') ||
      '';

    const cleanTitle = cleanHtmlEntities(stripHtmlTags(title)).trim().slice(0, 280);
    const cleanLink = cleanHtmlEntities(link).trim();
    if (!cleanTitle || !cleanLink || !/^https?:\/\//i.test(cleanLink)) {
      continue;
    }

    // Only keep a short 350-char snippet for AI summarization; never keep full article body
    const cleanSnippet = cleanHtmlEntities(stripHtmlTags(descRaw))
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 350);

    let publishedAt = new Date().toISOString();
    if (pubDateRaw) {
      const parsed = new Date(pubDateRaw.trim());
      if (!Number.isNaN(parsed.getTime())) {
        publishedAt = parsed.toISOString();
      }
    }

    items.push({
      title: cleanTitle,
      sourceUrl: cleanLink,
      sourceName,
      publishedAt,
      rawSnippet: cleanSnippet || cleanTitle,
      defaultCategory,
    });
  }

  return items;
}

function extractXmlTag(xml: string, tagName: string): string {
  const regex = new RegExp(
    `<${tagName}(?:\\s[^>]*)?>\\s*(?:<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|([\\s\\S]*?))\\s*<\\/${tagName}>`,
    'i'
  );
  const m = xml.match(regex);
  if (!m) return '';
  return (m[1] !== undefined ? m[1] : m[2]) || '';
}

function stripHtmlTags(input: string): string {
  return input.replace(/<[^>]*>/g, ' ');
}

function cleanHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)));
}

/**
 * Programmatic validation matching firebase-blueprint.json and firestore.rules
 * so client writes and tests verify exact schema and security constraints.
 */
export function validateArticlePayload(
  docId: string,
  payload: Record<string, unknown>,
  authContext: { uid: string | null; emailVerified: boolean; serverTimeMs: number },
  existingPayload?: Record<string, unknown>
): { allowed: boolean; reason?: string } {
  if (!authContext.uid) {
    return { allowed: false, reason: 'Unauthenticated request' };
  }
  if (!authContext.emailVerified) {
    return { allowed: false, reason: 'Email not verified' };
  }
  if (!docId || docId.length > 128 || !ID_REGEX.test(docId)) {
    return { allowed: false, reason: 'Invalid document ID format' };
  }

  const requiredKeys = [
    'ownerId',
    'title',
    'sourceUrl',
    'sourceName',
    'publishedAt',
    'summaryTH',
    'summaryEN',
    'eli5TH',
    'category',
    'difficulty',
    'tags',
    'createdAt',
    'updatedAt',
  ];

  const keys = Object.keys(payload);
  for (const req of requiredKeys) {
    if (!keys.includes(req)) {
      return { allowed: false, reason: `Missing required key: ${req}` };
    }
  }
  for (const k of keys) {
    if (!requiredKeys.includes(k)) {
      return { allowed: false, reason: `Shadow key forbidden: ${k}` };
    }
  }

  if (typeof payload.ownerId !== 'string' || payload.ownerId !== authContext.uid || !ID_REGEX.test(payload.ownerId)) {
    return { allowed: false, reason: 'Identity spoofing: ownerId mismatch' };
  }
  if (typeof payload.title !== 'string' || payload.title.length < 2 || payload.title.length > 300) {
    return { allowed: false, reason: 'Invalid title bounds' };
  }
  if (typeof payload.sourceUrl !== 'string' || payload.sourceUrl.length < 8 || payload.sourceUrl.length > 1000) {
    return { allowed: false, reason: 'Invalid sourceUrl bounds' };
  }
  if (typeof payload.sourceName !== 'string' || payload.sourceName.length < 2 || payload.sourceName.length > 100) {
    return { allowed: false, reason: 'Invalid sourceName bounds' };
  }
  if (typeof payload.publishedAt !== 'string' || payload.publishedAt.length < 10 || payload.publishedAt.length > 64) {
    return { allowed: false, reason: 'Invalid publishedAt bounds' };
  }
  if (typeof payload.summaryTH !== 'string' || payload.summaryTH.length < 10 || payload.summaryTH.length > 2000) {
    return { allowed: false, reason: 'Invalid summaryTH bounds' };
  }
  if (typeof payload.summaryEN !== 'string' || payload.summaryEN.length < 5 || payload.summaryEN.length > 1500) {
    return { allowed: false, reason: 'Invalid summaryEN bounds' };
  }
  if (typeof payload.eli5TH !== 'string' || payload.eli5TH.length > 2000) {
    return { allowed: false, reason: 'Invalid eli5TH bounds' };
  }
  if (!VALID_CATEGORIES.includes(payload.category as NetworkCategory)) {
    return { allowed: false, reason: 'Invalid category enum' };
  }
  if (!VALID_DIFFICULTIES.includes(payload.difficulty as DifficultyLevel)) {
    return { allowed: false, reason: 'Invalid difficulty enum' };
  }
  if (!Array.isArray(payload.tags) || payload.tags.length > 10) {
    return { allowed: false, reason: 'Invalid tags array size' };
  }
  if (
    payload.tags.length > 0 &&
    (typeof payload.tags[0] !== 'string' || payload.tags[0].length < 1 || payload.tags[0].length > 64)
  ) {
    return { allowed: false, reason: 'Invalid tags element type or size' };
  }

  if (!existingPayload) {
    if (payload.createdAt !== authContext.serverTimeMs || payload.updatedAt !== authContext.serverTimeMs) {
      return { allowed: false, reason: 'Temporal integrity failure on create' };
    }
  } else {
    const allowedMutable = new Set(['summaryTH', 'eli5TH', 'category', 'difficulty', 'tags', 'updatedAt']);
    for (const k of requiredKeys) {
      if (payload[k] !== existingPayload[k] && !allowedMutable.has(k)) {
        return { allowed: false, reason: `Immutable field mutated on update: ${k}` };
      }
    }
    if (payload.updatedAt !== authContext.serverTimeMs) {
      return { allowed: false, reason: 'Temporal integrity failure on update' };
    }
  }

  return { allowed: true };
}
