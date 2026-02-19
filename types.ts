export enum ContentType {
  MOVIE = 'MOVIE',
  SERIES = 'SERIES',
}

export enum AccessStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  NONE = 'NONE'
}

export interface Episode {
  id: string;
  title: string;
  vimeoId: string;
  season?: number;
  number: number;
}

export interface ContentItem {
  id: string;
  title: string;
  description: string;
  posterUrl: string;
  type: ContentType;
  vimeoId: string; // Used for Movie ID or Series Trailer/Default
  isVip: boolean;
  vipPassword?: string;
  season?: number; // Total seasons or current season context
  episodes?: Episode[];
}

export interface AccessRequest {
  id: string;
  contentId: string;
  contentTitle: string;
  timestamp: number;
  status: AccessStatus;
}

export interface AppConfig {
  siteName: string;
  logoUrl: string;
}