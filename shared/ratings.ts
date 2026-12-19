/**
 * /shared/ratings.ts
 * Cálculo de avaliações reais enviadas pelos usuários via modal (persistidas em localStorage).
 * Sem notas, médias ou comentários fictícios/gerados por IA.
 */

export interface UserReview {
  author: string;
  stars: number;
  comment: string;
  dateLabel: string;
}

export interface ItemRatingSummary {
  hasRatings: boolean;
  average: number;
  averageFormatted: string;
  count: number;
  reviews: UserReview[];
}

export function formatRatingValue(average: number): string {
  return average.toFixed(1).replace('.', ',');
}

export function summarizeRealReviews(reviews: UserReview[]): ItemRatingSummary {
  if (!reviews || reviews.length === 0) {
    return {
      hasRatings: false,
      average: 0,
      averageFormatted: '',
      count: 0,
      reviews: [],
    };
  }

  const totalStars = reviews.reduce((sum, rev) => sum + Math.min(5, Math.max(1, Number(rev.stars) || 0)), 0);
  const average = Number((totalStars / reviews.length).toFixed(1));

  return {
    hasRatings: true,
    average,
    averageFormatted: formatRatingValue(average),
    count: reviews.length,
    reviews,
  };
}
