import React from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import type { RssFeedSource } from '../types/news';

export interface FeedStatusRecord {
  feedId: string;
  name: string;
  ok: boolean;
  itemsFound: number;
  error?: string;
}

interface RssSourcesViewProps {
  feeds: RssFeedSource[];
  selectedFeedIds: string[];
  onToggleFeedId: (feedId: string) => void;
  onRefreshSelected: () => Promise<void>;
  isRefreshing: boolean;
  feedStatuses: FeedStatusRecord[];
  lastRefreshedAt: string;
}

export const RssSourcesView: React.FC<RssSourcesViewProps> = ({
  feeds,
  selectedFeedIds,
  onToggleFeedId,
  onRefreshSelected,
  isRefreshing,
  feedStatuses,
  lastRefreshedAt,
}) => {
  const statusMap = new Map(feedStatuses.map((s) => [s.feedId, s]));

  return (
    <section aria-label="จัดการแหล่งข่าว RSS เครือข่าย" className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            แหล่งข่าว RSS เครือข่ายและความปลอดภัยไซเบอร์ ({feeds.length} แหล่ง)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ระบบดึงเฉพาะหัวข้อ ลิงก์ และข้อความย่อผ่าน `/api/refresh` เพื่อคัดกรองข่าวซ้ำด้วย URL และส่งให้ Gemini สรุปเป็นภาษาไทยโดยไม่ละเมิดลิขสิทธิ์
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={isRefreshing || selectedFeedIds.length === 0}
            onClick={onRefreshSelected}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>
              {isRefreshing
                ? 'กำลังดึง RSS & สรุปข่าว...'
                : `ดึงข่าวจากแหล่งที่เลือก (${selectedFeedIds.length})`}
            </span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>เลือกแหล่งข่าวที่ต้องการซิงก์เมื่อกดปุ่ม Refresh</span>
          <span className="font-mono tabular-nums">
            อัปเดตล่าสุด: {new Date(lastRefreshedAt).toLocaleTimeString('th-TH')}
          </span>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {feeds.map((feed) => {
            const isChecked = selectedFeedIds.includes(feed.id);
            const status = statusMap.get(feed.id);

            return (
              <div
                key={feed.id}
                className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  <input
                    id={`chk-${feed.id}`}
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleFeedId(feed.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                  <div className="space-y-1">
                    <label
                      htmlFor={`chk-${feed.id}`}
                      className="text-sm font-semibold text-slate-900 dark:text-slate-100 cursor-pointer"
                    >
                      {feed.name}
                    </label>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{feed.group}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-sky-600 dark:text-sky-400">{feed.defaultCategory}</span>
                      <span aria-hidden="true">·</span>
                      <a
                        href={feed.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono hover:underline inline-flex items-center gap-1"
                      >
                        <span>{feed.url}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {feed.descriptionTH}
                    </p>
                  </div>
                </div>

                {status && (
                  <div className="text-xs font-mono tabular-nums shrink-0 md:text-right">
                    {status.ok ? (
                      <span className="text-emerald-600 dark:text-emerald-400">
                        เชื่อมต่อสำเร็จ · พบ {status.itemsFound} รายการล่าสุด
                      </span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400">
                        สถานะ: {status.error || 'ไม่สามารถดึงฟีดได้ชั่วคราว'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
