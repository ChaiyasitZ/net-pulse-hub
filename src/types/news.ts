export type NetworkCategory =
  | 'Routing & Switching'
  | 'Security'
  | 'Cloud Networking'
  | 'Wireless'
  | 'SD-WAN/SASE'
  | 'Automation/NetDevOps'
  | 'Outage & Incident';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export interface QuizQuestion {
  questionTH: string;
  optionsTH: string[];
  correctIndex: number;
  explanationTH: string;
}

export interface NewsArticle {
  id: string;
  ownerId?: string;
  title: string;
  sourceUrl: string;
  sourceName: string;
  publishedAt: string;
  summaryTH: string;
  summaryEN: string;
  eli5TH: string;
  category: NetworkCategory;
  difficulty: DifficultyLevel;
  tags: string[];
  quiz: QuizQuestion[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  acronym: string;
  standardRef: string;
  category: NetworkCategory;
  definitionTH: string;
  opsImpactTH: string;
  keywords: string[];
}

export interface BookmarkRecord {
  id: string;
  ownerId: string;
  articleId: string;
  title: string;
  sourceUrl: string;
  sourceName: string;
  category: NetworkCategory;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuizAttemptRecord {
  id: string;
  ownerId: string;
  articleId: string;
  articleTitle: string;
  category: NetworkCategory;
  score: number;
  totalQuestions: number;
  createdAt: string;
}

export interface RssFeedSource {
  id: string;
  name: string;
  group: 'Security & Advisories' | 'Vendor & Cloud Blogs' | 'NOC & Standards' | 'Community';
  url: string;
  defaultCategory: NetworkCategory;
  descriptionTH: string;
}

export interface FilterOptions {
  searchQuery: string;
  category: NetworkCategory | 'ALL';
  difficulty: DifficultyLevel | 'ALL';
  sourceName: string | 'ALL';
  bookmarkedIds?: Set<string>;
  onlyBookmarked?: boolean;
}

export interface RawRssItem {
  title: string;
  sourceUrl: string;
  sourceName: string;
  publishedAt: string;
  rawSnippet: string;
  defaultCategory: NetworkCategory;
}
