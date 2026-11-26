/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Bookmark,
  BookOpen,
  ExternalLink,
  LogIn,
  LogOut,
  Moon,
  RefreshCw,
  Search,
  Sun,
  Trash2,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { INITIAL_ARTICLES, INITIAL_GLOSSARY, NETWORK_CATEGORIES, RSS_FEED_SOURCES } from './data/seedData';
import {
  deduplicateArticlesByUrl,
  filterAndSortArticles,
} from './utils/networkNewsLogic';
import type {
  BookmarkRecord,
  DifficultyLevel,
  GlossaryTerm,
  NetworkCategory,
  NewsArticle,
  QuizAttemptRecord,
  RssFeedSource,
} from './types/news';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ArticleDetailPanel } from './components/ArticleDetailPanel';
import { GlossaryView } from './components/GlossaryView';
import { RssSourcesView, type FeedStatusRecord } from './components/RssSourcesView';

type ActiveTab = 'feed' | 'glossary' | 'bookmarks' | 'sources';

const LOCAL_BOOKMARKS_KEY = 'netpulse_th_bookmarks_v1';
const LOCAL_QUIZ_KEY = 'netpulse_th_quiz_attempts_v1';

const DIFFICULTY_TEXT: Record<DifficultyLevel, string> = {
  beginner: 'พื้นฐาน (CCNA)',
  intermediate: 'ปฏิบัติการ (CCNP)',
  advanced: 'สถาปัตยกรรม (CCIE)',
};

