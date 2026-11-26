import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { INITIAL_ARTICLES, INITIAL_GLOSSARY, RSS_FEED_SOURCES } from './src/data/seedData';
import {
  deduplicateArticlesByUrl,
  generateDeterministicId,
  parseRssXmlItems,
  VALID_CATEGORIES,
  VALID_DIFFICULTIES,
} from './src/utils/networkNewsLogic';
import type {
  DifficultyLevel,
  NetworkCategory,
  NewsArticle,
  QuizQuestion,
  RawRssItem,
} from './src/types/news';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please check the Settings > Secrets panel in AI Studio.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Server-side in-memory article store initialized with curated enterprise network articles
let articleStore: NewsArticle[] = [...INITIAL_ARTICLES];
let lastRefreshedAt: string = new Date().toISOString();

async function fetchSingleFeed(
  feed: (typeof RSS_FEED_SOURCES)[number]
): Promise<{ feedId: string; name: string; items: RawRssItem[]; ok: boolean; error?: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'NetPulse-RSS-Reader/1.0 (+https://aistudio.google.com)',
        Accept: 'application/rss+xml, application/xml, text/xml, application/atom+xml, */*',
      },
    });
    if (!res.ok) {
      return {
        feedId: feed.id,
        name: feed.name,
        items: [],
        ok: false,
        error: `HTTP ${res.status}`,
      };
    }
    const xml = await res.text();
    const items = parseRssXmlItems(xml, feed.name, feed.defaultCategory, 2);
    return {
      feedId: feed.id,
      name: feed.name,
      items,
      ok: true,
    };
  } catch (err) {
    return {
      feedId: feed.id,
      name: feed.name,
      items: [],
      ok: false,
      error: err instanceof Error ? err.message : 'Timeout or network error',
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function summarizeRawItemsWithGemini(rawItems: RawRssItem[]): Promise<NewsArticle[]> {
  if (rawItems.length === 0) {
    return [];
  }

  const ai = createGeminiClient();
  const promptPayload = rawItems.map((item, idx) => ({
    index: idx,
    title: item.title,
    sourceName: item.sourceName,
    sourceUrl: item.sourceUrl,
    publishedAt: item.publishedAt,
    defaultCategory: item.defaultCategory,
    snippet: item.rawSnippet,
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `วิเคราะห์รายการข่าวเครือข่ายและความปลอดภัยไซเบอร์ต่อไปนี้สำหรับวิศวกรเครือข่าย (Network & Security Engineers):
${JSON.stringify(promptPayload, null, 2)}`,
    config: {
      systemInstruction: `คุณคือ Senior Principal Network & Security Architect ที่เขียนสรุปข่าวให้วิศวกรเครือข่ายในประเทศไทย
กฎสำคัญ:
1. สรุปเฉพาะข้อเท็จจริงที่ปรากฏในหัวข้อและ snippet ต้นฉบับเท่านั้น ห้ามคาดเดาตัวเลข CVE เวอร์ชันซอฟต์แวร์ หรือหมายเลข RFC ที่ไม่มีในข้อมูล
2. เขียน summaryTH เป็นภาษาไทยความยาว 2-3 ประโยคที่กระชับ ใช้ศัพท์เทคนิคเครือข่ายอย่างถูกต้อง (เช่น BGP, RPKI, EVPN-VXLAN, Zero-Day, Control Plane, SD-WAN) โดยไม่คัดลอกเนื้อหาเต็มเพื่อเคารพลิขสิทธิ์
3. เขียน eli5TH เป็นการอธิบาย "ผลกระทบเชิงปฏิบัติการหน้างาน (Operational Impact & Actionable Takeaway)" เป็นภาษาไทยที่เข้าใจง่ายสำหรับทีม Network Ops
4. จัดหมวดหมู่ (category) ให้ตรงกับหนึ่งใน: "Routing & Switching", "Security", "Cloud Networking", "Wireless", "SD-WAN/SASE", "Automation/NetDevOps", "Outage & Incident"
5. ประเมินระดับความลึกเชิงเทคนิค (difficulty) เป็นหนึ่งใน: "beginner", "intermediate", "advanced"
6. สกัด tags 3-5 คำที่เกี่ยวข้อง และสร้างคำถาม quiz ท้ายข่าว 3 ข้อ (ตัวเลือก 4 ข้อ พร้อมคำอธิบายเฉลยภาษาไทย)`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            index: { type: Type.INTEGER },
            summaryTH: { type: Type.STRING },
            summaryEN: { type: Type.STRING },
            eli5TH: { type: Type.STRING },
            category: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            quiz: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  questionTH: { type: Type.STRING },
                  optionsTH: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanationTH: { type: Type.STRING },
                },
                required: ['questionTH', 'optionsTH', 'correctIndex', 'explanationTH'],
              },
            },
          },
          required: ['index', 'summaryTH', 'summaryEN', 'eli5TH', 'category', 'difficulty', 'tags', 'quiz'],
        },
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '[]').trim()) as Array<{
    index: number;
    summaryTH: string;
    summaryEN: string;
    eli5TH: string;
    category: string;
    difficulty: string;
    tags: string[];
    quiz: QuizQuestion[];
  }>;

  return rawItems.map((raw, idx) => {
    const matched = parsed.find((p) => p.index === idx) || parsed[idx];
    const safeCategory: NetworkCategory = VALID_CATEGORIES.includes(
      matched?.category as NetworkCategory
    )
      ? (matched.category as NetworkCategory)
      : raw.defaultCategory;

    const safeDifficulty: DifficultyLevel = VALID_DIFFICULTIES.includes(
      matched?.difficulty as DifficultyLevel
    )
      ? (matched.difficulty as DifficultyLevel)
      : 'intermediate';

    const safeTags = Array.isArray(matched?.tags)
      ? matched.tags
          .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
          .map((t) => t.trim().slice(0, 48))
          .slice(0, 6)
      : [safeCategory];

    const safeQuiz: QuizQuestion[] = Array.isArray(matched?.quiz)
      ? matched.quiz
          .filter(
            (q) =>
              q &&
              typeof q.questionTH === 'string' &&
              Array.isArray(q.optionsTH) &&
              q.optionsTH.length >= 2
          )
          .slice(0, 3)
          .map((q) => ({
            questionTH: q.questionTH,
            optionsTH: q.optionsTH.slice(0, 4),
            correctIndex:
              typeof q.correctIndex === 'number' &&
              q.correctIndex >= 0 &&
              q.correctIndex < q.optionsTH.length
                ? q.correctIndex
                : 0,
            explanationTH: q.explanationTH || '',
          }))
      : [];

    return {
      id: generateDeterministicId(raw.sourceUrl),
      title: raw.title.slice(0, 290),
      sourceUrl: raw.sourceUrl.slice(0, 950),
      sourceName: raw.sourceName.slice(0, 95),
      publishedAt: raw.publishedAt,
      summaryTH: (matched?.summaryTH || raw.rawSnippet || raw.title).slice(0, 1900),
      summaryEN: (matched?.summaryEN || raw.rawSnippet || raw.title).slice(0, 1400),
      eli5TH: (matched?.eli5TH || '').slice(0, 1900),
      category: safeCategory,
      difficulty: safeDifficulty,
      tags: safeTags.length > 0 ? safeTags : [safeCategory],
      quiz: safeQuiz,
    };
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // 1. Get initial articles, glossary, and RSS feed directory
  app.get('/api/articles', (_req, res) => {
    res.json({
      articles: articleStore,
      glossary: INITIAL_GLOSSARY,
      feeds: RSS_FEED_SOURCES,
      lastRefreshedAt,
    });
  });

  // 2. Fetch live RSS feeds, deduplicate by URL, and summarize new items via Gemini
  app.post('/api/refresh', async (req, res) => {
    try {
      const requestedFeedIds: string[] | undefined = Array.isArray(req.body?.feedIds)
        ? req.body.feedIds
        : undefined;

      const targetFeeds =
        requestedFeedIds && requestedFeedIds.length > 0
          ? RSS_FEED_SOURCES.filter((f) => requestedFeedIds.includes(f.id))
          : RSS_FEED_SOURCES.slice(0, 5);

      const feedResults = await Promise.all(targetFeeds.map((f) => fetchSingleFeed(f)));

      const existingUrls = new Set(articleStore.map((a) => a.sourceUrl.trim().toLowerCase()));
      const newRawItems: RawRssItem[] = [];

      for (const result of feedResults) {
        for (const item of result.items) {
          const normUrl = item.sourceUrl.trim().toLowerCase();
          if (!existingUrls.has(normUrl) && newRawItems.length < 4) {
            existingUrls.add(normUrl);
            newRawItems.push(item);
          }
        }
      }

      let newlySummarized: NewsArticle[] = [];
      let aiWarning: string | null = null;

      if (newRawItems.length > 0) {
        try {
          newlySummarized = await summarizeRawItemsWithGemini(newRawItems);
        } catch (geminiError) {
          aiWarning =
            geminiError instanceof Error
              ? geminiError.message
              : 'Failed to call Gemini API for summarization.';
          return res.status(502).json({
            error: aiWarning,
            feedStatuses: feedResults.map((r) => ({
              feedId: r.feedId,
              name: r.name,
              ok: r.ok,
              itemsFound: r.items.length,
              error: r.error,
            })),
          });
        }
      }

      const { added, merged } = deduplicateArticlesByUrl(articleStore, newlySummarized);
      articleStore = merged;
      lastRefreshedAt = new Date().toISOString();

      return res.json({
        addedCount: added.length,
        addedArticles: added,
        articles: articleStore,
        lastRefreshedAt,
        aiWarning,
        feedStatuses: feedResults.map((r) => ({
          feedId: r.feedId,
          name: r.name,
          ok: r.ok,
          itemsFound: r.items.length,
          error: r.error,
        })),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected server error during RSS refresh';
      return res.status(500).json({ error: message });
    }
  });

  // 3. On-demand Gemini technical operational impact (ELI5 for Network Engineers) & Quiz generator
  app.post('/api/analyze', async (req, res) => {
    try {
      const { articleId, title, summaryTH, summaryEN, category, tags } = req.body || {};
      if (!title || typeof title !== 'string') {
        return res.status(400).json({ error: 'กรุณาระบุหัวข้อข่าวที่ต้องการวิเคราะห์' });
      }

      const ai = createGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `วิเคราะห์ข่าวเครือข่ายนี้เชิงลึกสำหรับวิศวกรที่ดูแลระบบจริง:
หัวข้อ: ${title}
หมวดหมู่: ${category || 'Routing & Switching'}
สรุปไทย: ${summaryTH || ''}
สรุปอังกฤษ: ${summaryEN || ''}
แท็ก: ${Array.isArray(tags) ? tags.join(', ') : ''}`,
        config: {
          systemInstruction: `คุณคือ Principal Network Architect
1. สรุปเฉพาะสิ่งที่มีในข้อมูลข่าว ห้ามเดาตัวเลข CVE หรือเวอร์ชันที่ไม่ได้ระบุ
2. เขียน eli5TH เป็นการอธิบายแบบเข้าใจง่ายแต่ตรงประเด็นสำหรับคนทำงาน Network Ops (ระบุว่าข่าวนี้เกี่ยวข้องกับโปรโตคอลใด กระทบส่วนไหนของสถาปัตยกรรม และแนวทางตรวจสอบเบื้องต้นคืออะไร)
3. สร้างคำถาม Quiz ทดสอบความเข้าใจท้ายข่าว 3 ข้อ (4 ตัวเลือก พร้อมคำอธิบายเฉลยภาษาไทย)`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              eli5TH: { type: Type.STRING },
              quiz: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    questionTH: { type: Type.STRING },
                    optionsTH: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanationTH: { type: Type.STRING },
                  },
                  required: ['questionTH', 'optionsTH', 'correctIndex', 'explanationTH'],
                },
              },
            },
            required: ['eli5TH', 'quiz'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        eli5TH: string;
        quiz: QuizQuestion[];
      };

      const safeEli5 = (parsed.eli5TH || '').slice(0, 1900);
      const safeQuiz = Array.isArray(parsed.quiz) ? parsed.quiz.slice(0, 3) : [];

      if (articleId) {
        articleStore = articleStore.map((art) =>
          art.id === articleId
            ? {
                ...art,
                eli5TH: safeEli5 || art.eli5TH,
                quiz: safeQuiz.length > 0 ? safeQuiz : art.quiz,
              }
            : art
        );
      }

      return res.json({
        articleId,
        eli5TH: safeEli5,
        quiz: safeQuiz,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'ไม่สามารถเรียกใช้ Gemini API เพื่อวิเคราะห์ข่าวได้';
      return res.status(502).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`NetPulse server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
