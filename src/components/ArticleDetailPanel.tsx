import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { GlossaryTerm, NewsArticle, QuizQuestion } from '../types/news';
import {
  calculateQuizResult,
  matchGlossaryTermsForArticle,
} from '../utils/networkNewsLogic';

interface ArticleDetailPanelProps {
  article: NewsArticle;
  glossary: GlossaryTerm[];
  isBookmarked: boolean;
  bookmarkNote: string;
  onToggleBookmark: (article: NewsArticle, notes?: string) => void;
  onSaveBookmarkNote: (article: NewsArticle, notes: string) => void;
  onAnalyzeWithAi: (article: NewsArticle) => Promise<void>;
  isAnalyzing: boolean;
  analyzeError: string | null;
  onRecordQuizAttempt: (article: NewsArticle, score: number, total: number) => void;
  onSelectGlossaryTerm: (termId: string) => void;
  onBack: () => void;
}

const DIFFICULTY_LABELS: Record<NewsArticle['difficulty'], string> = {
  beginner: 'ระดับพื้นฐาน (CCNA / NOC Tier-1)',
  intermediate: 'ระดับปฏิบัติการ (CCNP / Senior Network Engineer)',
  advanced: 'ระดับสถาปัตยกรรม (CCIE / Principal Architect)',
};