export function NetPulseApp() {
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('feed');
  const [articles, setArticles] = useState<NewsArticle[]>(INITIAL_ARTICLES);
  const [glossary, setGlossary] = useState<GlossaryTerm[]>(INITIAL_GLOSSARY);
  const [feeds, setFeeds] = useState<RssFeedSource[]>(RSS_FEED_SOURCES);
  const [selectedFeedIds, setSelectedFeedIds] = useState<string[]>([
    'feed-cloudflare',
    'feed-cisa',
    'feed-packetpushers',
    'feed-apnic',
    'feed-bleeping',
  ]);
  const [feedStatuses, setFeedStatuses] = useState<FeedStatusRecord[]>([]);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>(new Date().toISOString());

  // Filter & Search States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<NetworkCategory | 'ALL'>('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'ALL'>('ALL');
  const [selectedSource, setSelectedSource] = useState<string>('ALL');

  // Detail & Glossary Highlight States
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [highlightedGlossaryId, setHighlightedGlossaryId] = useState<string | null>(null);

  // Async & Status States
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  // Auth & Persistence States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_BOOKMARKS_KEY);
      return saved ? (JSON.parse(saved) as BookmarkRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_QUIZ_KEY);
      return saved ? (JSON.parse(saved) as QuizAttemptRecord[]) : [];
    } catch {
      return [];
    }
  });

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Initial fetch from /api/articles
  useEffect(() => {
    let mounted = true;
    async function loadInitialFeed() {
      try {
        const res = await fetch('/api/articles');
        if (!res.ok) return;
        const data = await res.json();
        if (!mounted) return;
        if (Array.isArray(data.articles) && data.articles.length > 0) {
          setArticles((prev) => deduplicateArticlesByUrl(prev, data.articles).merged);
        }
        if (Array.isArray(data.glossary) && data.glossary.length > 0) {
          setGlossary(data.glossary);
        }
        if (Array.isArray(data.feeds) && data.feeds.length > 0) {
          setFeeds(data.feeds);
        }
        if (data.lastRefreshedAt) {
          setLastRefreshedAt(data.lastRefreshedAt);
        }
      } catch {
        // Fallback to deterministic seed data already in state
      }
    }
    void loadInitialFeed();
    return () => {
      mounted = false;
    };
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Firestore real-time listeners when authenticated
  useEffect(() => {
    if (!isAuthReady || !currentUser) {
      return;
    }

    const uid = currentUser.uid;
    const articlesQuery = query(collection(db, 'articles'), where('ownerId', '==', uid));
    const bookmarksQuery = query(collection(db, 'bookmarks'), where('ownerId', '==', uid));
    const quizQuery = query(collection(db, 'quizAttempts'), where('ownerId', '==', uid));

    const unsubArticles = onSnapshot(
      articlesQuery,
      (snap) => {
        const cloudArticles: NewsArticle[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          cloudArticles.push({
            id: docSnap.id,
            ownerId: d.ownerId,
            title: d.title,
            sourceUrl: d.sourceUrl,
            sourceName: d.sourceName,
            publishedAt: d.publishedAt,
            summaryTH: d.summaryTH,
            summaryEN: d.summaryEN,
            eli5TH: d.eli5TH || '',
            category: d.category,
            difficulty: d.difficulty,
            tags: Array.isArray(d.tags) ? d.tags : [],
            quiz: [],
          });
        });
        if (cloudArticles.length > 0) {
          setArticles((prev) => deduplicateArticlesByUrl(prev, cloudArticles).merged);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'articles');
      }
    );

    const unsubBookmarks = onSnapshot(
      bookmarksQuery,
      (snap) => {
        const records: BookmarkRecord[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          records.push({
            id: docSnap.id,
            ownerId: d.ownerId,
            articleId: d.articleId,
            title: d.title,
            sourceUrl: d.sourceUrl,
            sourceName: d.sourceName,
            category: d.category,
            notes: d.notes || '',
          });
        });
        setBookmarks(records);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'bookmarks');
      }
    );

    const unsubQuiz = onSnapshot(
      quizQuery,
      (snap) => {
        const records: QuizAttemptRecord[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          records.push({
            id: docSnap.id,
            ownerId: d.ownerId,
            articleId: d.articleId,
            articleTitle: d.articleTitle,
            category: d.category,
            score: d.score,
            totalQuestions: d.totalQuestions,
            createdAt: new Date().toISOString(),
          });
        });
        setQuizAttempts(records);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'quizAttempts');
      }
    );

    return () => {
      unsubArticles();
      unsubBookmarks();
      unsubQuiz();
    };
  }, [isAuthReady, currentUser]);

  // Persist local bookmarks & quiz attempts when not signed in
  useEffect(() => {
    if (!currentUser) {
      try {
        localStorage.setItem(LOCAL_BOOKMARKS_KEY, JSON.stringify(bookmarks));
      } catch {
        // ignore quota error
      }
    }
  }, [bookmarks, currentUser]);

  useEffect(() => {
    if (!currentUser) {
      try {
        localStorage.setItem(LOCAL_QUIZ_KEY, JSON.stringify(quizAttempts));
      } catch {
        // ignore quota error
      }
    }
  }, [quizAttempts, currentUser]);

  const bookmarkedArticleIds = useMemo(
    () => new Set(bookmarks.map((b) => b.articleId)),
    [bookmarks]
  );

  const filteredArticles = useMemo(
    () =>
      filterAndSortArticles(articles, {
        searchQuery,
        category: selectedCategory,
        difficulty: selectedDifficulty,
        sourceName: selectedSource,
      }),
    [articles, searchQuery, selectedCategory, selectedDifficulty, selectedSource]
  );

  const selectedArticle = useMemo(
    () => articles.find((a) => a.id === selectedArticleId) || null,
    [articles, selectedArticleId]
  );

  const uniqueSources = useMemo(() => {
    const set = new Set(articles.map((a) => a.sourceName));
    return Array.from(set);
  }, [articles]);

  // Category metrics for sidebar and KPI bar
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: articles.length };
    for (const cat of NETWORK_CATEGORIES) {
      counts[cat.id] = 0;
    }
    for (const art of articles) {
      counts[art.category] = (counts[art.category] || 0) + 1;
    }
    return counts;
  }, [articles]);

  // Helper to sync an article to Firestore for the signed-in user
  const syncArticleToFirestore = async (article: NewsArticle, uid: string) => {
    const artDocId = `${uid.slice(0, 20)}_${article.id}`.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
    const artRef = doc(db, 'articles', artDocId);
    const batch = writeBatch(db);
    batch.set(artRef, {
      ownerId: uid,
      title: article.title.slice(0, 290),
      sourceUrl: article.sourceUrl.slice(0, 950),
      sourceName: article.sourceName.slice(0, 95),
      publishedAt: article.publishedAt.slice(0, 60),
      summaryTH: article.summaryTH.slice(0, 1950),
      summaryEN: article.summaryEN.slice(0, 1450),
      eli5TH: (article.eli5TH || '').slice(0, 1950),
      category: article.category,
      difficulty: article.difficulty,
      tags: article.tags.slice(0, 10).map((t) => t.slice(0, 60)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    try {
      await batch.commit();
      return artDocId;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `articles/${artDocId}`);
    }
  };

  // Refresh RSS handler
  const handleRefreshNews = async () => {
    setIsRefreshing(true);
    setRefreshMessage(null);
    setRefreshError(null);

    try {
      const res = await fetch('/api/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedIds: selectedFeedIds }),
      });
      const data = await res.json();

      if (Array.isArray(data.feedStatuses)) {
        setFeedStatuses(data.feedStatuses);
      }

      if (!res.ok) {
        setRefreshError(data.error || 'เกิดข้อผิดพลาดในการดึงและสรุปข่าวจาก RSS');
        return;
      }

      if (Array.isArray(data.articles)) {
        setArticles((prev) => deduplicateArticlesByUrl(prev, data.articles).merged);
      }
      if (data.lastRefreshedAt) {
        setLastRefreshedAt(data.lastRefreshedAt);
      }

      const addedArticles: NewsArticle[] = Array.isArray(data.addedArticles)
        ? data.addedArticles
        : [];

      if (currentUser && currentUser.emailVerified && addedArticles.length > 0) {
        for (const added of addedArticles) {
          await syncArticleToFirestore(added, currentUser.uid);
        }
      }

      setRefreshMessage(
        addedArticles.length > 0
          ? `ดึงข้อมูล RSS สำเร็จ: พบและสรุปข่าวใหม่ ${addedArticles.length} รายการด้วย Gemini AI`
          : 'ดึงข้อมูล RSS สำเร็จ: ข่าวทั้งหมดเป็นรายการล่าสุดแล้ว (ระบบกรอง URL ซ้ำเรียบร้อย)'
      );
    } catch (err) {
      setRefreshError(
        err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ `/api/refresh` ได้'
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  // On-demand Gemini analysis handler
  const handleAnalyzeWithAi = async (article: NewsArticle) => {
    setIsAnalyzing(true);
    setAnalyzeError(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articleId: article.id,
          title: article.title,
          summaryTH: article.summaryTH,
          summaryEN: article.summaryEN,
          category: article.category,
          tags: article.tags,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAnalyzeError(data.error || 'ไม่สามารถวิเคราะห์ข่าวด้วย Gemini ได้');
        return;
      }

      setArticles((prev) =>
        prev.map((a) =>
          a.id === article.id
            ? {
                ...a,
                eli5TH: data.eli5TH || a.eli5TH,
                quiz: Array.isArray(data.quiz) && data.quiz.length > 0 ? data.quiz : a.quiz,
              }
            : a
        )
      );
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อ `/api/analyze`');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Toggle Bookmark handler
  const handleToggleBookmark = async (article: NewsArticle, notes = '') => {
    const existing = bookmarks.find((b) => b.articleId === article.id);

    if (currentUser && currentUser.emailVerified) {
      const uid = currentUser.uid;
      const artDocId = `${uid.slice(0, 20)}_${article.id}`.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
      const bmDocId = `bm_${artDocId}`.slice(0, 120);

      if (existing) {
        try {
          await deleteDoc(doc(db, 'bookmarks', existing.id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `bookmarks/${existing.id}`);
        }
      } else {
        try {
          const batch = writeBatch(db);
          batch.set(doc(db, 'articles', artDocId), {
            ownerId: uid,
            title: article.title.slice(0, 290),
            sourceUrl: article.sourceUrl.slice(0, 950),
            sourceName: article.sourceName.slice(0, 95),
            publishedAt: article.publishedAt.slice(0, 60),
            summaryTH: article.summaryTH.slice(0, 1950),
            summaryEN: article.summaryEN.slice(0, 1450),
            eli5TH: (article.eli5TH || '').slice(0, 1950),
            category: article.category,
            difficulty: article.difficulty,
            tags: article.tags.slice(0, 10).map((t) => t.slice(0, 60)),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'bookmarks', bmDocId), {
            ownerId: uid,
            articleId: artDocId,
            title: article.title.slice(0, 290),
            sourceUrl: article.sourceUrl.slice(0, 950),
            sourceName: article.sourceName.slice(0, 95),
            category: article.category,
            notes: notes.slice(0, 950),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `bookmarks/${bmDocId}`);
        }
      }
      return;
    }

    // Local session bookmark state
    if (existing) {
      setBookmarks((prev) => prev.filter((b) => b.articleId !== article.id));
    } else {
      const newRecord: BookmarkRecord = {
        id: `local-bm-${article.id}`,
        ownerId: 'local-engineer',
        articleId: article.id,
        title: article.title,
        sourceUrl: article.sourceUrl,
        sourceName: article.sourceName,
        category: article.category,
        notes,
        createdAt: new Date().toISOString(),
      };
      setBookmarks((prev) => [newRecord, ...prev]);
    }
  };

  // Save Note on Bookmark
  const handleSaveBookmarkNote = async (article: NewsArticle, notes: string) => {
    if (currentUser && currentUser.emailVerified) {
      const uid = currentUser.uid;
      const artDocId = `${uid.slice(0, 20)}_${article.id}`.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
      const bmDocId = `bm_${artDocId}`.slice(0, 120);
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'articles', artDocId), {
          ownerId: uid,
          title: article.title.slice(0, 290),
          sourceUrl: article.sourceUrl.slice(0, 950),
          sourceName: article.sourceName.slice(0, 95),
          publishedAt: article.publishedAt.slice(0, 60),
          summaryTH: article.summaryTH.slice(0, 1950),
          summaryEN: article.summaryEN.slice(0, 1450),
          eli5TH: (article.eli5TH || '').slice(0, 1950),
          category: article.category,
          difficulty: article.difficulty,
          tags: article.tags.slice(0, 10).map((t) => t.slice(0, 60)),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'bookmarks', bmDocId), {
          ownerId: uid,
          articleId: artDocId,
          title: article.title.slice(0, 290),
          sourceUrl: article.sourceUrl.slice(0, 950),
          sourceName: article.sourceName.slice(0, 95),
          category: article.category,
          notes: notes.slice(0, 950),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `bookmarks/${bmDocId}`);
      }
      return;
    }

    setBookmarks((prev) => {
      const exists = prev.some((b) => b.articleId === article.id);
      if (exists) {
        return prev.map((b) => (b.articleId === article.id ? { ...b, notes } : b));
      }
      return [
        {
          id: `local-bm-${article.id}`,
          ownerId: 'local-engineer',
          articleId: article.id,
          title: article.title,
          sourceUrl: article.sourceUrl,
          sourceName: article.sourceName,
          category: article.category,
          notes,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  // Record Quiz Attempt
  const handleRecordQuizAttempt = async (article: NewsArticle, score: number, total: number) => {
    if (currentUser && currentUser.emailVerified) {
      const uid = currentUser.uid;
      const artDocId = `${uid.slice(0, 20)}_${article.id}`.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
      const attemptId = `qz_${artDocId}_${Date.now()}`.slice(0, 120);
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'articles', artDocId), {
          ownerId: uid,
          title: article.title.slice(0, 290),
          sourceUrl: article.sourceUrl.slice(0, 950),
          sourceName: article.sourceName.slice(0, 95),
          publishedAt: article.publishedAt.slice(0, 60),
          summaryTH: article.summaryTH.slice(0, 1950),
          summaryEN: article.summaryEN.slice(0, 1450),
          eli5TH: (article.eli5TH || '').slice(0, 1950),
          category: article.category,
          difficulty: article.difficulty,
          tags: article.tags.slice(0, 10).map((t) => t.slice(0, 60)),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'quizAttempts', attemptId), {
          ownerId: uid,
          articleId: artDocId,
          articleTitle: article.title.slice(0, 290),
          category: article.category,
          score,
          totalQuestions: total,
          createdAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `quizAttempts/${attemptId}`);
      }
      return;
    }

    const localAttempt: QuizAttemptRecord = {
      id: `local-qz-${Date.now()}`,
      ownerId: 'local-engineer',
      articleId: article.id,
      articleTitle: article.title,
      category: article.category,
      score,
      totalQuestions: total,
      createdAt: new Date().toISOString(),
    };
    setQuizAttempts((prev) => [localAttempt, ...prev]);
  };

  // Sign In with Google
  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'ไม่สามารถเข้าสู่ระบบด้วย Google ได้ในขณะนี้'
      );
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการออกจากระบบ');
    }
  };

  const handleToggleFeedId = (feedId: string) => {
    setSelectedFeedIds((prev) =>
      prev.includes(feedId) ? prev.filter((id) => id !== feedId) : [...prev, feedId]
    );
  };

  const securityAdvisoryCount = useMemo(
    () => articles.filter((a) => a.category === 'Security' || a.category === 'Outage & Incident').length,
    [articles]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="flex flex-wrap md:flex-nowrap items-center justify-between gap-3 md:gap-8 px-4 md:px-6 py-3.5 md:py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('feed');
            setSelectedArticleId(null);
          }}
          className="text-base md:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
        >
          NetPulse
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav aria-label="เมนูหลัก" className="order-3 md:order-2 w-full md:w-auto flex items-center justify-between md:justify-center gap-4 md:gap-6 text-xs md:text-sm font-medium text-slate-600 dark:text-slate-300 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800/80 overflow-x-auto">
          <a
            href="#feed"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('feed');
              setSelectedArticleId(null);
            }}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeTab === 'feed'
                ? 'border-sky-500 text-slate-900 dark:text-white font-semibold'
                : 'border-transparent'
            }`}
          >
            ฟีดข่าวเครือข่าย
          </a>
          <a
            href="#glossary"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('glossary');
              setSelectedArticleId(null);
            }}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeTab === 'glossary'
                ? 'border-sky-500 text-slate-900 dark:text-white font-semibold'
                : 'border-transparent'
            }`}
          >
            คลังศัพท์ & RFC
          </a>
          <a
            href="#bookmarks"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('bookmarks');
              setSelectedArticleId(null);
            }}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeTab === 'bookmarks'
                ? 'border-sky-500 text-slate-900 dark:text-white font-semibold'
                : 'border-transparent'
            }`}
          >
            บุ๊กมาร์ก ({bookmarks.length})
          </a>
          <a
            href="#sources"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('sources');
              setSelectedArticleId(null);
            }}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeTab === 'sources'
                ? 'border-sky-500 text-slate-900 dark:text-white font-semibold'
                : 'border-transparent'
            }`}
          >
            แหล่งข่าว RSS
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action Button */}
        <div className="order-2 md:order-3 flex items-center shrink-0">
          <button
            type="button"
            disabled={isRefreshing}
            onClick={handleRefreshNews}
            className="inline-flex items-center gap-2 px-3.5 md:px-4 py-2 text-xs font-medium text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'กำลังอัปเดต RSS...' : 'ดึงข่าวล่าสุด (RSS)'}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Layout: Sidebar (260px) + Main Content Viewport */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col-reverse lg:flex-row gap-6 px-4 sm:px-6 py-6">
        {/* Left Sidebar Navigation & Domain Taxonomy */}
        <aside aria-label="หมวดหมู่วิศวกรรมเครือข่ายและการตั้งค่า" className="w-full lg:w-64 shrink-0 space-y-6">
          {/* Domain Categories */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                หมวดหมู่เครือข่าย (Domain)
              </h2>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {articles.length} ข่าว
              </span>
            </div>

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setActiveTab('feed');
                  setSelectedArticleId(null);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                  selectedCategory === 'ALL' && activeTab === 'feed'
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">ข่าวทั้งหมด (All Domains)</span>
                <span className="font-mono tabular-nums">{categoryCounts.ALL || 0}</span>
              </button>

              {NETWORK_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id && activeTab === 'feed';
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setActiveTab('feed');
                      setSelectedArticleId(null);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                      active
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="truncate">{cat.id}</span>
                    <span className="font-mono tabular-nums">{categoryCounts[cat.id] || 0}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Account Sync & Theme Controls */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                โหมดการแสดงผล
              </span>
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                aria-label={darkMode ? 'สลับเป็นโหมดสว่าง (Light Mode)' : 'สลับเป็นโหมดมืด (Dark Mode)'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                {darkMode ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>โหมดสว่าง</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-slate-700" />
                    <span>โหมดมืด</span>
                  </>
                )}
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
                ซิงก์ฐานข้อมูล Cloud Firestore
              </span>

              {currentUser ? (
                <div className="space-y-2.5">
                  <div className="text-xs text-slate-700 dark:text-slate-300 truncate">
                    ผู้ใช้งาน: <span className="font-medium">{currentUser.displayName || currentUser.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>ออกจากระบบ</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    เข้าสู่ระบบด้วย Google เพื่อซิงก์บุ๊กมาร์ก โน้ตหน้างาน และคะแนน Quiz ข้ามอุปกรณ์ผ่าน Firestore
                  </p>
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white rounded-lg transition-colors"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign in with Google</span>
                  </button>
                </div>
              )}

              {authError && (
                <p className="text-xs text-red-600 dark:text-red-400">{authError}</p>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 space-y-6">
          {/* Status / Notification Banner for RSS Refresh */}
          {refreshMessage && (
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 text-emerald-800 dark:text-emerald-200 px-4 py-3 rounded-xl text-xs flex items-center justify-between gap-4">
              <span>{refreshMessage}</span>
              <button
                type="button"
                onClick={() => setRefreshMessage(null)}
                className="underline font-medium shrink-0"
              >
                ปิดข้อความ
              </button>
            </div>
          )}

          {refreshError && (
            <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80 text-red-800 dark:text-red-200 px-4 py-3 rounded-xl text-xs flex items-center justify-between gap-4">
              <span>{refreshError}</span>
              <button
                type="button"
                onClick={() => setRefreshError(null)}
                className="underline font-medium shrink-0"
              >
                ปิดข้อความ
              </button>
            </div>
          )}

          {/* View 1: Article Detail View */}
          {selectedArticle ? (
            <ArticleDetailPanel
              article={selectedArticle}
              glossary={glossary}
              isBookmarked={bookmarkedArticleIds.has(selectedArticle.id)}
              bookmarkNote={
                bookmarks.find((b) => b.articleId === selectedArticle.id)?.notes || ''
              }
              onToggleBookmark={handleToggleBookmark}
              onSaveBookmarkNote={handleSaveBookmarkNote}
              onAnalyzeWithAi={handleAnalyzeWithAi}
              isAnalyzing={isAnalyzing}
              analyzeError={analyzeError}
              onRecordQuizAttempt={handleRecordQuizAttempt}
              onSelectGlossaryTerm={(termId) => {
                setHighlightedGlossaryId(termId);
                setSelectedArticleId(null);
                setActiveTab('glossary');
              }}
              onBack={() => setSelectedArticleId(null)}
            />
          ) : activeTab === 'glossary' ? (
            /* View 2: Network Glossary & RFC Reference */
            <GlossaryView
              glossary={glossary}
              articles={articles}
              highlightedTermId={highlightedGlossaryId}
              onSelectArticle={(art) => {
                setSelectedArticleId(art.id);
                setActiveTab('feed');
              }}
            />
          ) : activeTab === 'sources' ? (
            /* View 3: RSS Feed Sources Directory */
            <RssSourcesView
              feeds={feeds}
              selectedFeedIds={selectedFeedIds}
              onToggleFeedId={handleToggleFeedId}
              onRefreshSelected={handleRefreshNews}
              isRefreshing={isRefreshing}
              feedStatuses={feedStatuses}
              lastRefreshedAt={lastRefreshedAt}
            />
          ) : activeTab === 'bookmarks' ? (
            /* View 4: Bookmarks & Quiz Practice History */
            <section aria-label="รายการบุ๊กมาร์กและประวัติการทำแบบทดสอบ" className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                  ข่าวที่บันทึกไว้ (Bookmarks) & บันทึกช่วยจำวิศวกร
                </h1>

                {bookmarks.length === 0 ? (
                  <div className="py-8 text-center space-y-3">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      ยังไม่มีข่าวที่บุ๊กมาร์กไว้ คุณสามารถกดปุ่ม &ldquo;บุ๊กมาร์ก&rdquo; บนการ์ดข่าวหรือจดโน้ตหน้างานในหน้ารายละเอียดข่าวได้ทันที
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('feed')}
                      className="px-4 py-2 text-xs font-medium text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors"
                    >
                      ไปที่ฟีดข่าวเครือข่าย
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {bookmarks.map((bm) => {
                      const matchedArt = articles.find(
                        (a) => a.id === bm.articleId || a.sourceUrl === bm.sourceUrl
                      );
                      return (
                        <div key={bm.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-semibold text-sky-600 dark:text-sky-400">
                                {bm.category}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{bm.sourceName}</span>
                            </div>
                            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                              { matchedArt ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedArticleId(matchedArt.id)}
                                  className="text-left hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
                                >
                                  {bm.title}
                                </button>
                              ) : (
                                bm.title
                              )}
                            </h2>
                            {bm.notes && (
                              <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
                                <span className="font-semibold">โน้ตหน้างาน: </span>
                                {bm.notes}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {matchedArt && (
                              <button
                                type="button"
                                onClick={() => setSelectedArticleId(matchedArt.id)}
                                className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                              >
                                เปิดบทวิเคราะห์
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={`ลบบุ๊กมาร์ก ${bm.title}`}
                              onClick={() => {
                                if (matchedArt) {
                                  void handleToggleBookmark(matchedArt);
                                } else {
                                  setBookmarks((prev) => prev.filter((item) => item.id !== bm.id));
                                }
                              }}
                              className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Quiz Practice Score History */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  ประวัติการทำแบบทดสอบท้ายข่าว (Technical Quiz Scoreboard)
                </h2>
                {quizAttempts.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    ยังไม่มีประวัติการทำแบบทดสอบ เลือกอ่านข่าวที่สนใจแล้วทำ Quiz 3 ข้อท้ายข่าวเพื่อบันทึกสถิติความเข้าใจ
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {quizAttempts.map((qz) => (
                      <div key={qz.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {qz.articleTitle}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 ml-2">
                            ({qz.category})
                          </span>
                        </div>
                        <span className="font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums shrink-0">
                          {qz.score}/{qz.totalQuestions} คะแนน
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          ) : (
            /* View 5: Main Network & IT Infrastructure News Feed */
            <section aria-label="ฟีดข่าววิศวกรรมเครือข่าย" className="space-y-6">
              {/* Structured 4-Column KPI Summary Strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    ข่าวเครือข่ายทั้งหมดในคลัง
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50 mt-1 block">
                    {articles.length}
                  </span>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    แจ้งเตือนช่องโหว่ CVE & เหตุระบบล่ม
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-1 block">
                    {securityAdvisoryCount}
                  </span>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    คลังศัพท์โปรโตคอล & RFC
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400 mt-1 block">
                    {glossary.length}
                  </span>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <span className="text-xs text-slate-500 dark:text-slate-400 block">
                    ข่าวที่บุ๊กมาร์กไว้
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1 block">
                    {bookmarks.length}
                  </span>
                </div>
              </div>

              {/* Search & Multi-Facet Filter Bar */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                  {/* Search input */}
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <label htmlFor="article-search-input" className="sr-only">
                      ค้นหาข่าวเครือข่าย โปรโตคอล หรือหมายเลข CVE/RFC
                    </label>
                    <input
                      id="article-search-input"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ค้นหาโปรโตคอล, CVE, RFC หรือหัวข้อข่าว (เช่น BGP, RPKI, EVPN-VXLAN, SRv6, gNMI, Wi-Fi 7)..."
                      className="w-full pl-10 pr-4 py-2 text-xs md:text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  {/* Source Select */}
                  <div>
                    <label htmlFor="source-filter-select" className="sr-only">
                      กรองตามแหล่งข่าว
                    </label>
                    <select
                      id="source-filter-select"
                      value={selectedSource}
                      onChange={(e) => setSelectedSource(e.target.value)}
                      className="w-full md:w-auto px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="ALL">ทุกแหล่งข่าว ({uniqueSources.length})</option>
                      {uniqueSources.map((src) => (
                        <option key={src} value={src}>
                          {src}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Segmented Difficulty Filter Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
                      ระดับความลึก:
                    </span>
                    {(['ALL', 'beginner', 'intermediate', 'advanced'] as const).map((diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setSelectedDifficulty(diff)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          selectedDifficulty === diff
                            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {diff === 'ALL' ? 'ทุกระดับ' : DIFFICULTY_TEXT[diff]}
                      </button>
                    ))}
                  </div>

                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    แสดง {filteredArticles.length} จาก {articles.length} รายการ
                  </span>
                </div>
              </div>

              {/* Article Feed List */}
              {filteredArticles.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    ไม่พบข่าวเครือข่ายที่ตรงกับเงื่อนไขการค้นหา
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    ลองล้างตัวกรองหมวดหมู่หรือคำค้นหาเพื่อดูข่าวทั้งหมดในระบบ
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('ALL');
                      setSelectedDifficulty('ALL');
                      setSelectedSource('ALL');
                    }}
                    className="px-4 py-2 text-xs font-medium text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors"
                  >
                    ล้างตัวกรองทั้งหมด
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredArticles.map((article) => {
                    const isSaved = bookmarkedArticleIds.has(article.id);
                    const formattedDate = new Date(article.publishedAt).toLocaleDateString(
                      'th-TH',
                      {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      }
                    );

                    return (
                      <article
                        key={article.id}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl p-5 md:p-6 transition-colors space-y-3.5"
                      >
                        {/* Top Unboxed Metadata Row (Zero-Pill Rule Compliant) */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-sky-600 dark:text-sky-400">
                              {article.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                              {article.sourceName}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{formattedDate}</span>
                            <span aria-hidden="true">·</span>
                            <span>{DIFFICULTY_TEXT[article.difficulty]}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleToggleBookmark(article)}
                              aria-label={
                                isSaved
                                  ? `ยกเลิกบุ๊กมาร์ก ${article.title}`
                                  : `บุ๊กมาร์ก ${article.title}`
                              }
                              className={`inline-flex items-center gap-1 text-xs font-medium transition-colors whitespace-nowrap ${
                                isSaved
                                  ? 'text-sky-600 dark:text-sky-400'
                                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                              }`}
                            >
                              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                              <span>{isSaved ? 'บันทึกแล้ว' : 'บุ๊กมาร์ก'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Headline */}
                        <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-snug">
                          <button
                            type="button"
                            onClick={() => setSelectedArticleId(article.id)}
                            className="text-left hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
                          >
                            {article.title}
                          </button>
                        </h2>

                        {/* AI Thai Summary */}
                        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {article.summaryTH}
                        </p>

                        {/* Bottom Metadata & Action Row */}
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                            {article.tags.map((tag, idx) => (
                              <React.Fragment key={tag}>
                                {idx > 0 && <span aria-hidden="true">/</span>}
                                <span>{tag}</span>
                              </React.Fragment>
                            ))}
                          </div>

                          <div className="flex items-center gap-4 shrink-0">
                            <a
                              href={article.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
                            >
                              <span>ต้นฉบับ</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>

                            <button
                              type="button"
                              onClick={() => setSelectedArticleId(article.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white rounded-lg transition-colors whitespace-nowrap"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>วิเคราะห์หน้างาน & ทำ Quiz ({article.quiz?.length || 3} ข้อ)</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* Quiet Footer */}
      <footer className="mt-12 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-5 px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>
            NetPulse — ศูนย์รวมข่าวสารวิศวกรรมเครือข่ายและโครงสร้างพื้นฐานไอทีสำหรับวิศวกรไทย
          </span>
          <span>
            แสดงเฉพาะบทสรุปที่สังเคราะห์ใหม่ด้วย Gemini AI พร้อมลิงก์อ้างอิงไปยังแหล่งข่าวต้นฉบับเสมอ
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NetPulseApp />
    </ErrorBoundary>
  );
}
