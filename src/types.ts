/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum KYCStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  SUSPENDED = 'SUSPENDED',
}

export enum TxStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  DISPUTED = 'DISPUTED',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  bio: string;
  country: string;
  kycStatus: KYCStatus;
  balance: number; // In cents
  currency: string;
  createdAt: string;
  handle?: string;
  coverUrl?: string;
  workplace?: string;
  relationship?: string;
  joinedDate?: string;
  hobbies?: string[];
  lifeEvents?: Array<{ id: string; date: string; title: string; desc: string }>;
  nepalAccounts?: Array<{
    provider: 'esewa' | 'khalti' | 'bank';
    accountId: string;
    accountName?: string;
    authorized: boolean;
    authorizedAt: string;
  }>;
}

export interface Profile {
  id: string;
  userId: string;
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  website?: string;
  location?: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
  likesCount: number;
  likedBy: string[]; // User IDs
  comments: Comment[];
  sharesCount: number;
  reactions?: { [userId: string]: string }; // Map of userId to reaction string e.g. 'love', 'haha'
  retweetCount?: number;
  retweetedBy?: string[];
  category?: string;
  hashtags?: string[];
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  recipientId?: string; // Direct DM
  groupId?: string; // Group DM
  content: string;
  encrypted: boolean;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  avatarUrl: string;
  members: string[]; // User IDs
  createdAt: string;
}

export interface Transaction {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  amount: number; // In cents
  currency: string;
  note?: string;
  status: TxStatus;
  fraudScore: number;
  createdAt: string;
}

export interface RecurringPayment {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  amount: number; // In cents
  currency: string;
  note: string;
  interval: 'daily' | 'weekly' | 'monthly';
  status: 'active' | 'paused' | 'completed';
  createdAt: string;
  lastTriggeredAt: string | null;
  nextTriggerAt: string;
}

export interface MiniProgram {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  iconUrl: string;
  version: string;
  code: string; // React-interactive JS / static script
  isActive: boolean;
  permissions: string[];
}