export const ArticleDetailPanel: React.FC<ArticleDetailPanelProps> = ({
  article,
  glossary,
  isBookmarked,
  bookmarkNote,
  onToggleBookmark,
  onSaveBookmarkNote,
  onAnalyzeWithAi,
  isAnalyzing,
  analyzeError,
  onRecordQuizAttempt,
  onSelectGlossaryTerm,
  onBack,
}) => {
  const [noteInput, setNoteInput] = useState(bookmarkNote);
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setNoteInput(bookmarkNote);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setNoteSavedToast(false);
  }, [article.id, bookmarkNote]);

  const matchedTerms = matchGlossaryTermsForArticle(article, glossary);
  const quizQuestions: QuizQuestion[] = article.quiz || [];
  const quizResult = calculateQuizResult(quizQuestions, selectedAnswers);

  const handleSelectOption = (qIndex: number, optIndex: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optIndex }));
  };

  const handleSubmitQuiz = () => {
    if (quizQuestions.length === 0) return;
    setQuizSubmitted(true);
    const res = calculateQuizResult(quizQuestions, selectedAnswers);
    onRecordQuizAttempt(article, res.score, res.total);
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveBookmarkNote(article, noteInput.trim());
    setNoteSavedToast(true);
    setTimeout(() => setNoteSavedToast(false), 2500);
  };

  const formattedDate = new Date(article.publishedAt).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article
      aria-label={`รายละเอียดข่าว ${article.title}`}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 md:p-8 space-y-8"
    >
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับสู่หน้าฟีดข่าวเครือข่าย</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleBookmark(article, noteInput)}
            aria-label={isBookmarked ? 'ยกเลิกบุ๊กมาร์กข่าวนี้' : 'บุ๊กมาร์กข่าวนี้'}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              isBookmarked
                ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-800'
                : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
            <span>{isBookmarked ? 'บันทึกในบุ๊กมาร์กแล้ว' : 'บันทึกข่าวนี้ (Bookmark)'}</span>
          </button>

          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <span>อ่านต้นฉบับที่ {article.sourceName}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Article Header & Zero-Pill Metadata */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-sky-600 dark:text-sky-400">{article.category}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-slate-700 dark:text-slate-300">{article.sourceName}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{formattedDate}</span>
          <span aria-hidden="true">·</span>
          <span>{DIFFICULTY_LABELS[article.difficulty]}</span>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-snug">
          {article.title}
        </h1>

        {article.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 pt-1">
            <span className="text-slate-400 dark:text-slate-500">โปรโตคอล / ดัชนีอ้างอิง:</span>
            {article.tags.map((tag, idx) => (
              <React.Fragment key={tag}>
                {idx > 0 && <span aria-hidden="true">/</span>}
                <span className="text-slate-700 dark:text-slate-300">{tag}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {/* Layer 1: Thai AI Executive Summary & English Abstract */}
      <section className="space-y-6 pt-2 border-t border-slate-200 dark:border-slate-800">
        <div className="space-y-2.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            01. สรุปสาระสำคัญภาษาไทย (AI Technical Summary)
          </h2>
          <p className="text-base text-slate-700 dark:text-slate-200 leading-relaxed">
            {article.summaryTH}
          </p>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800/70">
          <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
            English Technical Abstract
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {article.summaryEN}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 text-xs text-slate-500 dark:text-slate-400">
          <span>
            หมายเหตุลิขสิทธิ์: แสดงเฉพาะบทสรุปที่สังเคราะห์ใหม่ด้วย AI เพื่อการศึกษาวิศวกรรมเครือข่าย ไม่คัดลอกเนื้อหาเต็มจากต้นฉบับ
          </span>
          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-600 dark:text-sky-400 hover:underline font-medium inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>ลิงก์ตรงไปยังบทความต้นฉบับ ({article.sourceName})</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </section>

      {/* Layer 2: Operational Impact / ELI5 for Network Engineers */}
      <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              02. วิเคราะห์ผลกระทบหน้างาน & อธิบายแบบเข้าใจง่าย (Network Ops Impact / ELI5)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              แปลงข่าวให้เป็นแนวทางตรวจสอบสถาปัตยกรรมและการตั้งค่าสำหรับทีมดูแลระบบ
            </p>
          </div>

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => onAnalyzeWithAi(article)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>
              {isAnalyzing ? 'กำลังสังเคราะห์ด้วย Gemini...' : 'สังเคราะห์คำอธิบาย & Quiz ใหม่ด้วย AI'}
            </span>
          </button>
        </div>

        {analyzeError && (
          <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3.5 py-2.5">
            {analyzeError}
          </p>
        )}

        <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {article.eli5TH ||
              'กดปุ่ม "สังเคราะห์คำอธิบาย & Quiz ใหม่ด้วย AI" เพื่อให้ Gemini วิเคราะห์ผลกระทบเชิงปฏิบัติการของข่าวนี้'}
          </p>
        </div>
      </section>

      {/* Auto-Linked Network Glossary Terms */}
      {matchedTerms.length > 0 && (
        <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              03. คำศัพท์เทคนิคและมาตรฐาน RFC ที่เชื่อมโยงกับข่าวนี้
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ระบบตรวจพบโปรโตคอลและมาตรฐานที่เกี่ยวข้องในเนื้อหาข่าวโดยอัตโนมัติ
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchedTerms.map((term) => (
              <div
                key={term.id}
                className="p-4 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-lg flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-sky-600 dark:text-sky-400">
                      {term.acronym}
                    </span>
                    <span className="font-mono">{term.standardRef}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {term.term}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {term.definitionTH}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectGlossaryTerm(term.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline self-start"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>เปิดดูในคลังศัพท์เครือข่าย</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Engineer Personal Action Notes */}
      <section className="space-y-3 pt-6 border-t border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          04. บันทึกช่วยจำวิศวกร (Operational Action Note)
        </h2>
        <form onSubmit={handleSaveNote} className="space-y-3">
          <label htmlFor="engineer-note-input" className="sr-only">
            บันทึกช่วยจำสำหรับข่าวนี้
          </label>
          <textarea
            id="engineer-note-input"
            rows={2}
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="จดรายการตรวจสอบหน้างาน เช่น ตรวจ BGP max-prefix บน Edge Router หรือแผนอัปเกรดเฟิร์มแวร์..."
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {noteSavedToast
                ? 'บันทึกโน้ตและเพิ่มในรายการบุ๊กมาร์กเรียบร้อยแล้ว'
                : 'การบันทึกโน้ตจะเพิ่มข่าวนี้เข้าสู่หน้าบุ๊กมาร์กโดยอัตโนมัติ'}
            </span>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              บันทึกโน้ตช่วยจำ
            </button>
          </div>
        </form>
      </section>

      {/* Layer 3: Technical Comprehension Quiz */}
      <section className="space-y-5 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              05. แบบทดสอบทบทวนความเข้าใจท้ายข่าว (Technical Quiz)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ทดสอบความแม่นยำด้านโปรโตคอลและแนวทางแก้ปัญหาจากข่าวนี้ ({quizQuestions.length} ข้อ)
            </p>
          </div>

          {quizSubmitted && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                คะแนนที่ได้: {quizResult.score}/{quizResult.total} ({quizResult.percentage}%)
              </span>
              <button
                type="button"
                onClick={handleResetQuiz}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors"
              >
                ทำแบบทดสอบใหม่
              </button>
            </div>
          )}
        </div>

        {quizQuestions.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            ยังไม่มีชุดคำถามสำหรับข่าวนี้ กดปุ่ม &ldquo;สังเคราะห์คำอธิบาย &amp; Quiz ใหม่ด้วย AI&rdquo; ด้านบนเพื่อสร้างแบบทดสอบ 3 ข้อทันที
          </p>
        ) : (
          <div className="space-y-6">
            {quizQuestions.map((q, qIdx) => {
              const userChoice = selectedAnswers[qIdx];
              const isCorrect = userChoice === q.correctIndex;
              return (
                <div
                  key={q.questionTH}
                  className="p-5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    ข้อที่ {qIdx + 1}: {q.questionTH}
                  </p>
                  <div className="space-y-2">
                    {q.optionsTH.map((opt, optIdx) => {
                      const isSelected = userChoice === optIdx;
                      const isAnswer = q.correctIndex === optIdx;
                      let btnStyle =
                        'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700';

                      if (quizSubmitted) {
                        if (isAnswer) {
                          btnStyle =
                            'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/60 text-emerald-900 dark:text-emerald-200 font-medium';
                        } else if (isSelected && !isAnswer) {
                          btnStyle =
                            'bg-red-50 dark:bg-red-950/40 border-red-500/60 text-red-900 dark:text-red-200';
                        }
                      } else if (isSelected) {
                        btnStyle =
                          'bg-sky-50 dark:bg-sky-950/50 border-sky-500 text-sky-900 dark:text-sky-100 font-medium';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleSelectOption(qIdx, optIdx)}
                          className={`w-full text-left px-3.5 py-2.5 text-xs md:text-sm rounded-lg border transition-colors flex items-start justify-between gap-3 ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {quizSubmitted && isAnswer && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          )}
                          {quizSubmitted && isSelected && !isAnswer && (
                            <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div className="pt-2 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-200/80 dark:border-slate-800/80">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {isCorrect ? 'ถูกต้อง — ' : 'คำอธิบายเชิงเทคนิค — '}
                      </span>
                      <span>{q.explanationTH}</span>
                    </div>
                  )}
                </div>
              );
            })}

            {!quizSubmitted && (
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  disabled={Object.keys(selectedAnswers).length < quizQuestions.length}
                  onClick={handleSubmitQuiz}
                  className="px-5 py-2.5 text-xs font-medium text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
                >
                  ตรวจคำตอบและบันทึกคะแนน ({Object.keys(selectedAnswers).length}/{quizQuestions.length})
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </article>
  );
};
