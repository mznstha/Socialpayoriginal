/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { KYCStatus, TxStatus, User, Post, Comment, Message, Group, Transaction, MiniProgram, RecurringPayment } from '../src/types';

const DATA_DIR = path.resolve(process.cwd(), 'data');

// Schema Interfaces
interface DbSchema {
  users: User[];
  posts: Post[];
  messages: Message[];
  groups: Group[];
  transactions: Transaction[];
  miniPrograms: MiniProgram[];
  recurringPayments?: RecurringPayment[];
}

const DEFAULT_DB: DbSchema = {
  recurringPayments: [],
  users: [
    {
      id: 'demo-user-id',
      email: 'demo@socialpay.io',
      displayName: 'Sarah Jenkins',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      bio: 'Digital nomad & fintech enthusiast ✨ Let\'s connect and share!',
      country: 'USA',
      kycStatus: KYCStatus.VERIFIED,
      balance: 154020, // $1,540.20
      currency: 'USD',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'david-user-id',
      email: 'david@socialpay.io',
      displayName: 'David Cho',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      bio: 'Fullstack builder. Crypto explorer. Coffee maker.',
      country: 'KOR',
      kycStatus: KYCStatus.VERIFIED,
      balance: 42000, // $420.00
      currency: 'USD',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'elena-user-id',
      email: 'elena@socialpay.io',
      displayName: 'Elena Rostova',
      avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      bio: 'Travel blogger. Sharing experiences around the globe ✈️🌏',
      country: 'FRA',
      kycStatus: KYCStatus.VERIFIED,
      balance: 89000, // $890.00
      currency: 'USD',
      createdAt: new Date().toISOString(),
    }
  ],
  posts: [
    {
      id: 'post-1',
      authorId: 'elena-user-id',
      authorName: 'Elena Rostova',
      authorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      content: 'Hello everyone! Extremely excited to join SocialPay. Sending money instantly while scrolling through my daily feed is next-level convenience. ☕️📱 Check out my view from the café in Paris today!',
      imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
      likesCount: 14,
      likedBy: ['david-user-id'],
      comments: [
        {
          id: 'comment-1',
          postId: 'post-1',
          authorId: 'david-user-id',
          authorName: 'David Cho',
          authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
          content: 'Amazing view Elena! Enjoy the coffee!',
          createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
        }
      ],
      sharesCount: 2,
    },
    {
      id: 'post-2',
      authorId: 'david-user-id',
      authorName: 'David Cho',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      content: 'I just finished setting up a custom Currency Exchange Mini-Program for the SocialPay ecosystem! Developers can write modular applets right here. Sandbox engine loading perfectly.',
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
      likesCount: 8,
      likedBy: ['demo-user-id'],
      comments: [],
      sharesCount: 1,
    }
  ],
  messages: [
    {
      id: 'msg-1',
      senderId: 'david-user-id',
      senderName: 'David Cho',
      senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      recipientId: 'demo-user-id',
      content: 'Hey Sarah! Welcome to SocialPay. Did you test the peer-to-peer payment features yet?',
      encrypted: true,
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
    },
    {
      id: 'msg-2',
      senderId: 'demo-user-id',
      senderName: 'Sarah Jenkins',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      recipientId: 'david-user-id',
      content: 'Hi David! Yes, I just logged in. The interface looks incredibly clean, love the speed!',
      encrypted: true,
      createdAt: new Date(Date.now() - 3600000 * 23.5).toISOString(),
    },
    {
      id: 'msg-3',
      senderId: 'david-user-id',
      senderName: 'David Cho',
      senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      recipientId: 'demo-user-id',
      content: 'Awesome! Let me know if you want to try sending a request or a payment transaction.',
      encrypted: true,
      createdAt: new Date(Date.now() - 3600000 * 23).toISOString(),
    }
  ],
  groups: [
    {
      id: 'group-fintech',
      name: 'Global FinTech Hub',
      avatarUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150',
      members: ['demo-user-id', 'david-user-id', 'elena-user-id'],
      createdAt: new Date().toISOString(),
    }
  ],
  transactions: [
    {
      id: 'tx-1',
      senderId: 'elena-user-id',
      senderName: 'Elena Rostova',
      recipientId: 'demo-user-id',
      recipientName: 'Sarah Jenkins',
      amount: 4500, // $45.00
      currency: 'USD',
      note: 'Dinner split last night 🍕',
      status: TxStatus.COMPLETED,
      fraudScore: 0.02,
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    },
    {
      id: 'tx-2',
      senderId: 'demo-user-id',
      senderName: 'Sarah Jenkins',
      recipientId: 'david-user-id',
      recipientName: 'David Cho',
      amount: 15300, // $153.00
      currency: 'USD',
      note: 'Hardware parts contribution',
      status: TxStatus.COMPLETED,
      fraudScore: 0.05,
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    }
  ],
  miniPrograms: [
    {
      id: 'weather-widget',
      ownerId: 'david-user-id',
      name: 'Atmosphere Live',
      description: 'Get location forecasts, live telemetry & atmospheric insights dynamically.',
      iconUrl: 'CloudSun',
      version: '1.2.0',
      code: `// Interactive weather widget logic
const cities = [
  { name: 'Seoul', temp: '18°C', condition: 'Sunny ☀️', moisture: '45%' },
  { name: 'Paris', temp: '14°C', condition: 'Mild Rain 🌧️', moisture: '88%' },
  { name: 'New York', temp: '22°C', condition: 'Partly Cloudy ⛅', moisture: '60%' },
  { name: 'Singapore', temp: '31°C', condition: 'Humid Thunderstorms ⛈️', moisture: '90%' }
];
return { cities };`,
      isActive: true,
      permissions: [],
    },
    {
      id: 'currency-converter',
      ownerId: 'david-user-id',
      name: 'Dynamic Swap Rates',
      description: 'Simulate financial currency matrix swaps instantly across world denominations.',
      iconUrl: 'TrendingUp',
      version: '1.0.1',
      code: `const rates = { USD: 1, EUR: 0.92, KRW: 1380, JPY: 156 };
return { rates };`,
      isActive: true,
      permissions: [],
    },
    {
      id: 'calc-widget',
      ownerId: 'elena-user-id',
      name: 'Micro Ledger Calculator',
      description: 'Quick micro arithmetic for dividing P2P bills, shares, and tax percentages.',
      iconUrl: 'Calculator',
      version: '1.0.0',
      code: `return { operations: ['+', '-', '*', '/'] };`,
      isActive: true,
      permissions: [],
    }
  ],
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

const DB_FILE = path.join(DATA_DIR, 'db.json');

function readDb(): DbSchema {
  ensureDataDir();
  let dbData: DbSchema;
  if (!fs.existsSync(DB_FILE)) {
    dbData = DEFAULT_DB;
    saveDb(dbData);
  } else {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    try {
      dbData = JSON.parse(raw);
    } catch (e) {
      console.error('Failed to parse DB, resetting structure', e);
      dbData = DEFAULT_DB;
    }
  }

  // Ensure Nepal payment bridge exists
  const hasBridge = dbData.users.some(u => u.id === 'nepal-payment-bridge');
  if (!hasBridge) {
    dbData.users.push({
      id: 'nepal-payment-bridge',
      email: 'nepal@socialpay.io',
      displayName: 'Nepal Gateway Enclave (eSewa/Khalti)',
      avatarUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=150',
      bio: 'Audited regional clearing gateway for Nepalese eSewa and Khalti nodes.',
      country: 'NPL',
      kycStatus: KYCStatus.VERIFIED,
      balance: 10000000,
      currency: 'NPR',
      createdAt: new Date().toISOString(),
      handle: '@nepal_clearing_node',
      coverUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800',
      workplace: 'Nepal National Clearing House',
      relationship: 'Autonomous Sandbox Bridge',
      joinedDate: 'January 2026',
      hobbies: ['Clearing Settlement', 'eSewa Portal Gateway', 'Khalti Integration', 'NPR liquidity exchange']
    });
  }

  // Ensure Kathmandu contact is present
  const hasKtmUser = dbData.users.some(u => u.id === 'anish-shrestha-id');
  if (!hasKtmUser) {
    dbData.users.push({
      id: 'anish-shrestha-id',
      email: 'anish@socialpay.np',
      displayName: 'Anish Shrestha',
      avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
      bio: 'Nepal payment integrator & developer from Kathmandu. Hit my node anytime to wire Rs Rupees!',
      country: 'NPL',
      kycStatus: KYCStatus.VERIFIED,
      balance: 950000, // NPR 9,500
      currency: 'NPR',
      createdAt: new Date().toISOString(),
      handle: '@anish_shrestha_ktm',
      coverUrl: 'https://images.unsplash.com/photo-1533130061792-64b345e4a833?w=800',
      workplace: 'KTM Software Enclave Ltd',
      relationship: 'Engaged',
      joinedDate: 'March 2026',
      hobbies: ['Mountain Trekking', 'Himalayan Nature Photography', 'Local Momos', 'Khalti API testbed']
    });
  }

  // Backwards-compatible defaults for existing profiles
  dbData.users.forEach(u => {
    if (!u.handle) {
      if (u.id === 'demo-user-id') {
        u.handle = '@jenkins_nomad';
        u.coverUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800';
        u.workplace = 'SocialPay Tech Lead';
        u.relationship = 'In a relationship';
        u.joinedDate = 'June 2025';
        u.hobbies = ['Traveling', 'TypeScript Engineering', 'Cappuccinos', 'Yoga'];
        u.lifeEvents = [{ id: 'e1', date: 'Dec 2025', title: 'Joined SocialPay Ledger Enclave', desc: 'Pre-authorized and routed micro-transfers internationally.' }];
      } else if (u.id === 'david-user-id') {
        u.handle = '@david_cho_builds';
        u.coverUrl = 'https://images.unsplash.com/photo-1618005198143-d366800e49be?w=800';
        u.workplace = 'W3 Ledger Architect';
        u.relationship = 'Single';
        u.joinedDate = 'August 2025';
        u.hobbies = ['Robotics', 'Micro-remittance Labs', 'Espressos', 'Rock Climbing'];
      } else if (u.id === 'elena-user-id') {
        u.handle = '@elena_wanderer';
        u.coverUrl = 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=800';
        u.workplace = 'Wanderlust Media Publisher';
        u.relationship = 'Married';
        u.joinedDate = 'September 2025';
        u.hobbies = ['Wanderlust writing', 'Parisian Café Scouting', 'Eiffel Photography', 'Heli-skiing'];
      } else {
        u.handle = '@' + u.displayName.toLowerCase().replace(/\s+/g, '_');
        u.coverUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800';
      }
    }
  });

  return dbData;
}

function saveDb(data: DbSchema) {
  ensureDataDir();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export const db = {
  getUsers: (): User[] => readDb().users,
  getUserById: (id: string): User | undefined => readDb().users.find(u => u.id === id),
  getUserByEmail: (email: string): User | undefined => readDb().users.find(u => u.email.toLowerCase() === email.toLowerCase()),
  updateUser: (userId: string, updates: Partial<User>): User => {
    const current = readDb();
    const index = current.users.findIndex(u => u.id === userId);
    if (index === -1) throw new Error('User not found');
    const updatedUser = { ...current.users[index], ...updates };
    current.users[index] = updatedUser;
    
    // update cached author details in posts, comments, etc., to preserve consistency
    current.posts = current.posts.map(p => {
      if (p.authorId === userId) {
        return {
          ...p,
          authorName: updatedUser.displayName,
          authorAvatar: updatedUser.avatarUrl,
        };
      }
      return p;
    });
    
    saveDb(current);
    return updatedUser;
  },
  addUser: (user: User) => {
    const current = readDb();
    current.users.push(user);
    saveDb(current);
    return user;
  },

  getPosts: (): Post[] => readDb().posts.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  addPost: (post: Post) => {
    const current = readDb();
    current.posts.push(post);
    saveDb(current);
    return post;
  },
  likePost: (postId: string, userId: string): Post => {
    const current = readDb();
    const post = current.posts.find(p => p.id === postId);
    if (!post) throw new Error('Post not found');
    const userIndex = post.likedBy.indexOf(userId);
    if (userIndex === -1) {
      post.likedBy.push(userId);
      post.likesCount += 1;
    } else {
      post.likedBy.splice(userIndex, 1);
      post.likesCount -= 1;
    }
    saveDb(current);
    return post;
  },
  addComment: (postId: string, comment: Comment): Post => {
    const current = readDb();
    const post = current.posts.find(p => p.id === postId);
    if (!post) throw new Error('Post not found');
    post.comments.push(comment);
    saveDb(current);
    return post;
  },
  sharePost: (postId: string): Post => {
    const current = readDb();
    const post = current.posts.find(p => p.id === postId);
    if (!post) throw new Error('Post not found');
    post.sharesCount += 1;
    saveDb(current);
    return post;
  },

  getMessages: (userId: string): Message[] => {
    // Return direct messages involving this user, or any messages with group scopes
    const all = readDb().messages;
    return all.filter(m => m.senderId === userId || m.recipientId === userId || m.groupId);
  },
  addMessage: (msg: Message) => {
    const current = readDb();
    current.messages.push(msg);
    saveDb(current);
    return msg;
  },

  getGroups: (): Group[] => readDb().groups,
  getTransactions: (userId: string): Transaction[] => {
    const all = readDb().transactions;
    return all.filter(t => t.senderId === userId || t.recipientId === userId).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  getTransactionById: (id: string): Transaction | undefined => {
    return readDb().transactions.find(t => t.id === id);
  },
  updateTransaction: (id: string, updates: Partial<Transaction>): Transaction => {
    const current = readDb();
    const index = current.transactions.findIndex(t => t.id === id);
    if (index === -1) throw new Error('Transaction not found');
    const updated = { ...current.transactions[index], ...updates };
    current.transactions[index] = updated;
    saveDb(current);
    return updated;
  },
  addTransaction: (tx: Transaction) => {
    const current = readDb();
    current.transactions.push(tx);
    saveDb(current);
    return tx;
  },

  getMiniPrograms: (): MiniProgram[] => readDb().miniPrograms,
  addMiniProgram: (mp: MiniProgram) => {
    const current = readDb();
    current.miniPrograms.push(mp);
    saveDb(current);
    return mp;
  },

  getRecurringPayments: (userId: string): RecurringPayment[] => {
    const dbData = readDb();
    if (!dbData.recurringPayments) dbData.recurringPayments = [];
    return dbData.recurringPayments.filter(rp => rp.senderId === userId || rp.recipientId === userId);
  },
  addRecurringPayment: (rp: RecurringPayment): RecurringPayment => {
    const dbData = readDb();
    if (!dbData.recurringPayments) dbData.recurringPayments = [];
    dbData.recurringPayments.push(rp);
    saveDb(dbData);
    return rp;
  },
  updateRecurringPayment: (id: string, updates: Partial<RecurringPayment>): RecurringPayment => {
    const dbData = readDb();
    if (!dbData.recurringPayments) dbData.recurringPayments = [];
    const idx = dbData.recurringPayments.findIndex(rp => rp.id === id);
    if (idx === -1) throw new Error('Recurring payment schedule not found');
    dbData.recurringPayments[idx] = { ...dbData.recurringPayments[idx], ...updates };
    saveDb(dbData);
    return dbData.recurringPayments[idx];
  },
  deleteRecurringPayment: (id: string): void => {
    const dbData = readDb();
    if (!dbData.recurringPayments) dbData.recurringPayments = [];
    dbData.recurringPayments = dbData.recurringPayments.filter(rp => rp.id !== id);
    saveDb(dbData);
  },
  processDueRecurringPayments: (userId: string): number => {
    const dbData = readDb();
    if (!dbData.recurringPayments) dbData.recurringPayments = [];
    
    let updated = false;
    let count = 0;
    const now = Date.now();
    
    dbData.recurringPayments.forEach(rp => {
      if (rp.status === 'active' && new Date(rp.nextTriggerAt).getTime() <= now) {
        const sender = dbData.users.find(u => u.id === rp.senderId);
        const recipient = dbData.users.find(u => u.id === rp.recipientId);
        
        if (sender && recipient && sender.balance >= rp.amount) {
          sender.balance -= rp.amount;
          recipient.balance += rp.amount;
          
          const newTx = {
            id: `tx_rec_${Date.now()}_${count}`,
            senderId: rp.senderId,
            senderName: sender.displayName,
            recipientId: rp.recipientId,
            recipientName: recipient.displayName,
            amount: rp.amount,
            currency: rp.currency,
            note: `${rp.note} [Recurring Scheduled Payment: ${rp.interval}]`,
            status: TxStatus.COMPLETED,
            fraudScore: 0.001,
            createdAt: new Date().toISOString(),
          };
          dbData.transactions.push(newTx);
          
          rp.lastTriggeredAt = new Date().toISOString();
          
          let intervalMs = 24 * 60 * 60 * 1000; // daily default
          if (rp.interval === 'weekly') {
            intervalMs = 7 * 24 * 60 * 60 * 1000;
          } else if (rp.interval === 'monthly') {
            intervalMs = 30 * 24 * 60 * 60 * 1000;
          }
          rp.nextTriggerAt = new Date(now + intervalMs).toISOString();
          
          updated = true;
          count++;
        } else if (sender && sender.balance < rp.amount) {
          rp.status = 'paused';
          rp.note = `[Auto-paused: Insufficient Funds] ${rp.note}`;
          updated = true;
        }
      }
    });
    
    if (updated) {
      saveDb(dbData);
    }
    return count;
  },
};
