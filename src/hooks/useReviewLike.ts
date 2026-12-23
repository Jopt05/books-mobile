import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { likeReview, unlikeReview } from '../api/reviews';
import type { Review } from '../types/domain';

type LikeSource = Pick<Review, 'id' | 'likesCount' | 'isLiked'>;

/**
 * Like state for a single review with optimistic updates. The state flips
 * immediately, is replaced by the server's response, and is rolled back if the
 * request fails. Further taps are ignored while a request is in flight.
 */
export function useReviewLike(review: LikeSource) {
  const { user } = useAuth();
  const router = useRouter();
  const [liked, setLiked] = useState(review.isLiked ?? false);
  const [likesCount, setLikesCount] = useState(review.likesCount ?? 0);
  const [pending, setPending] = useState(false);
  const [hasError, setHasError] = useState(false);
  const pendingRef = useRef(false);

  // Keep in sync when the parent supplies fresh data (e.g. after a refresh).
  useEffect(() => {
    if (pendingRef.current) return;
    setLiked(review.isLiked ?? false);
    setLikesCount(review.likesCount ?? 0);
  }, [review.id, review.isLiked, review.likesCount]);

  const toggle = useCallback(async () => {
    if (!user) {
      router.push('/(auth)');
      return;
    }
    if (pendingRef.current) return;

    const prevLiked = liked;
    const prevCount = likesCount;
    const nextLiked = !prevLiked;

    pendingRef.current = true;
    setPending(true);
    setHasError(false);
    setLiked(nextLiked);
    setLikesCount(Math.max(0, prevCount + (nextLiked ? 1 : -1)));

    try {
      const res = nextLiked ? await likeReview(review.id) : await unlikeReview(review.id);
      setLiked(res.liked);
      setLikesCount(res.likesCount);
    } catch (e: any) {
      if (nextLiked && e?.response?.status === 409) {
        // Already liked on the server: keep the liked state, undo the increment.
        setLiked(true);
        setLikesCount(prevCount);
      } else {
        setLiked(prevLiked);
        setLikesCount(prevCount);
        setHasError(true);
      }
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }, [user, router, liked, likesCount, review.id]);

  return { liked, likesCount, pending, hasError, toggle };
}
