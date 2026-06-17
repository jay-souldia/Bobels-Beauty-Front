export interface Review {
  id: string;
  customerId: string;
  customerFirstName?: string;
  customerLastName?: string;
  serviceId?: string;
  serviceName?: string;
  productId?: string;
  productName?: string;
  entityType?: string;
  rating: number;
  comment?: string;
  reviewDate: string;
  createdAt?: string;
  status: ReviewStatus;
  isApproved: boolean;
  isVerifiedPurchase: boolean;
}

export enum ReviewStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected'
}

export interface CreateReviewDto {
  serviceId?: string;
  productId?: string;
  rating: number;
  comment?: string;
}

export interface UpdateReviewDto {
  rating?: number;
  comment?: string;
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: RatingDistribution;
}

export interface RatingDistribution {
  fiveStar: number;
  fourStar: number;
  threeStar: number;
  twoStar: number;
  oneStar: number;
}
