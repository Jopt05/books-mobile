export type BookStatus = 'WANT_TO_READ' | 'READING' | 'READ' | 'DID_NOT_FINISH';

export interface UserBook {
  id: string;
  userId: string;
  bookId: string;
  title: string;
  author: string;
  coverUrl: string | null;
  status: BookStatus;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** The user's own review rating (1-5) for this book, or null if not reviewed. */
  rating: number | null;
}

export interface JournalEntry {
  id: string;
  userId: string;
  userBookId: string;
  content: string | null;
  page: number | null;
  percentage: number | null;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  userBook?: { title: string; author: string; coverUrl: string | null; bookId: string };
}

export interface Review {
  id: string;
  userId: string;
  bookId: string;
  rating: number;
  content: string | null;
  hasSpoilers: boolean;
  createdAt: string;
  updatedAt: string;
  user: { id: string; username: string; avatar: string | null };
  /** Number of likes on the review. Absent in older responses. */
  likesCount?: number;
  /** Whether the current user liked the review (false when anonymous). */
  isLiked?: boolean;
}

export type ActivityType = 'ADDED_TO_SHELF' | 'STARTED_READING' | 'FINISHED_READING' | 'REVIEWED' | 'STARTED_DISCUSSION';

export interface Activity {
  id: string;
  userId: string;
  user: { id: string; username: string; avatar: string | null };
  type: ActivityType;
  bookId: string;
  bookTitle: string;
  bookAuthor: string | null;
  bookCover: string | null;
  metadata: Record<string, any> | null;
  /** Current user's shelf status for this book, or null if not on their shelf / anonymous. */
  shelfStatus: BookStatus | null;
  createdAt: string;
}

export interface FeedResponse {
  data: Activity[];
  nextCursor: string | null;
}

export interface ImportResult {
  imported: number;
  skipped: number;
  failed: number;
  details: Array<{ title: string; status: 'imported' | 'skipped' | 'failed'; reason?: string }>;
}
