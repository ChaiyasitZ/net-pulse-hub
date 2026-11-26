import React, { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { GlossaryTerm, NetworkCategory, NewsArticle } from '../types/news';
import { NETWORK_CATEGORIES } from '../data/seedData';

interface GlossaryViewProps {
  glossary: GlossaryTerm[];
  articles: NewsArticle[];
  highlightedTermId: string | null;
  onSelectArticle: (article: NewsArticle) => void;
}

export const GlossaryView: React.FC<GlossaryViewProps> = ({
  glossary,
  articles,
  highlightedTermId,
  onSelectArticle,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<NetworkCategory | 'ALL'>('ALL');

  const filtered = glossary.filter((item) => {
    if (selectedCat !== 'ALL' && item.category !== selectedCat) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [
      item.acronym,
      item.term,
      item.standardRef,
      item.definitionTH,
      item.opsImpactTH,
      ...item.keywords,
    ]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  return (
    <section aria-label="คลังศัพท์วิศวกรรมเครือข่ายและมาตรฐาน RFC" className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              คลังศัพท์วิศวกรรมเครือข่าย & มาตรฐาน RFC / IEEE
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              สรุปแนวคิดโปรโตคอลระดับ Enterprise/Carrier พร้อมผลกระทบหน้างานและข่าวที่เกี่ยวข้อง
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="glossary-search" className="sr-only">
              ค้นหาคำศัพท์เครือข่ายหรือหมายเลข RFC
            </label>
            <input
              id="glossary-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหา เช่น RPKI, RFC 7432, EVPN, gNMI..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2">
          <button
            type="button"
            onClick={() => setSelectedCat('ALL')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedCat === 'ALL'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            ทุกหมวดหมู่ ({glossary.length})
          </button>
          {NETWORK_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCat === cat.id
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat.id}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((term) => {
          const isHighlighted = highlightedTermId === term.id;
          const relatedArticles = articles.filter((art) => {
            const text = `${art.title} ${art.summaryTH} ${art.tags.join(' ')}`.toLowerCase();
            return (
              text.includes(term.acronym.toLowerCase()) ||
              term.keywords.some((kw) => text.includes(kw.toLowerCase()))
            );
          });

          return (
            <div
              key={term.id}
              id={term.id}
              className={`bg-white dark:bg-slate-900 border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                isHighlighted
                  ? 'border-sky-500 ring-1 ring-sky-500'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                    {term.acronym}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{term.standardRef}</span>
                  <span aria-hidden="true">·</span>
                  <span>{term.category}</span>
                </div>

                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {term.term}
                </h2>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {term.definitionTH}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      การประยุกต์ใช้หน้างาน:{' '}
                    </span>
                    {term.opsImpactTH}
                  </p>
                </div>
              </div>

              {relatedArticles.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                    ข่าวในระบบที่เกี่ยวข้อง ({relatedArticles.length}):
                  </span>
                  {relatedArticles.slice(0, 2).map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => onSelectArticle(art)}
                      className="w-full text-left text-xs text-sky-600 dark:text-sky-400 hover:underline flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{art.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
