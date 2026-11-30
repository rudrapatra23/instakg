export interface InstagramAccount {
  id: string;
  instagramUserId: string;
  username: string;
  tokenStatus: 'active' | 'expired' | 'revoked' | 'error' | string;
  connectedAt: string;
  profile_picture_url?: string | null;
  avatarUrl?: string | null;
  displayName?: string | null;
  followers_count?: number | null;
  follows_count?: number | null;
  media_count?: number | null;
  isVerified?: boolean;
  followerCount?: number;
  followingCount?: number;
  postsCount?: number;
  connectedPageName?: string;
  tokenExpiresInDays?: number;
}

export interface InstagramMedia {
  id: string;
  caption?: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
}

export interface AutomationRule {
  id: string;
  name: string;
  triggerKeywords: string[];
  matchType: 'contains' | 'exact';
  postScope: 'all' | 'specific';
  postTitle?: string;
  selectedMediaIds?: string[];
  replyDmMessage: string;
  publicCommentReply?: string;
  autoLikeComment: boolean;
  active: boolean;
  stats: {
    triggersCount: number;
    dmsSent: number;
    clickedCount: number;
  };
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  igUsername: string;
  igAvatar: string;
  postTitle: string;
  userComment: string;
  matchedKeyword: string;
  replyDmSent: string;
  status: 'delivered' | 'clicked' | 'failed' | 'pending';
}

export interface DashboardStats {
  totalComments: number;
  totalCommentsDelta: string;
  dmsSent: number;
  dmsDeliveryRate: string;
  clicksConverted: number;
  conversionRate: string;
  activeRulesCount: number;
}
