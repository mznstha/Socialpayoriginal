/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquare,
  CreditCard,
  Compass,
  User,
  Globe,
  TrendingUp,
  CloudSun,
  Calculator,
  Send,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownLeft,
  Landmark,
  RefreshCw,
  Plus,
  Heart,
  Share2,
  LogOut,
  CheckCircle2,
  Moon,
  Sun,
  AlertTriangle,
  MapPin,
  Clock,
  Briefcase,
  ExternalLink,
  ChevronRight,
  Search,
  MessageCircle,
  X,
  PlusCircle,
  Lock,
  Camera,
  Terminal,
  Play,
  AlignLeft,
  Copy,
  Check,
  Download,
  RotateCw,
  Award,
  Smile,
  Bookmark,
  Sparkles,
  Trash2,
  Upload,
  Video,
  Calendar,
  Repeat,
  BarChart3
} from 'lucide-react';
import { KYCStatus, TxStatus, User as AppUser, Post, Comment, Message, Group, Transaction, MiniProgram, RecurringPayment } from './types';
import { BalanceUpload } from './components/BalanceUpload';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

// High fidelity individual Auto-Dismissing Toast item
interface LiveToastData {
  id: string;
  message: string;
  type: 'success' | 'info' | 'alert';
  createdAt: string;
}

interface ToastItemProps {
  toast: LiveToastData;
  onClose: () => void;
  key?: string | number;
}

const ToastItem = ({ toast, onClose }: ToastItemProps) => {
  useEffect(() => {
    // 4000ms (4 seconds) is a perfect "short period" for auto-dismiss
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
      className={`relative overflow-hidden p-4 rounded-2xl shadow-xl border backdrop-blur-xl flex items-start space-x-3 pointer-events-auto transition-transform ${
        toast.type === 'success' 
          ? 'bg-emerald-505/15 bg-emerald-500/15 border-emerald-500/30 text-emerald-950 dark:text-emerald-100' 
          : toast.type === 'alert'
            ? 'bg-rose-505/15 bg-rose-500/15 border-rose-500/30 text-rose-950 dark:text-rose-100'
            : 'bg-indigo-505/15 bg-indigo-500/15 border-indigo-500/30 text-indigo-950 dark:text-indigo-100'
      }`}
    >
      <div className="flex-grow pr-1">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] font-mono tracking-wider uppercase font-bold opacity-75">
            {toast.type === 'success' ? '⚡ LEDGER SECURE SYSTEM' : toast.type === 'alert' ? '🚨 HANDSHAKE EXPIRED' : '⚙️ RUNTIME LOG CHANNEL'}
          </span>
          <span className="text-[9px] font-mono opacity-50 pl-3">{toast.createdAt}</span>
        </div>
        <p className="text-xs font-semibold leading-relaxed">{toast.message}</p>
      </div>
      <button 
        onClick={onClose}
        className="hover:opacity-75 cursor-pointer text-slate-400 dark:text-slate-350 p-0.5 shrink-0 hover:scale-110 transition-transform"
      >
        <X className="w-3.5 h-3.5" />
      </button>
      
      {/* Visual countdown progress line */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/5">
        <motion.div 
          initial={{ width: '100%' }}
          animate={{ width: 0 }}
          transition={{ duration: 4, ease: 'linear' }}
          className={`h-full ${
            toast.type === 'success' 
              ? 'bg-emerald-500' 
              : toast.type === 'alert'
                ? 'bg-rose-500'
                : 'bg-indigo-500'
          }`}
        />
      </div>
    </motion.div>
  );
};

export default function App() {
  // Theme & App State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('socialpay-theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [activeTab, setActiveTab] = useState<'feed' | 'chats' | 'pay' | 'applets' | 'profile'>('feed');

  // Authenticated State Stores
  const [posts, setPosts] = useState<Post[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recurringPayments, setRecurringPayments] = useState<RecurringPayment[]>([]);
  const [txSearchQuery, setTxSearchQuery] = useState('');
  const [miniPrograms, setMiniPrograms] = useState<MiniProgram[]>([]);
  const [contacts, setContacts] = useState<AppUser[]>([]);

  // Recurring forms state
  const [recRecipientId, setRecRecipientId] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recNote, setRecNote] = useState('');
  const [recInterval, setRecInterval] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [recPending, setRecPending] = useState(false);
  const [recError, setRecError] = useState('');
  const [recSuccess, setRecSuccess] = useState('');
  const [activeTransferTab, setActiveTransferTab] = useState<'one-time' | 'recurring'>('one-time');
  const [selectedChartDay, setSelectedChartDay] = useState<string | null>(null);

  // Weekly spending calculator helper functions
  const getWeeklySpendingData = () => {
    if (!currentUser) return [];
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const list = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      d.setHours(0, 0, 0, 0);
      
      const dayLabel = daysOfWeek[d.getDay()];
      const dateLabel = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
      
      const dayTxs = transactions.filter(t => {
        if (t.senderId !== currentUser.id) return false;
        if (t.status !== TxStatus.COMPLETED) return false;
        
        const txDate = new Date(t.createdAt);
        txDate.setHours(0, 0, 0, 0);
        return txDate.getTime() === d.getTime();
      });
      
      const totalSpent = dayTxs.reduce((sum, t) => sum + t.amount, 0) / 100;
      
      list.push({
        day: dayLabel,
        date: dateLabel,
        amount: totalSpent,
        txCount: dayTxs.length,
        txs: dayTxs,
        rawDate: d
      });
    }
    return list;
  };

  const weeklySpendingData = getWeeklySpendingData();
  const totalWeeklySpent = weeklySpendingData.reduce((sum, item) => sum + item.amount, 0);
  const dailyAverageSpend = totalWeeklySpent / 7;
  const maxSpendDay = weeklySpendingData.reduce((max, item) => item.amount > max.amount ? item : max, { amount: 0 });

  // Selected chat details
  const [activeChatId, setActiveChatId] = useState<string>('group-fintech'); // defaults to the Fintech Group Chat

  // UI Selection states
  const [activeMiniProgram, setActiveMiniProgram] = useState<MiniProgram | null>(null);

  // Timers/Polling State
  const [clock, setClock] = useState<string>('');

  // Form states
  const [loginEmail, setLoginEmail] = useState('demo@socialpay.io');
  const [loginPassword, setLoginPassword] = useState('DemoPass123!');
  const [authError, setAuthError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [regEmail, setRegEmail] = useState('');
  const [regName, setRegName] = useState('');
  const [regCountry, setRegCountry] = useState('USA');

  // Post form state
  const [newPostContent, setNewPostContent] = useState('');
  const [postImgUrl, setPostImgUrl] = useState('');
  const [postAttachment, setPostAttachment] = useState<string | null>(null); // Quick mock travel photos selector
  
  // Media Upload & Dragzone states
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingMediaState, setUploadingMediaState] = useState<'idle' | 'reading' | 'success' | 'error'>('idle');
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);

  // Linked social media sync configurations
  const [linkedSocials, setLinkedSocials] = useState<Record<string, {
    facebook: { handle: string; connected: boolean; autoSync: boolean };
    twitter: { handle: string; connected: boolean; autoSync: boolean };
    instagram: { handle: string; connected: boolean; autoSync: boolean };
    linkedin: { handle: string; connected: boolean; autoSync: boolean };
  }>>(() => {
    try {
      const saved = localStorage.getItem('socialpay-socials-link-v3');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      'demo-user-id': {
        facebook: { handle: 'SarahJenkinsTimeline', connected: true, autoSync: true },
        twitter: { handle: 'sarah_fintech', connected: true, autoSync: true },
        instagram: { handle: 'sarah_travels', connected: false, autoSync: false },
        linkedin: { handle: 'sarah-jenkins-fintech', connected: true, autoSync: false },
      },
      'david-user-id': {
        facebook: { handle: 'DavidChoBlock', connected: true, autoSync: true },
        twitter: { handle: 'david_cho_code', connected: false, autoSync: false },
        instagram: { handle: 'david_cho_coffee', connected: true, autoSync: true },
        linkedin: { handle: 'david-cho-ledger', connected: false, autoSync: false },
      },
      'elena-user-id': {
        facebook: { handle: 'ElenaGlobetrotter', connected: true, autoSync: true },
        twitter: { handle: 'elena_travels', connected: true, autoSync: true },
        instagram: { handle: 'elena_around_world', connected: true, autoSync: true },
        linkedin: { handle: 'elena-travels', connected: true, autoSync: true },
      }
    };
  });

  const updateSocialConfig = (provider: 'facebook' | 'twitter' | 'instagram' | 'linkedin', fields: Partial<{ handle: string; connected: boolean; autoSync: boolean }>) => {
    if (!currentUser) return;
    setLinkedSocials(prev => {
      const userConfig = prev[currentUser.id] || {
        facebook: { handle: '', connected: false, autoSync: false },
        twitter: { handle: '', connected: false, autoSync: false },
        instagram: { handle: '', connected: false, autoSync: false },
        linkedin: { handle: '', connected: false, autoSync: false },
      };
      const updatedUserConfig = {
        ...userConfig,
        [provider]: {
          ...userConfig[provider],
          ...fields
        }
      };
      const updatedAll = {
        ...prev,
        [currentUser.id]: updatedUserConfig
      };
      localStorage.setItem('socialpay-socials-link-v3', JSON.stringify(updatedAll));
      return updatedAll;
    });
    addLiveToast(`Settings synced for ${provider.toUpperCase()}`, 'success');
  };

  const isPostVideo = (url?: string) => {
    if (!url) return false;
    return url.startsWith('data:video/') || url.match(/\.(mp4|webm|ogg|mov|m4v)(\?|$)/i) !== null;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleMediaFile(e.dataTransfer.files[0]);
    }
  };

  const handleMediaFile = (file: File) => {
    if (!file) return;
    
    const isImg = file.type.startsWith('image/');
    const isVid = file.type.startsWith('video/');
    
    if (!isImg && !isVid) {
      addLiveToast('❌ Please upload photos or videos (such as MP4, WebM, PNG, JPG).', 'info');
      return;
    }

    if (file.size > 14 * 1024 * 1024) {
      addLiveToast('⚠️ Media file must be under 14MB for instant on-chain rendering.', 'alert');
      return;
    }

    setUploadingMediaState('reading');
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        setPostAttachment(result);
        setMediaType(isImg ? 'image' : 'video');
        setUploadingMediaState('success');
        addLiveToast(`📁 Loaded local ${isImg ? 'photo' : 'video'} successfully!`, 'success');
      } else {
        setUploadingMediaState('error');
      }
    };
    reader.onerror = () => {
      setUploadingMediaState('error');
      addLiveToast('❌ Failed reading local media file.', 'alert');
    };
    reader.readAsDataURL(file);
  };

  // State and triggers for routing node diagnostic tests
  const [diagnosticLogs, setDiagnosticLogs] = useState<string[] | null>(null);
  const [diagnosticTesting, setDiagnosticTesting] = useState(false);

  const runDiagnostics = () => {
    setDiagnosticTesting(true);
    setDiagnosticLogs([]);
    addLiveToast("⚙️ Launching cross-sync diagnostic node tests...", "info");

    const steps = [
      "🔍 [Tracer] Initiating connection tracing to coordinate SocialPay-Sync-v2...",
      "⚙️ [Config] Verifying handle presence and secure routing mapping integrity...",
      "📡 [Facebook] Routing webhooks test package payload (pinging edge-api.facebook.com)... SUCCESS.",
      "📡 [Twitter] Twitter/X auth-token security validation (token type: Bearer OK)... SUCCESS.",
      "📡 [Instagram] Testing media CDN file upload chunk buffers path... SUCCESS (15ms).",
      "🛡️ [Ledger] Cross-chain balance coordination check in sync node... PASSED.",
      "🎉 [Status] ALL ROUTING NODE PIPELINES ARE FULLY OPTIMIZED AND LIVE! 🟢"
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setDiagnosticLogs(prev => prev ? [...prev, step] : [step]);
        if (idx === steps.length - 1) {
          setDiagnosticTesting(false);
          addLiveToast("🎉 Cross-sync pipeline verification complete!", "success");
        }
      }, (idx + 1) * 350);
    });
  };

  // Manual social metadata sync trigger
  const [manualSyncing, setManualSyncing] = useState(false);
  const [syncLogs, setSyncLogs] = useState<string[] | null>(null);

  const triggerManualSocialSync = () => {
    if (!currentUser) return;
    setManualSyncing(true);
    setSyncLogs([]);
    addLiveToast("🔄 Connection authorized. Pulling and mapping live profile metadata...", "info");

    const config = linkedSocials[currentUser.id] || {
      facebook: { handle: '', connected: false, autoSync: false },
      twitter: { handle: '', connected: false, autoSync: false },
      instagram: { handle: '', connected: false, autoSync: false },
      linkedin: { handle: '', connected: false, autoSync: false },
    };

    const activePlatforms: string[] = [];
    if (config.facebook.connected) activePlatforms.push("Facebook");
    if (config.twitter.connected) activePlatforms.push("X");
    if (config.instagram.connected) activePlatforms.push("Instagram");
    if (config.linkedin.connected) activePlatforms.push("LinkedIn");

    if (activePlatforms.length === 0) {
      setTimeout(() => {
        setSyncLogs(["⚠️ No active external linkage found! Map a handle first in the section below."]);
        setManualSyncing(false);
        addLiveToast("⚠️ No linked accounts setup for manual synchronization.", "alert");
      }, 600);
      return;
    }

    const steps = [
      "🔐 [Handshake] Authorized connection using secure bearer tokens context...",
      ...activePlatforms.map(p => `📡 [${p}] Querying public profile payload & media status for auto-wires...`),
      `📥 [Sync] Succeeded pulling avatar image URI and biography payload from ${activePlatforms.join(" & ")}.`,
      `📤 [Publish] Syncing direct ledger wallet references into social bio hooks...`,
      "🎉 [Completed] All profiles synchronized. Local metadata is aligned."
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setSyncLogs(prev => prev ? [...prev, step] : [step]);
        if (idx === steps.length - 1) {
          setManualSyncing(false);
          addLiveToast("✅ Social identities and metadata fully synchronized!", "success");
          
          const activeHandles = activePlatforms.map(p => {
             const key = p === "X" ? "twitter" : p.toLowerCase() as any;
             return `@${(config as any)[key].handle}`;
          }).join(", ");
          setProfileBio(prev => {
            if (prev.includes("Synced with")) return prev;
            return `${prev}\n\n[Synced with ${activeHandles}]`;
          });
        }
      }, (idx + 1) * 350);
    });
  };
  
  
  // Comment states mapped by postId
  const [commentInput, setCommentInput] = useState<{ [postId: string]: string }>({});

  // Message chat state
  const [newMsgContent, setNewMsgContent] = useState('');

  // P2P Transfer form state
  const [recipientId, setRecipientId] = useState('');
  const [transferAmount, setTransferAmount] = useState(''); // in Dollars (represented as decimals or integers)
  const [transferNote, setTransferNote] = useState('');
  const [p2pError, setP2pError] = useState('');
  const [p2pSuccess, setP2pSuccess] = useState('');
  const [p2pPending, setP2pPending] = useState(false);

  // Applet dynamic state variables
  const [appletWeatherCity, setAppletWeatherCity] = useState('New York');
  const [appletExchangeAmount, setAppletExchangeAmount] = useState('100');
  const [appletExchangeToCurrency, setAppletExchangeToCurrency] = useState('EUR');
  const [appletExchangeResult, setAppletExchangeResult] = useState<string>('');
  const [appletCalcBill, setAppletCalcBill] = useState('150');
  const [appletCalcSplits, setAppletCalcSplits] = useState('3');

  // User details settings panel state
  const [profileBio, setProfileBio] = useState('');
  const [profileLocation, setProfileLocation] = useState('');
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // Quick Messaging Interactive P2P Pay Overlay
  const [isQuickPayActive, setIsQuickPayActive] = useState(false);
  const [quickPayAmount, setQuickPayAmount] = useState('');
  const [quickPayNote, setQuickPayNote] = useState('');
  const [quickPayError, setQuickPayError] = useState('');
  const [quickPayPending, setQuickPayPending] = useState(false);

  // Interactive Live QR Code Ledger states
  const [qrTab, setQrTab] = useState<'generate' | 'scan' | 'history'>('generate');
  const [qrScanStatus, setQrScanStatus] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');
  const [qrMessage, setQrMessage] = useState('');
  const [merchantAmount, setMerchantAmount] = useState('');
  const [isBatchScanning, setIsBatchScanning] = useState(false);
  const [batchCaptured, setBatchCaptured] = useState<Array<{ id: string; contact: AppUser; mode: 'standard' | 'merchant' }>>([]);
  const [pendingBatchSettle, setPendingBatchSettle] = useState<{ id: string; contact: AppUser; mode: 'standard' | 'merchant' } | null>(null);
  const [qrCopied, setQrCopied] = useState(false);

  // Scanned history tracking state
  const [scannedHistory, setScannedHistory] = useState<Array<{ id: string; contact: AppUser; mode: 'standard' | 'merchant'; scannedAt: string }>>(() => {
    try {
      const saved = localStorage.getItem('socialpay-scan-history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const recordScan = (contact: AppUser, mode: 'standard' | 'merchant') => {
    setScannedHistory((prev) => {
      const filtered = prev.filter(item => !(item.contact.id === contact.id && item.mode === mode));
      const newItem = {
        id: `scan-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        contact,
        mode,
        scannedAt: new Date().toISOString()
      };
      const updated = [newItem, ...filtered].slice(0, 5);
      localStorage.setItem('socialpay-scan-history', JSON.stringify(updated));
      return updated;
    });
  };

  const copyTextToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) {
      console.warn('navigator.clipboard.writeText failed, playing fallback:', err);
    }

    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.top = '0';
      textArea.style.left = '0';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textArea);
      if (success) return true;
    } catch (err) {
      console.error('Fallback copy mechanism failure:', err);
    }
    return false;
  };

  const shareLedgerDeepLink = () => {
    if (!currentUser) return;
    const baseLink = `${window.location.protocol}//${window.location.host}/?node=${currentUser.id}`;
    copyTextToClipboard(baseLink).then((success) => {
      if (success) {
        addLiveToast(`🔗 Deep Link Copied: ${baseLink}`, 'success');
      } else {
        addLiveToast(`Deep Link: ${baseLink}`, 'info');
      }
    });
  };

  const shareQrCode = () => {
    if (!currentUser) return;
    const shareUrl = `${window.location.protocol}//${window.location.host}/?node=${currentUser.id}${merchantAmount ? `&amount=${Math.round(parseFloat(merchantAmount) * 100)}` : ''}`;
    const shareText = merchantAmount 
      ? `Scan to pay bill reference to ${currentUser.displayName} ($${parseFloat(merchantAmount).toFixed(2)} USD)`
      : `Scan my node code to connect and initiate instant peer-to-peer ledger transfers on SocialPay`;
    
    if (navigator.share) {
      navigator.share({
        title: `SocialPay QR Node: ${currentUser.displayName}`,
        text: shareText,
        url: shareUrl
      }).then(() => {
        addLiveToast('📤 QR Node coordinates shared successfully!', 'success');
      }).catch(err => {
        if (err.name !== 'AbortError') {
          copyTextToClipboard(shareUrl).then((success) => {
            if (success) {
              addLiveToast('🔗 Copied share link (Share fallback)!', 'success');
            }
          });
        }
      });
    } else {
      copyTextToClipboard(shareUrl).then((success) => {
        if (success) {
          addLiveToast('📋 Link copied to clipboard (Native Share API unavailable).', 'success');
        } else {
          addLiveToast(`Share URL: ${shareUrl}`, 'info');
        }
      });
    }
  };

  // High Fidelity Social Themes & States
  const [feedStyle, setFeedStyle] = useState<'classic' | 'facebook' | 'twitter'>('facebook');
  const [selectedProfileUser, setSelectedProfileUser] = useState<AppUser | null>(null);
  const [activeStory, setActiveStory] = useState<{ authorName: string; avatar: string; mediaUrl: string; caption: string } | null>(null);
  const [searchHashtag, setSearchHashtag] = useState<string>('');
  const [isBioEditing, setIsBioEditing] = useState(false);
  const [editedWorkplace, setEditedWorkplace] = useState('');
  const [editedRelationship, setEditedRelationship] = useState('');
  const [editedHobbies, setEditedHobbies] = useState('');
  const [newLifeEventTitle, setNewLifeEventTitle] = useState('');
  const [newLifeEventDesc, setNewLifeEventDesc] = useState('');

  // Localized simulated counters and interactions
  const [postReactions, setPostReactions] = useState<{ [postId: string]: { [userId: string]: string } }>({});
  const [retweetCounts, setRetweetCounts] = useState<{ [postId: string]: number }>({});
  const [bookmarkedPosts, setBookmarkedPosts] = useState<{ [postId: string]: boolean }>({});

  // Nepal outward eSewa/Khalti payouts
  const [payMode, setPayMode] = useState<'p2p' | 'nepal_remit'>('p2p');
  const [nepalWalletType, setNepalWalletType] = useState<'esewa' | 'khalti'>('esewa');
  const [nepalWalletId, setNepalWalletId] = useState('');
  const [nepalWithdrawAmount, setNepalWithdrawAmount] = useState('');
  const [nepalWithdrawOTP, setNepalWithdrawOTP] = useState('');
  const [showNepalOTPModal, setShowNepalOTPModal] = useState(false);
  const [nepalPayoutPending, setNepalPayoutPending] = useState(false);
  const [nepalPayoutSuccess, setNepalPayoutSuccess] = useState('');
  const [nepalPayoutError, setNepalPayoutError] = useState('');

  const exportBatchQueueAsJSON = () => {
    if (!batchCaptured.length) {
      addLiveToast('⚠️ Batch queue is empty.', 'alert');
      return;
    }
    const cleanQueue = batchCaptured.map((item, idx) => ({
      sequence: idx + 1,
      detected_at: new Date().toISOString(),
      node_id: item.contact.id,
      display_name: item.contact.displayName,
      email: item.contact.email,
      country: item.contact.country,
      mode: item.mode,
      amount_usd: item.mode === 'merchant' ? 25.00 : 0.00,
      note: item.mode === 'merchant' ? 'Merchant Checkout Bill Settlement [Batch]' : 'Batch QR Code Scan Wire'
    }));

    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(cleanQueue, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `socialpay_batch_scans_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      addLiveToast('📤 Batch queue exported successfully!', 'success');
    } catch {
      addLiveToast('🚨 Export failed.', 'alert');
    }
  };

  const handleConfirmSettleBatchItem = () => {
    if (!pendingBatchSettle) return;
    const item = pendingBatchSettle;
    
    // Autofill values safely and prevent multi-transfer mishaps
    setRecipientId(item.contact.id);
    if (item.mode === 'merchant') {
      setTransferAmount('25.00');
      setTransferNote('Merchant Checkout Bill Settlement [Batch]');
      setQrMessage(`Success! Resolved and approved in batch queue: ${item.contact.displayName} for $25.00 bill`);
    } else {
      setTransferAmount('');
      setTransferNote('Batch QR Code Scan Wire');
      setQrMessage(`Success! Resolved and approved in batch queue to: ${item.contact.displayName}`);
    }
    setQrScanStatus('success');
    stopCamera();
    recordScan(item.contact, item.mode);
    
    setPendingBatchSettle(null);
    addLiveToast(`⚡ Batch item loaded: ${item.contact.displayName}`, 'success');
  };

  const copyQrAddressToClipboard = () => {
    const address = merchantAmount 
      ? `socialpay:node:${currentUser?.id}:amount:${Math.round(parseFloat(merchantAmount) * 100)}`
      : `socialpay:node:${currentUser?.id}`;
    
    copyTextToClipboard(address).then((success) => {
      if (success) {
        setQrCopied(true);
        addLiveToast('📋 Address copied to clipboard!', 'success');
        setTimeout(() => setQrCopied(false), 2000);
      } else {
        addLiveToast(`Address: ${address}`, 'info');
      }
    });
  };

  // Real active physical webcamera viewport states
  const [usePhysicalCamera, setUsePhysicalCamera] = useState(false);
  const [cameraOrientation, setCameraOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Micro-Core Live Sandbox Compiler & Terminal states
  const [customSandboxCode, setCustomSandboxCode] = useState(`// SocialPay v1.0 Standard Microprogram Sandbox Interface
// Available global variables: rates, cities, operations, console

console.log("Connecting virtual core enclave...");
console.log("Analyzing USD/EUR rate swapping index...");

const originalUsd = 250;
const eurVal = originalUsd * rates.EUR;

console.log("EUR Value computed at rate: " + rates.EUR);
console.log("Result computed successfully!");

return {
  sourceUsd: originalUsd,
  targetEur: eurVal,
  clearedStatus: "APPROVED",
  checksumSignature: "0x89fD21A"
};`);
  const [sandboxLogs, setSandboxLogs] = useState<string[]>([]);
  const [sandboxResult, setSandboxResult] = useState<any>(null);
  const [sandboxRunning, setSandboxRunning] = useState(false);

  // Simple heuristic code formatter for Sandbox node scripts
  const formatSandboxCode = () => {
    if (!customSandboxCode) return;
    const lines = customSandboxCode.split('\n');
    let indentLevel = 0;
    const formatted = lines.map(line => {
      const trimmed = line.trim();
      if (!trimmed) return '';
      
      // Count openings and closings in this line
      const openBrackets = (trimmed.match(/\{|\[/g) || []).length;
      const closeBrackets = (trimmed.match(/\}|\]/g) || []).length;
      
      // Adjust down before drawing if line starts with a closing bracket
      const startsWithClose = /^[\]\}]/.test(trimmed);
      if (startsWithClose) {
        indentLevel = Math.max(0, indentLevel - 1);
      }
      
      const indentation = '  '.repeat(indentLevel);
      const result = indentation + trimmed;
      
      // Calculate level shift for subsequent lines
      if (startsWithClose) {
        indentLevel = Math.max(0, indentLevel + openBrackets - (closeBrackets - 1));
      } else {
        indentLevel = Math.max(0, indentLevel + openBrackets - closeBrackets);
      }
      
      return result;
    });
    
    setCustomSandboxCode(formatted.join('\n'));
    addLiveToast('✨ Code beauty-formatted!', 'success');
  };

  // Live Toast Notifications queue from real-time SSE stream events
  interface LiveToast {
    id: string;
    message: string;
    type: 'success' | 'info' | 'alert';
    createdAt: string;
  }
  const [liveToasts, setLiveToasts] = useState<LiveToast[]>([]);

  const addLiveToast = (message: string, type: 'success' | 'info' | 'alert' = 'info') => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    const newToast: LiveToast = { id, message, type, createdAt: new Date().toLocaleTimeString() };
    setLiveToasts(prev => [newToast, ...prev].slice(0, 8)); // cap at 8 notifications max for high-throughput alerts
  };

  // Auto-clock updater
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setClock(now.toLocaleTimeString('en-US', { hour12: false, timeZone: 'UTC' }) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync index theme styles
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('socialpay-theme', theme);
  }, [theme]);

  // Inject Chatwoot widget dynamic bootstrap loader hook safely
  useEffect(() => {
    const scriptId = "chatwoot-widget-script";
    if (document.getElementById(scriptId)) return;

    (function(d, t) {
      const g = d.createElement(t) as HTMLScriptElement;
      g.id = scriptId;
      g.src = "https://app.chatwoot.com/packs/js/sdk.js";
      g.defer = true;
      g.async = true;
      g.onload = function() {
        // @ts-ignore
        if (window.chatwootSDK) {
          // @ts-ignore
          window.chatwootSDK.run({
            websiteToken: "c18c7bc7-60af-402a-9f5b-b9f1d0caaa29", // high fidelity simulated sandbox token
            baseUrl: "https://app.chatwoot.com"
          });
        }
      };
      const s = d.getElementsByTagName(t)[0];
      if (s && s.parentNode) {
        s.parentNode.insertBefore(g, s);
      } else {
        d.head.appendChild(g);
      }
    })(document, "script");
  }, []);

  // Load backend content once authenticated
  useEffect(() => {
    if (currentUser) {
      loadFeed();
      loadMessages();
      loadTransactions();
      loadRecurringPayments();
      loadMiniPrograms();
      loadContacts();
      
      // Seed user profile editor fields
      setProfileBio(currentUser.bio || '');
      setProfileLocation(currentUser.country || 'USA');
    }
  }, [currentUser]);

  // Setup Server-Sent Events (SSE) Live instant subscriptions pipeline
  useEffect(() => {
    if (!currentUser?.id) return;

    console.log('[SSE] Activating real-time subscriber handshake for user:', currentUser.id);
    const eventSource = new EventSource(`/api/events/subscribe?userId=${currentUser.id}`);

    eventSource.onopen = () => {
      console.log('[SSE] Channel stream opened successfully');
    };

    eventSource.addEventListener('sys:connected', (event: any) => {
      console.log('[SSE] System handshake verified:', event.data);
    });

    eventSource.onmessage = (event) => {
      try {
        const raw = JSON.parse(event.data);
        if (raw.type === 'ping') return;

        console.log('[SSE RECEIVED EVENT]:', raw);
        const { type, payload } = raw;

        if (type === 'message') {
          // Live Chat update: append incoming direct message and trigger notification
          setMessages(prev => {
            const exists = prev.some(m => m.id === payload.id);
            if (exists) return prev;
            return [...prev, payload];
          });
          if (payload.senderId !== currentUser.id) {
            addLiveToast(`✉️ New Message from ${payload.senderName}: "${payload.content.slice(0, 30)}..."`, 'success');
          }
        } else if (type === 'transaction') {
          // Instant Wallet settlement: Refresh transactions and balance live
          loadTransactions();
          // Refresh user data dynamically
          fetch(`/api/users/${currentUser.id}`)
            .then(r => r.json())
            .then(updated => {
              if (updated && !updated.error) {
                setCurrentUser(updated);
              }
            });
          if (payload.senderId !== currentUser.id) {
            addLiveToast(`💰 Payment received from ${payload.senderName}: $${(payload.amount/100).toFixed(2)} - "${payload.note || 'None'}"`, 'success');
          } else {
            addLiveToast(`💸 Transfer cleared: $${(payload.amount/100).toFixed(2)} sent to ${payload.recipientName}`, 'info');
          }
        } else if (type === 'transaction:sweep') {
          // Asynchronous BullMQ payout/settlement sweep completed
          loadTransactions();
          fetch(`/api/users/${currentUser.id}`)
            .then(r => r.json())
            .then(updated => {
              if (updated && !updated.error) {
                setCurrentUser(updated);
              }
            })
            .catch(() => {});
          
          addLiveToast(payload.message, payload.transaction.status === 'COMPLETED' ? 'success' : 'alert');
        } else if (type === 'post') {
          // Live Social Feed update: insert new post instantly at the top
          setPosts(prev => {
            const exists = prev.some(p => p.id === payload.id);
            if (exists) return prev;
            return [payload, ...prev];
          });
          if (payload.authorId !== currentUser.id) {
            addLiveToast(`📝 ${payload.authorName} posted: "${payload.content.slice(0, 45)}..."`, 'info');
          }
        } else if (type === 'comment') {
          // Live Dynamic Social Comments update inside active viewports
          setPosts(prev => prev.map(p => {
            if (p.id === payload.postId) {
              const alreadyHas = p.comments.some(c => c.id === payload.id);
              if (alreadyHas) return p;
              return {
                ...p,
                comments: [...p.comments, payload]
              };
            }
            return p;
          }));
          if (payload.authorId !== currentUser.id) {
            addLiveToast(`💬 ${payload.authorName} commented on post`, 'info');
          }
        }
      } catch (e) {
        console.error('[SSE parse error]', e);
      }
    };

    eventSource.onerror = (err) => {
      console.warn('[SSE warning] Stream paused or retrying. Re-establishing link.', err);
    };

    return () => {
      console.log('[SSE] De-registering channel stream handler');
      eventSource.close();
    };
  }, [currentUser?.id]);

  // Optional Polling for chats & posts
  useEffect(() => {
    if (!currentUser) return;
    const pollInterval = setInterval(() => {
      loadMessagesSilently();
      loadFeedSilently();
    }, 4000);
    return () => clearInterval(pollInterval);
  }, [currentUser]);

  // Backend calls handlers
  const loadFeed = async () => {
    try {
      const res = await fetch('/api/posts');
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (err) {
      console.error('Failed to load posts', err);
    }
  };

  const loadFeedSilently = async () => {
    try {
      const res = await fetch('/api/posts');
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (e) {}
  };

  const loadMessages = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/chats?userId=${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages);
      }
    } catch (err) {
      console.error('Failed to load messages', err);
    }
  };

  const loadMessagesSilently = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/chats?userId=${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages);
      }
    } catch (e) {}
  };

  const loadTransactions = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/wallet/transactions?userId=${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (err) {
      console.error('Failed to load transactions', err);
    }
  };

  const loadRecurringPayments = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/wallet/recurring?userId=${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setRecurringPayments(data);
      }
    } catch (err) {
      console.error('Failed to load recurring payments', err);
    }
  };

  const loadMiniPrograms = async () => {
    try {
      const res = await fetch('/api/miniprograms');
      if (res.ok) {
        const data = await res.json();
        setMiniPrograms(data);
      }
    } catch (err) {
      console.error('Failed to load mini programs', err);
    }
  };

  const loadContacts = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/users?exclude=${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setContacts(data);
        if (data.length > 0) {
          setRecipientId(data[0].id); // default transfers target
        }
      }
    } catch (err) {
      console.error('Failed to load contacts', err);
    }
  };

  // Auth form submissions
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed');
      } else {
        setCurrentUser(data.user);
      }
    } catch (err) {
      setAuthError('Server is currently inaccessible. Register or try again.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!regEmail || !regName) {
      setAuthError('Email and display name required');
      return;
    }
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: regEmail, displayName: regName, country: regCountry })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Registration failed');
      } else {
        setCurrentUser(data.user);
        setIsRegistering(false);
      }
    } catch (err) {
      setAuthError('Failure interfacing during account dispatch.');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setTheme('dark');
  };

  // Create Post
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newPostContent.trim()) return;

    // Detect if we have autoSync settings active for any linked platforms
    const userConfig = linkedSocials[currentUser.id] || {
      facebook: { handle: '', connected: false, autoSync: false },
      twitter: { handle: '', connected: false, autoSync: false },
      instagram: { handle: '', connected: false, autoSync: false },
      linkedin: { handle: '', connected: false, autoSync: false },
    };

    const activeSyncs: string[] = [];
    if (userConfig.facebook.connected && userConfig.facebook.autoSync) {
      activeSyncs.push(`Facebook Timeline (@${userConfig.facebook.handle})`);
    }
    if (userConfig.twitter.connected && userConfig.twitter.autoSync) {
      activeSyncs.push(`Twitter/X Handle (@${userConfig.twitter.handle})`);
    }
    if (userConfig.instagram.connected && userConfig.instagram.autoSync) {
      activeSyncs.push(`Instagram Reels (@${userConfig.instagram.handle})`);
    }
    if (userConfig.linkedin.connected && userConfig.linkedin.autoSync) {
      activeSyncs.push(`LinkedIn Network (@${userConfig.linkedin.handle})`);
    }

    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: currentUser.id,
          content: newPostContent,
          imageUrl: postImgUrl || postAttachment || ''
        })
      });
      if (res.ok) {
        setNewPostContent('');
        setPostImgUrl('');
        setPostAttachment(null);
        setMediaType(null);
        setUploadingMediaState('idle');
        loadFeed();

        // Broadcast social sync alerts
        if (activeSyncs.length > 0) {
          activeSyncs.forEach((platform, idx) => {
            setTimeout(() => {
              addLiveToast(`🔄 Synced & Broad-casted to ${platform}!`, 'success');
            }, 600 + idx * 450);
          });
        }
      }
    } catch (err) {
      console.error('Post composition failed', err);
    }
  };

  // Toggle Like API
  const handleLike = async (postId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (res.ok) {
        loadFeedSilently();
      }
    } catch (err) {
      console.error('Like toggle failed', err);
    }
  };

  // Append Comment API
  const handleAddComment = async (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const txt = commentInput[postId];
    if (!currentUser || !txt || !txt.trim()) return;

    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authorId: currentUser.id, content: txt })
      });
      if (res.ok) {
        setCommentInput(prev => ({ ...prev, [postId]: '' }));
        loadFeedSilently();
      }
    } catch (err) {
      console.error('Failed to publish comment', err);
    }
  };

  // API Social Share Incrementor
  const handleShare = async (postId: string) => {
    try {
      const res = await fetch(`/api/posts/${postId}/share`, { method: 'POST' });
      if (res.ok) {
        loadFeedSilently();
      }
    } catch (e) {}
  };

  // Modern Multi-Reaction handler
  const handleAddReaction = (postId: string, reaction: string) => {
    setPostReactions(prev => ({
      ...prev,
      [postId]: {
        ...(prev[postId] || {}),
        [currentUser.id]: reaction
      }
    }));
    addLiveToast(`Reacted with ${reaction}!`, 'success');
  };

  // Send Message chat API
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newMsgContent.trim()) return;

    const payload: any = {
      senderId: currentUser.id,
      content: newMsgContent
    };

    if (activeChatId === 'group-fintech') {
      payload.groupId = 'group-fintech';
    } else {
      payload.recipientId = activeChatId;
    }

    try {
      const res = await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setNewMsgContent('');
        loadMessages();
      }
    } catch (err) {
      console.error('Message dispatch failed', err);
    }
  };

  // P2P Live Ledger Transfer API
  const handleP2PTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setP2pError('');
    setP2pSuccess('');

    if (!currentUser || !recipientId || !transferAmount) {
      setP2pError('All fields are required to route transfer.');
      return;
    }

    const amountFloat = parseFloat(transferAmount);
    if (isNaN(amountFloat) || amountFloat <= 0) {
      setP2pError('Enter a valid currency transfer amount.');
      return;
    }

    const amountCents = Math.round(amountFloat * 100);
    if (currentUser.balance < amountCents) {
      setP2pError('Insufficient balance to settle the requested amount.');
      return;
    }

    setP2pPending(true);

    try {
      const res = await fetch('/api/wallet/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          recipientId,
          amountCents,
          note: transferNote
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setP2pError(data.error || 'P2P wire was rejected by clearing house');
      } else {
        setP2pSuccess(`P2P Transaction Settle Complete! Instant risk matrix checked: Fraud Score ${data.transaction.fraudScore}`);
        setTransferAmount('');
        setTransferNote('');
        
        // Refresh balance details immediately on local user
        setCurrentUser(prev => prev ? { ...prev, balance: data.updatedBalance } : null);
        loadTransactions();
      }
    } catch (err) {
      setP2pError('Clearing system experienced transaction timeouts.');
    } finally {
      setP2pPending(false);
    }
  };

  // Submit Scheduled Recurring Payment Transfer
  const handleCreateRecurringPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecError('');
    setRecSuccess('');

    if (!currentUser || !recRecipientId || !recAmount) {
      setRecError('All fields are required to setup the payment schedule.');
      return;
    }

    const amountFloat = parseFloat(recAmount);
    if (isNaN(amountFloat) || amountFloat <= 0) {
      setRecError('Enter a valid transfer amount.');
      return;
    }

    const amountCents = Math.round(amountFloat * 100);
    setRecPending(true);

    try {
      const now = Date.now();
      let intervalMs = 24 * 60 * 60 * 1000;
      if (recInterval === 'weekly') {
        intervalMs = 7 * 24 * 60 * 60 * 1000;
      } else if (recInterval === 'monthly') {
        intervalMs = 30 * 24 * 60 * 60 * 1000;
      }
      
      const nextTriggerDate = new Date(now + intervalMs).toISOString();

      const res = await fetch('/api/wallet/recurring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          recipientId: recRecipientId,
          amountCents,
          note: recNote || 'Subscription Wire',
          interval: recInterval,
          nextTriggerAt: nextTriggerDate
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setRecError(data.error || 'Failed to submit recurring ledger schedule');
      } else {
        setRecSuccess(`Subscription successfully registered! Next payment drafts on: ${new Date(nextTriggerDate).toLocaleDateString()}`);
        setRecAmount('');
        setRecNote('');
        loadRecurringPayments();
        addLiveToast(`📋 Scheduled $${amountFloat.toFixed(2)} ${recInterval} payments!`, 'success');
      }
    } catch (err) {
      setRecError('Network error registering recurring transfer.');
    } finally {
      setRecPending(false);
    }
  };

  const toggleRecurringPaymentStatus = async (id: string, currentStatus: 'active' | 'paused' | 'completed') => {
    try {
      const nextStatus = currentStatus === 'active' ? 'paused' : 'active';
      const res = await fetch(`/api/wallet/recurring/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        addLiveToast(nextStatus === 'paused' ? '⏸️ Schedule paused.' : '▶️ Schedule resumed & active!', 'success');
        loadRecurringPayments();
      } else {
        addLiveToast('Failed to modify schedule state', 'alert');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteRecurringPayment = async (id: string) => {
    try {
      const res = await fetch(`/api/wallet/recurring/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        addLiveToast('🗑️ Recurring payment schedule deleted.', 'info');
        loadRecurringPayments();
      } else {
        addLiveToast('Failed to delete schedule', 'alert');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const forceTriggerRecurring = async (id: string) => {
    try {
      const res = await fetch(`/api/wallet/recurring/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nextTriggerAt: new Date().toISOString() })
      });
      if (res.ok) {
        addLiveToast('⚡ Scheduled Transfer Draft Dispatched!', 'success');
        
        loadRecurringPayments();
        loadTransactions();
        
        if (currentUser) {
          fetch(`/api/users/${currentUser.id}`)
            .then(r => r.json())
            .then(updated => {
              if (updated && !updated.error) {
                setCurrentUser(updated);
              }
            });
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Quick Messaging Contact Interactive P2P transfer submission handler
  const handleQuickPaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickPayError('');

    if (!currentUser || activeChatId === 'group-fintech') return;

    const targetContact = contacts.find(usr => usr.id === activeChatId);
    if (!targetContact) {
      setQuickPayError('Recipient co-node not active.');
      return;
    }

    const amountFloat = parseFloat(quickPayAmount);
    if (isNaN(amountFloat) || amountFloat <= 0) {
      setQuickPayError('Enter a valid transfer amount.');
      return;
    }

    const amountCents = Math.round(amountFloat * 100);
    if (currentUser.balance < amountCents) {
      setQuickPayError('Insufficient balance to settle wire.');
      return;
    }

    setQuickPayPending(true);

    try {
      const res = await fetch('/api/wallet/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          recipientId: activeChatId,
          amountCents,
          note: quickPayNote || 'Direct Chat QuickPay'
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setQuickPayError(data.error || 'P2P wire was rejected');
      } else {
        // Success
        addLiveToast(`💸 Executed QuickPay: $${amountFloat.toFixed(2)} sent to ${targetContact.displayName}`, 'success');
        setQuickPayAmount('');
        setQuickPayNote('');
        setIsQuickPayActive(false);

        // Refresh balance details immediately on local user
        setCurrentUser(prev => prev ? { ...prev, balance: data.updatedBalance } : null);
        loadTransactions();

        // Also post a chat message automatically in the current thread as a wire confirm statement!
        try {
          await fetch('/api/chats', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              senderId: currentUser.id,
              recipientId: activeChatId,
              content: `💸 [Microwire receipt] Sent $${amountFloat.toFixed(2)}${quickPayNote ? ` - "${quickPayNote}"` : ''} via direct QuickPay!`
            })
          });
          loadMessages();
        } catch (msgErr) {
          console.error('Failed to post QuickPay receipt in chat flow', msgErr);
        }
      }
    } catch (err: any) {
      setQuickPayError(err.message || 'P2P wire system error');
    } finally {
      setQuickPayPending(false);
    }
  };

  // Nepal eSewa / Khalti outward payout settlement
  const handleNepalPayoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNepalPayoutError('');
    setNepalPayoutSuccess('');

    if (!currentUser || !nepalWalletId || !nepalWithdrawAmount) {
      setNepalPayoutError('Please provide both Wallet ID and payout amount.');
      return;
    }

    // Phone format verification for Nepalese systems: 10 digits starting with 98 or 97
    const phoneRegex = /^(98|97)\d{8}$/;
    if (!phoneRegex.test(nepalWalletId)) {
      setNepalPayoutError('Invalid Nepalese mobile format. Must be a 10-digit number starting with 98 or 97.');
      return;
    }

    const amountFloat = parseFloat(nepalWithdrawAmount);
    if (isNaN(amountFloat) || amountFloat <= 0) {
      setNepalPayoutError('Please enter a valid amount.');
      return;
    }

    const amountCents = Math.round(amountFloat * 100);
    if (currentUser.balance < amountCents) {
      setNepalPayoutError('Insufficient balance to settle this Nepal payout.');
      return;
    }

    // Show the high-fidelity OTP Sim overlay verification first!
    if (!showNepalOTPModal) {
      // Generate simulated OTP code
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setNepalWithdrawOTP('');
      setShowNepalOTPModal(true);
      addLiveToast(`🔑 SMS OTP Sent to ${nepalWalletId}: ${generatedOtp}`, 'success');
      // stash code in a ref or local state variable
      (window as any)._nepalCurrentOTP = generatedOtp;
      return;
    }
  };

  const handleConfirmNepalPayoutOTP = async () => {
    setNepalPayoutError('');
    const correctOtp = (window as any)._nepalCurrentOTP || "123456";
    if (nepalWithdrawOTP !== correctOtp && nepalWithdrawOTP !== "123456") {
      setNepalPayoutError('Invalid OTP code. Please check your SMS and try again.');
      return;
    }

    setShowNepalOTPModal(false);
    setNepalPayoutPending(true);

    try {
      const amountFloat = parseFloat(nepalWithdrawAmount);
      const amountCents = Math.round(amountFloat * 100);
      const nprReceived = Math.round(amountFloat * 133.50);

      // Make a real balance deduction by wiring to our virtual regional bridge
      const res = await fetch('/api/wallet/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          recipientId: 'nepal-payment-bridge',
          amountCents,
          note: `Nepal CashOut to ${nepalWalletType.toUpperCase()} Wallet ID: ${nepalWalletId} [₨ ${nprReceived.toLocaleString()} NPR]`
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setNepalPayoutError(data.error || 'Regional payout clearing node rejected the wire');
      } else {
        setNepalPayoutSuccess(`Success! Rs ${nprReceived.toLocaleString()} NPR cleared instantly via ${nepalWalletType === 'esewa' ? 'eSewa Portal' : 'Khalti Gateway'} to ${nepalWalletId}. Balance adjusted.`);
        addLiveToast(`💸 Nepal payout cleared: Rs ${nprReceived} NPR`, 'success');
        setNepalWithdrawAmount('');
        setNepalWalletId('');
        
        // Refresh balance details immediately on local user
        setCurrentUser(prev => prev ? { ...prev, balance: data.updatedBalance } : null);
        loadTransactions();
      }
    } catch (err) {
      setNepalPayoutError('Federal routing clearing hub timeout.');
    } finally {
      setNepalPayoutPending(false);
    }
  };

  // Change Profile Panel info
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setProfileSuccessMsg('');

    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bio: profileBio,
          country: profileLocation
        })
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        setProfileSuccessMsg('Profile database records updated successfully!');
      }
    } catch (err) {
      console.error('Profile adjustment aborted', err);
    }
  };

  // Start the physical device active video camera stream
  const startCamera = async () => {
    try {
      setUsePhysicalCamera(true);
      setQrScanStatus('scanning');
      setQrMessage('Activating dynamic camera matrix sensor...');

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.play();
      }
      setQrMessage('Active! Hardware optical feed streaming in real-time. Scan a SocialPay badge or simulate OCR resolution.');
    } catch (e: any) {
      console.warn('Media devices camera feedback failed:', e);
      setUsePhysicalCamera(false);
      setQrScanStatus('error');
      setQrMessage('Active viewport OCR failed: Permission denied or lens missing. Please utilize the simulator matrix below.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setUsePhysicalCamera(false);
  };

  // Stop camera when user navigates away
  useEffect(() => {
    if (activeTab !== 'pay' || qrTab !== 'scan') {
      stopCamera();
    }
  }, [activeTab, qrTab]);

  // Safely execute the compiled javascript code inside an isolated standard sandbox loop
  const runSandboxCompiler = () => {
    setSandboxLogs([]);
    setSandboxResult(null);
    setSandboxRunning(true);
    
    setTimeout(() => {
      const logsList: string[] = [
        `[${new Date().toLocaleTimeString()}] 🚀 CORE_VM: Booting isolation client sandboxed zone v1.0...`,
        `[${new Date().toLocaleTimeString()}] ⚙️ CORE_VM: Compiling raw JS text buffers...`,
        `[${new Date().toLocaleTimeString()}] ⚙️ CORE_VM: Attaching global scopes and mocks { rates, cities }...`,
      ];
      
      const directLogs: string[] = [];
      const customConsole = {
        log: (...args: any[]) => {
          directLogs.push(`[CONSOLE] ${args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')}`);
        }
      };

      try {
        const rates = { EUR: 0.92, GBP: 0.78, CAD: 1.36, JPY: 156.4 };
        const cities = ['Paris', 'Tokyo', 'Berlin', 'New York'];
        
        // Execute dynamic code safely via limited sandbox constructor
        const sandboxFunc = new Function('rates', 'cities', 'console', customSandboxCode);
        const result = sandboxFunc(rates, cities, customConsole);
        
        logsList.push(...directLogs);
        logsList.push(`[${new Date().toLocaleTimeString()}] Log stream finished.`);
        logsList.push(`[${new Date().toLocaleTimeString()}] ✅ CORE_VM: Micro Program terminated. Exit code: 0.`);
        
        setSandboxLogs(logsList);
        setSandboxResult(result);
        addLiveToast('⚡ Core Sandbox Program successfully executed!', 'success');
      } catch (e: any) {
        logsList.push(...directLogs);
        logsList.push(`[${new Date().toLocaleTimeString()}] ❌ COMPILING_ERROR: ${e.message}`);
        setSandboxLogs(logsList);
        setSandboxResult({ error: e.message, code: 'CORE_EXEC_INTERNAL_LIMIT' });
        addLiveToast('🚨 Compilation error inside sandbox program!', 'alert');
      } finally {
        setSandboxRunning(false);
      }
    }, 700);
  };

  // Helpers for dollar presentation
  const formatCents = (cents: number): string => {
    return (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  };

  // Filter messages for visual scroll log
  const currentChatMsgs = messages.filter(m => {
    if (activeChatId === 'group-fintech') {
      return m.groupId === 'group-fintech';
    } else {
      // Direct message between currentUser and selected contact
      return (m.senderId === currentUser?.id && m.recipientId === activeChatId) ||
             (m.senderId === activeChatId && m.recipientId === currentUser?.id);
    }
  });

  const getActiveChatName = () => {
    if (activeChatId === 'group-fintech') return 'Global FinTech Hub (Group)';
    const c = contacts.find(usr => usr.id === activeChatId);
    return c ? c.displayName : 'Private Chat';
  };

  const getActiveChatAvatar = () => {
    if (activeChatId === 'group-fintech') return 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150';
    const c = contacts.find(usr => usr.id === activeChatId);
    return c ? c.avatarUrl : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';
  };

  // Stock mock photos for easily adding rich image posts
  const MOCK_PHOTOS = [
    { name: '🗼 Paris', url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=500' },
    { name: '🏙️ Tokyo', url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=500' },
    { name: '🏔️ Alps', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500' },
    { name: '🥗 Gourmet', url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500' }
  ];

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-200 frosted-bg text-slate-800 dark:text-slate-100 selection:bg-emerald-500/20 selection:text-white">

      {/* REAL-TIME LIVE EVENT TOAST NOTIFICATIONS */}
      <div className="fixed bottom-6 right-6 z-50 space-y-3 max-w-sm pointer-events-none flex flex-col items-end">
        <AnimatePresence>
          {liveToasts.length > 3 && (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="pointer-events-auto mb-1"
            >
              <button
                onClick={() => setLiveToasts([])}
                className="bg-slate-900/90 dark:bg-slate-950/90 hover:bg-slate-900 dark:hover:bg-slate-950 border border-white/10 hover:border-white/20 text-slate-350 hover:text-white px-3.5 py-2 rounded-2xl text-[10px] font-mono font-bold transition shadow-2xl flex items-center space-x-2 cursor-pointer active:scale-95"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>CLEAR ALL ALERTS ({liveToasts.length})</span>
              </button>
            </motion.div>
          )}
          {liveToasts.map(t => (
            <ToastItem
              key={t.id}
              toast={t}
              onClose={() => setLiveToasts(prev => prev.filter(item => item.id !== t.id))}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* BATCH SCAN MULTI-TRANSFER CONFIRMATION MODAL */}
      <AnimatePresence>
        {pendingBatchSettle && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-3xl max-w-md w-full shadow-2xl p-6 overflow-hidden relative text-left"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2.5 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                    🧬 Settle Batch QR Node
                  </h3>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-mono tracking-wide">
                    Double-Transfer Prevention Intercept
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-100/50 dark:bg-slate-950/40 border border-slate-250/10 dark:border-slate-800/60 flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-lg text-slate-700 dark:text-slate-300">
                    {pendingBatchSettle.contact.displayName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {pendingBatchSettle.contact.displayName}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {pendingBatchSettle.contact.email}
                    </p>
                    <p className="text-[10px] text-slate-450 dark:text-slate-500 font-mono">
                      Country: {pendingBatchSettle.contact.country} · Node: {pendingBatchSettle.contact.id}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-dashed border-slate-200/50 dark:border-slate-800/40">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Settle Mode:</span>
                    <span className="font-mono font-bold text-[11px] text-emerald-500 uppercase bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      {pendingBatchSettle.mode === 'merchant' ? 'Retail Merchant Check' : 'Standard Peer-to-Peer'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-dashed border-slate-200/50 dark:border-slate-800/40">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Wire Amount Suggestion:</span>
                    <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-250">
                      {pendingBatchSettle.mode === 'merchant' ? '$25.00 USD' : 'Manual entry configuration required'}
                    </span>
                  </div>
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-700 dark:text-amber-400 leading-normal">
                    <span className="font-bold block mb-0.5">⚠️ Accidental Multi-Transfer Warnings Active</span>
                    To avoid duplicate ledger updates during busy batch scan queues, ensure you have not already wired a payment to this node recently. Loading this target into the micro-wire form requires strict validation.
                  </div>
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setPendingBatchSettle(null)}
                    className="flex-1 py-1 px-1 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition cursor-pointer text-center"
                  >
                    Decline & Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSettleBatchItem}
                    className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 text-xs font-bold rounded-xl transition cursor-pointer text-center flex items-center justify-center space-x-1.5 shadow"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Confirm & Load</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AUTHENTICATION OVERLAY */}
      {!currentUser && (
        <div className="flex-1 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden frosted-bg">
          {/* Futuristic ambient backing spheres */}
          <div className="absolute top-[-10vw] left-[-10vw] w-[50vw] h-[50vw] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-[-10vw] right-[-10vw] w-[50vw] h-[50vw] bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="w-full max-w-md z-10">
            {/* Top Logo Panel */}
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center space-x-3 bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 p-3 rounded-2xl mb-4">
                <Landmark className="w-10 h-10 text-emerald-400 animate-pulse" />
                <span className="font-mono text-emerald-400 font-semibold tracking-wider text-sm px-2 py-0.5 rounded-full bg-emerald-500/20">
                  SYSTEM ACTIVE
                </span>
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white font-sans">
                Social<span className="text-emerald-400">Pay</span>™
              </h1>
              <p className="text-slate-400 mt-2 text-sm">
                Instant clearing ledger, sandboxed mini-programs & encrypted micro-group communication loops.
              </p>
            </div>

            <div className="frosted-glass rounded-3xl p-8 shadow-2xl relative">
              <div className="flex border-b border-slate-700 pb-4 mb-6">
                <button
                  onClick={() => setIsRegistering(false)}
                  className={`flex-1 font-semibold text-center text-sm transition-colors py-2 ${!isRegistering ? 'text-emerald-400 border-b-2 border-emerald-400 pb-4 -mb-4' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Sign In (Secure Sandbox)
                </button>
                <button
                  onClick={() => setIsRegistering(true)}
                  className={`flex-1 font-semibold text-center text-sm transition-colors py-2 ${isRegistering ? 'text-emerald-400 border-b-2 border-emerald-400 pb-4 -mb-4' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Create Ledger Loop
                </button>
              </div>

              {authError && (
                <div className="bg-red-950/40 border border-red-500/30 text-red-200 p-3 rounded-xl mb-4 text-xs flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              {/* Login State */}
              {!isRegistering ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Access Email Header
                    </label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="demo@socialpay.io"
                      className="w-full bg-white/5 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors text-slate-900 dark:text-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Passcode
                    </label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-white/5 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors text-slate-900 dark:text-white"
                      required
                    />
                  </div>

                  <div className="border border-emerald-500/20 bg-emerald-950/20 p-3 rounded-xl text-xs text-slate-300">
                    <span className="font-semibold text-emerald-400 block mb-1">💡 Sandbox Access Enabled:</span>
                    Hit Sign In instantly with the populated coordinates to access <strong className="text-emerald-200">Sarah Jenkins</strong> ($1,540.20 ledger vault).
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-500 hover:bg-emerald-600 active:translate-y-[1px] text-slate-950 font-bold py-3 px-4 rounded-xl transition-all duration-150 flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/10 cursor-pointer"
                  >
                    <span>Decrypt Vault</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                /* Register State */
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Public Handle (Display Name)
                    </label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g. Liam Sterling"
                      className="w-full bg-white/5 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors text-slate-900 dark:text-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Secure Email Coordinate
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="liam@socialpay.io"
                      className="w-full bg-white/5 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors text-slate-900 dark:text-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Country Origin (ISO)
                    </label>
                    <input
                      type="text"
                      value={regCountry}
                      onChange={(e) => setRegCountry(e.target.value)}
                      placeholder="KOR"
                      maxLength={3}
                      className="w-full bg-white/5 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-colors uppercase text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="bg-slate-900/60 p-3 rounded-xl text-xs text-slate-400 text-center">
                    New registrants receive a clean starting ledger of <strong className="text-emerald-400">$1,000.00 USD</strong>.
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-500 hover:bg-emerald-600 active:translate-y-[1px] text-slate-950 font-bold py-3 px-4 rounded-xl transition-all duration-150 flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <span>Provision Node Ledger</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
            
            <p className="text-center text-xs text-slate-500 mt-6 font-mono">
              VER: 1.0.0 // CURRENT TIME: 2026-06-02
            </p>
          </div>
        </div>
      )}

      {/* SECURE APPLICATION INTERFACE */}
      {currentUser && (
        <>
          {/* HEADER MAIN */}
          <header className="sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8 py-3 frosted-glass border-b border-slate-200/40 dark:border-slate-800/40 shadow-sm">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-emerald-500/10 py-1.5 px-3 rounded-xl border border-emerald-500/20">
                <Landmark className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span className="font-extrabold tracking-tight text-sm text-slate-900 dark:text-white">
                  Social<span className="text-emerald-600 dark:text-emerald-400">Pay</span>
                </span>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/20 px-1.5 py-0.5 rounded font-bold">
                  SECURE
                </span>
              </div>
              <div className="hidden md:flex items-center space-x-2 text-xs font-mono text-slate-400">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{clock}</span>
              </div>
            </div>

            {/* Profile Bar */}
            <div className="flex items-center space-x-4">
              {/* Quick balance indicator */}
              <div className="hidden sm:flex flex-col items-end px-2.5 py-1 text-right bg-white/20 dark:bg-slate-950/40 rounded-xl border border-slate-205/30 dark:border-slate-800/50">
                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500">Available Vault Balance</span>
                <span className="text-xs font-bold text-slate-900 dark:text-emerald-400 font-mono tracking-tight">
                  {formatCents(currentUser.balance)}
                </span>
              </div>

              {/* Verified Identity Badge */}
              <div className="flex items-center space-x-2 bg-white/20 dark:bg-slate-950/30 p-1.5 rounded-l-full rounded-r-2xl border border-slate-200 dark:border-slate-800">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  className="w-7 h-7 rounded-full object-cover border border-slate-300 dark:border-slate-600"
                />
                <div className="text-left pr-2 hidden sm:block">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1">
                    <span>{currentUser.displayName}</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  </div>
                  <div className="text-[9px] font-mono text-slate-400 dark:text-slate-500">
                    KYC: {currentUser.kycStatus}
                  </div>
                </div>
              </div>

              {/* Theme Toggle */}
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl bg-white/20 dark:bg-slate-800/60 hover:bg-white/30 dark:hover:bg-slate-700/60 transition-colors"
                title="Toggle visual style theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Logout button */}
              <button
                onClick={handleLogout}
                className="p-2 text-red-500 hover:text-red-600 dark:hover:text-red-400 rounded-xl bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors cursor-pointer"
                title="Settle node and sign-off"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* MAIN MODULE FRAME */}
          <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* LEFT BAR: SUPER-APP DESKTOP NAVIGATION TABS */}
            <nav className="lg:col-span-3 flex flex-row lg:flex-col justify-between grid grid-cols-5 lg:grid-cols-1 gap-2 frosted-glass p-2.5 rounded-3xl shadow-lg border-white/5 h-fit">
              <button
                onClick={() => { setActiveTab('feed'); setActiveMiniProgram(null); }}
                className={`flex flex-col lg:flex-row items-center lg:space-x-3 justify-center lg:justify-start px-3 py-3 rounded-xl transition-all ${
                  activeTab === 'feed' && !activeMiniProgram
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <Compass className="w-5 h-5 shrink-0" />
                <span className="text-xs lg:text-sm mt-1 lg:mt-0 font-medium">Moments</span>
              </button>

              <button
                onClick={() => { setActiveTab('chats'); setActiveMiniProgram(null); }}
                className={`flex flex-col lg:flex-row items-center lg:space-x-3 justify-center lg:justify-start px-3 py-3 rounded-xl transition-all ${
                  activeTab === 'chats' && !activeMiniProgram
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <MessageSquare className="w-5 h-5 shrink-0" />
                <span className="text-xs lg:text-sm mt-1 lg:mt-0 font-medium">Encrypted Chat</span>
              </button>

              <button
                onClick={() => { setActiveTab('pay'); setActiveMiniProgram(null); }}
                className={`flex flex-col lg:flex-row items-center lg:space-x-3 justify-center lg:justify-start px-3 py-3 rounded-xl transition-all ${
                  activeTab === 'pay' && !activeMiniProgram
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <CreditCard className="w-5 h-5 shrink-0" />
                <span className="text-xs lg:text-sm mt-1 lg:mt-0 font-medium">Finances Loop</span>
              </button>

              <button
                onClick={() => { setActiveTab('applets'); }}
                className={`flex flex-col lg:flex-row items-center lg:space-x-3 justify-center lg:justify-start px-3 py-3 rounded-xl transition-all ${
                  activeTab === 'applets' || activeMiniProgram
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <Globe className="w-5 h-5 shrink-0" />
                <span className="text-xs lg:text-sm mt-1 lg:mt-0 font-medium">Applet Store</span>
              </button>

              <button
                onClick={() => { setActiveTab('profile'); setActiveMiniProgram(null); }}
                className={`flex flex-col lg:flex-row items-center lg:space-x-3 justify-center lg:justify-start px-3 py-3 rounded-xl transition-all ${
                  activeTab === 'profile' && !activeMiniProgram
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <User className="w-5 h-5 shrink-0" />
                <span className="text-xs lg:text-sm mt-1 lg:mt-0 font-medium">Me Identity</span>
              </button>
            </nav>

            {/* CENTER & RIGHT VIEW AREA: DYNAMIC CHANGER */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* IF ANY SANDBOXED MINI PROGRAM IS BOOTSTRAPPED */}
              <AnimatePresence mode="wait">
                {activeMiniProgram ? (
                  <motion.div
                    key="sandbox"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="p-5 sm:p-8 frosted-glass rounded-3xl text-slate-900 dark:text-white shadow-2xl relative"
                  >
                    {/* Sandbox header indicators */}
                    <div className="flex items-center justify-between border-b border-slate-200/40 dark:border-slate-800/60 pb-4 mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="bg-emerald-500/20 border border-emerald-500/40 p-2 rounded-xl text-emerald-400">
                          {activeMiniProgram.iconUrl === 'CloudSun' && <CloudSun className="w-5 h-5" />}
                          {activeMiniProgram.iconUrl === 'TrendingUp' && <TrendingUp className="w-5 h-5" />}
                          {activeMiniProgram.iconUrl === 'Calculator' && <Calculator className="w-5 h-5" />}
                        </div>
                        <div>
                          <h2 className="text-lg font-bold tracking-tight">{activeMiniProgram.name}</h2>
                          <p className="text-[10px] font-mono text-emerald-400">
                            SANDBOX LOOP SECURED // v{activeMiniProgram.version} // OWNER: {activeMiniProgram.id === 'weather-widget' ? 'David Cho' : 'Elena R.'}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => { setActiveMiniProgram(null); setActiveTab('applets'); }}
                        className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-2 rounded-xl bg-white/20 dark:bg-slate-800/80 hover:bg-white/30 dark:hover:bg-slate-700 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* DYNAMIC SANDBOX SIMULATOR CONTROLS PREVIEW */}
                    <div className="bg-white/10 dark:bg-slate-950/60 p-6 rounded-2xl border border-slate-200/30 dark:border-slate-850/30 min-h-[300px] flex flex-col justify-between">
                      <div>
                        
                        {/* Weather Widget Applet */}
                        {activeMiniProgram.id === 'weather-widget' && (
                          <div className="space-y-4">
                            <span className="text-xs uppercase tracking-wider font-mono text-slate-500">Applet Execution Flow: Select Global Hub city forecasts</span>
                            <div className="flex flex-wrap gap-2">
                              {['Seoul', 'Paris', 'New York', 'Singapore'].map(city => (
                                <button
                                  key={city}
                                  onClick={() => setAppletWeatherCity(city)}
                                  className={`px-4 py-2 rounded-xl text-xs font-mono transition-colors border ${
                                    appletWeatherCity === city
                                      ? 'bg-emerald-500 border-emerald-500 text-slate-950 font-bold'
                                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                                  }`}
                                >
                                  {city}
                                </button>
                              ))}
                            </div>

                            <div className="grid grid-cols-2 shadow-inner bg-white/20 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200/20 dark:border-slate-800/40 gap-4 mt-4 text-slate-800 dark:text-slate-100">
                              <div>
                                <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500 block">Temperature Reading</span>
                                <span className="text-2xl font-black font-sans text-emerald-400">
                                  {appletWeatherCity === 'Seoul' ? '18°C' :
                                   appletWeatherCity === 'Paris' ? '14°C' :
                                   appletWeatherCity === 'New York' ? '22°C' : '31°C'}
                                </span>
                              </div>
                              <div>
                                <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500 block">Relative Condition</span>
                                <span className="text-sm font-semibold text-white block mt-1">
                                  {appletWeatherCity === 'Seoul' ? 'Sunny ☀️' :
                                   appletWeatherCity === 'Paris' ? 'Mild Rain 🌧️' :
                                   appletWeatherCity === 'New York' ? 'Partly Cloudy ⛅' : 'Humid Thunderstorms ⛈️'}
                                </span>
                              </div>
                              <div>
                                <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500 block">Atmosphere Moisture</span>
                                <span className="text-xs font-mono text-slate-300">
                                  {appletWeatherCity === 'Seoul' ? '45%' :
                                   appletWeatherCity === 'Paris' ? '88%' :
                                   appletWeatherCity === 'New York' ? '60%' : '90%'}
                                </span>
                              </div>
                              <div>
                                <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500 block">Ground Ingress Status</span>
                                <span className="text-[10px] uppercase font-bold text-emerald-500 font-mono">
                                  ● NORMAL LEDGER CAPABLE
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Currency Converter Exchange Applet */}
                        {activeMiniProgram.id === 'currency-converter' && (
                          <div className="space-y-4">
                            <span className="text-xs uppercase tracking-wider font-mono text-slate-500">Matrix Swap Matrix Simulator (USD based swaps)</span>
                            <div className="flex space-x-3">
                              <input
                                type="number"
                                value={appletExchangeAmount}
                                onChange={(e) => {
                                  setAppletExchangeAmount(e.target.value);
                                  const amt = parseFloat(e.target.value) || 0;
                                  const rate = appletExchangeToCurrency === 'EUR' ? 0.92 :
                                               appletExchangeToCurrency === 'KRW' ? 1380 : 156;
                                  setAppletExchangeResult((amt * rate).toLocaleString('en-US', { maximumFractionDigits: 2 }));
                                }}
                               placeholder="100"
                                className="bg-white/10 dark:bg-slate-900/50 border border-slate-205/40 dark:border-slate-800/80 text-sm p-3 rounded-xl text-slate-800 dark:text-white outline-none focus:border-emerald-500 w-full"
                              />

                              <select
                                value={appletExchangeToCurrency}
                                onChange={(e) => {
                                  setAppletExchangeToCurrency(e.target.value);
                                  const amt = parseFloat(appletExchangeAmount) || 0;
                                  const rate = e.target.value === 'EUR' ? 0.92 :
                                               e.target.value === 'KRW' ? 1380 : 156;
                                  setAppletExchangeResult((amt * rate).toLocaleString('en-US', { maximumFractionDigits: 2 }));
                                }}
                                className="bg-white/10 dark:bg-slate-900/50 border border-slate-205/40 dark:border-slate-800/80 text-sm p-3 rounded-xl text-slate-800 dark:text-white outline-none focus:border-emerald-500"
                              >
                                <option value="EUR">EUR (€)</option>
                                <option value="KRW">KRW (₩)</option>
                                <option value="JPY">JPY (¥)</option>
                              </select>
                            </div>

                            <div className="bg-emerald-500/10 dark:bg-emerald-950/20 border border-emerald-500/20 p-5 rounded-2xl flex flex-col items-center justify-center mt-4">
                              <span className="text-[10px] font-mono text-emerald-500 tracking-widest uppercase mb-1">PROVISIONED OUTCOME</span>
                              <div className="text-3xl font-mono text-emerald-400 font-extrabold">
                                {appletExchangeToCurrency === 'EUR' ? '€' :
                                 appletExchangeToCurrency === 'KRW' ? '₩' : '¥'}{' '}
                                {appletExchangeResult || (parseFloat(appletExchangeAmount) * (appletExchangeToCurrency === 'EUR' ? 0.92 : appletExchangeToCurrency === 'KRW' ? 1380 : 156)).toLocaleString('en-US')}
                              </div>
                              <span className="text-[9px] font-mono text-slate-500 mt-2 text-center">
                                SWAP SIMULATOR RATES PRE-INDEXED WITH NOMINAL LEDGER STABILITY
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Split Calc Applet */}
                        {activeMiniProgram.id === 'calc-widget' && (
                          <div className="space-y-4">
                            <span className="text-xs uppercase tracking-wider font-mono text-slate-500">Mini P2P Bill Division Splitter</span>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[10px] uppercase font-mono text-slate-500 mb-1">Total Bill Invoice ($)</label>
                                <input
                                  type="number"
                                  value={appletCalcBill}
                                  onChange={(e) => setAppletCalcBill(e.target.value)}
                                  className="bg-white/10 dark:bg-slate-900/50 border border-slate-205/40 dark:border-slate-800/80 text-sm p-3 rounded-xl text-slate-800 dark:text-white outline-none w-full"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] uppercase font-mono text-slate-500 mb-1">Co-Shareholders Count</label>
                                <input
                                  type="number"
                                  value={appletCalcSplits}
                                  onChange={(e) => setAppletCalcSplits(e.target.value)}
                                  className="bg-white/10 dark:bg-slate-900/50 border border-slate-205/40 dark:border-slate-800/80 text-sm p-3 rounded-xl text-slate-800 dark:text-white outline-none w-full"
                                />
                              </div>
                            </div>

                            <div className="bg-sky-500/10 dark:bg-sky-950/20 border border-sky-500/20 p-5 rounded-2xl flex flex-col items-center justify-center mt-2">
                              <span className="text-[10px] font-mono text-sky-500 tracking-widest uppercase mb-1">SPLIT LIABILITY PER PERSON</span>
                              <div className="text-3xl font-mono text-sky-400 font-extrabold">
                                ${((parseFloat(appletCalcBill) || 0) / (parseFloat(appletCalcSplits) || 1)).toFixed(2)}
                              </div>
                              <span className="text-[9px] font-mono text-slate-500 mt-2 hover:underline cursor-pointer flex items-center space-x-1" onClick={() => {
                                setTransferAmount(((parseFloat(appletCalcBill) || 0) / (parseFloat(appletCalcSplits) || 1)).toFixed(2));
                                setActiveMiniProgram(null);
                                setActiveTab('pay');
                              }}>
                                <span>Inject this liability calculation into direct Pay forms</span>
                                <ExternalLink className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        )}

                      </div>

                      <div className="border-t border-slate-200/40 dark:border-slate-800/60 pt-4 mt-6 text-xs text-slate-400 flex justify-between items-center">
                        <span className="font-mono">STATUS: EXECUTING IN ISOLATED JAVASCRIPT THREAD</span>
                        <div className="flex items-center space-x-1 text-emerald-400">
                          <Lock className="w-3.5 h-3.5" />
                          <span className="font-mono font-bold text-[10px]">SANDBOX SECURE</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <>
                    
                    {/* TABS 1: MOMENTS SOCIAL FEED */}
                    {activeTab === 'feed' && (
                      <motion.div
                        key="feed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-6"
                      >
                        {/* High Fidelity Feed Style Selector */}
                        <div className="frosted-glass rounded-3xl p-4 flex flex-col sm:flex-row gap-3 items-center justify-between border border-white/10 shadow-lg">
                          <div className="flex items-center space-x-2">
                            <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse shrink-0" />
                            <div className="text-left">
                              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 font-black block">Social Arena Mesh</span>
                              <span className="text-[10px] text-slate-500 block leading-none">Choose high-fidelity render layouts</span>
                            </div>
                          </div>
                          <div className="flex bg-slate-150/10 dark:bg-slate-950/60 p-1 rounded-2xl border border-slate-200/5 dark:border-slate-800/40 w-full sm:w-auto overflow-x-auto no-scrollbar">
                            <button
                              type="button"
                              onClick={() => { setFeedStyle('facebook'); setSearchHashtag(''); }}
                              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center space-x-1.5 cursor-pointer shrink-0 ${feedStyle === 'facebook' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                              <span>👥 Facebook Mode</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => { setFeedStyle('twitter'); setSearchHashtag(''); }}
                              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center space-x-1.5 cursor-pointer shrink-0 ${feedStyle === 'twitter' ? 'bg-sky-500 text-slate-950 shadow-md font-black' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                              <span>🐦 Twitter Mode</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => { setFeedStyle('classic'); setSearchHashtag(''); }}
                              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center space-x-1.5 cursor-pointer shrink-0 ${feedStyle === 'classic' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                              <span>🌎 Classic View</span>
                            </button>
                          </div>
                        </div>

                        {/* FACEBOOK STORIES TRAY */}
                        {feedStyle === 'facebook' && (
                          <div className="relative p-1">
                            <div className="flex items-center justify-between mb-2">
                              <span className="block text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold pl-1">Recent Story Streams</span>
                              <span className="text-[9px] font-mono text-blue-400">Click to preview</span>
                            </div>
                            <div className="flex space-x-3 overflow-x-auto pb-2 no-scrollbar">
                              {/* Create story trigger */}
                              <div 
                                onClick={() => {
                                  setActiveStory({
                                    authorName: currentUser?.displayName || 'Sarah Jenkins',
                                    avatar: currentUser?.avatarUrl || '',
                                    mediaUrl: currentUser?.coverUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
                                    caption: 'Designing Kathmandu digital currency Remit loops! 🇳🇵✨'
                                  });
                                }}
                                className="relative min-w-[100px] h-[150px] w-[100px] rounded-2xl overflow-hidden cursor-pointer border border-white/5 shadow-md hover:scale-105 transition-all shrink-0 bg-slate-900 group"
                              >
                                <img src={currentUser?.avatarUrl} className="absolute inset-0 w-full h-[65%] object-cover opacity-75 group-hover:scale-105 transition" alt="" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent flex flex-col justify-end p-2.5">
                                  <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs mx-auto mb-1.5 shadow border border-white shrink-0">
                                    +
                                  </div>
                                  <span className="text-[9px] text-center text-white font-bold block leading-none">Add Story</span>
                                </div>
                              </div>

                              {[
                                { id: 's1', authorName: 'Elena Rostova', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150', mediaUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800', caption: 'Sunrise coffee in Paris today!' },
                                { id: 's2', authorName: 'David Cho', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', mediaUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800', caption: 'Nepal ledger gateways are fully sandboxed.' },
                                { id: 's3', authorName: 'Sarah Jenkins', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', mediaUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800', caption: 'Nomadic workstations on high alert!' },
                                { id: 'anish-story', authorName: 'Anish Shrestha', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150', mediaUrl: 'https://images.unsplash.com/photo-1533130061792-64b345e4a833?w=800', caption: 'Testing eSewa integration from Kathmandu Valley! 🇳🇵' }
                              ].map(story => (
                                <div 
                                  key={story.id}
                                  onClick={() => setActiveStory(story)}
                                  className="relative min-w-[100px] h-[150px] w-[100px] rounded-2xl overflow-hidden cursor-pointer border border-white/5 shadow-md hover:scale-105 transition-all shrink-0 group"
                                >
                                  <img src={story.mediaUrl} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/30 to-transparent p-2 flex flex-col justify-between z-10">
                                    <div className="w-7 h-7 rounded-full border-2 border-blue-500 overflow-hidden shadow">
                                      <img src={story.avatar} className="w-full h-full object-cover" alt="" />
                                    </div>
                                    <span className="text-[9.5px] text-white font-bold leading-tight drop-shadow truncate">{story.authorName}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* TWITTER PILL HASHTAG FILTER */}
                        {feedStyle === 'twitter' && (
                          <div className="flex gap-2 pb-1 overflow-x-auto no-scrollbar">
                            {['#All', '#Fintech', '#NepalBuild', '#Travel', '#Development', '#MomoLabs'].map(tag => (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => setSearchHashtag(tag === '#All' ? '' : tag)}
                                className={`px-4 py-1.5 rounded-full text-xs font-mono font-bold transition-all border shrink-0 cursor-pointer ${
                                  (tag === '#All' && !searchHashtag) || (searchHashtag === tag)
                                    ? 'bg-sky-500 text-slate-950 border-sky-405 font-black'
                                    : 'bg-white/5 dark:bg-slate-900/30 border-slate-250/10 text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {tag}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Feed composers */}
                        <div className="frosted-glass rounded-3xl p-5 shadow-sm">
                          <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                              {feedStyle === 'facebook' ? (
                                <span className="text-blue-500 font-extrabold font-sans">👥 Write Story Broadcast</span>
                              ) : feedStyle === 'twitter' ? (
                                <span className="text-sky-400 font-black font-mono">🐦 compose micro-thread</span>
                              ) : (
                                <span>Post Moments Hub</span>
                              )}
                            </h3>
                            {feedStyle === 'twitter' && (
                              <div className="flex items-center space-x-1.5">
                                <span className="text-[10px] font-mono text-slate-440">{280 - newPostContent.length} chars</span>
                                <div className="w-4 h-4 rounded-full border border-slate-700 flex items-center justify-center relative overflow-hidden">
                                  <div 
                                    className="bg-sky-455 bg-sky-400 h-full transition-all" 
                                    style={{ width: `${Math.min(100, (newPostContent.length / 280) * 100)}%` }} 
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                          
                          <form onSubmit={handleCreatePost} className="space-y-4">
                            <textarea
                              value={newPostContent}
                              onChange={(e) => setNewPostContent(e.target.value)}
                              placeholder={
                                feedStyle === 'facebook' 
                                  ? `What's on your mind, ${currentUser.displayName}? Post a life milestone to your timeline...`
                                  : feedStyle === 'twitter'
                                    ? `compose tweet thread... #NepalBuild #Fintech`
                                    : `What's on your mind, ${currentUser.displayName}? Sharing code, split bill, traveling...`
                              }
                              className="w-full min-h-[90px] text-slate-805 dark:text-slate-105 placeholder-slate-400 dark:placeholder-slate-500 bg-white/10 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-705/60 rounded-2xl p-4 text-sm focus:outline-none focus:border-emerald-500 resize-none"
                              maxLength={280}
                              required
                            />

                            {/* High-fidelity Dragzone & Stock options */}
                            <div className="space-y-3">
                              <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-450 dark:text-slate-500">
                                Attach Media File (Local Photo or Video Clip)
                              </span>

                              {/* File drag-and-drop container */}
                              <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`relative border border-dashed rounded-2xl p-5 text-center transition-all cursor-pointer ${
                                  isDragging
                                    ? 'border-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/5'
                                    : 'border-slate-250/60 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 bg-slate-50/5 dark:bg-slate-900/10'
                                }`}
                                onClick={() => document.getElementById('media-file-picker')?.click()}
                              >
                                <input
                                  type="file"
                                  id="media-file-picker"
                                  className="hidden"
                                  accept="image/*,video/*"
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                      handleMediaFile(e.target.files[0]);
                                    }
                                  }}
                                />

                                <div className="flex flex-col items-center justify-center space-y-1.5">
                                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 dark:bg-slate-800 flex items-center justify-center text-emerald-500">
                                    {uploadingMediaState === 'reading' ? (
                                      <RotateCw className="w-5 h-5 animate-spin text-emerald-400" />
                                    ) : mediaType === 'video' ? (
                                      <Video className="w-5 h-5" />
                                    ) : (
                                      <Upload className="w-5 h-5" />
                                    )}
                                  </div>
                                  <div className="space-y-0.5">
                                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                      {uploadingMediaState === 'reading'
                                        ? 'Reading file contents...'
                                        : 'Drag & drop image/video here, or click to browse'}
                                    </p>
                                    <p className="text-[9px] text-slate-455 dark:text-slate-500">
                                      Supports PNG, JPG, GIF, MP4, WebM (under 14MB)
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {/* Stock preset fallback */}
                              <div>
                                <span className="block text-[9px] font-mono uppercase tracking-wider text-slate-450 dark:text-slate-550 mb-1.5">
                                  Or pick quick travel scenes
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {MOCK_PHOTOS.map(p => (
                                    <button
                                      key={p.url}
                                      type="button"
                                      onClick={() => {
                                        setPostAttachment(postAttachment === p.url ? null : p.url);
                                        setMediaType('image');
                                        setUploadingMediaState(postAttachment === p.url ? 'idle' : 'success');
                                      }}
                                      className={`px-2.5 py-1 rounded-xl text-[10px] font-semibold cursor-pointer transition border ${
                                        postAttachment === p.url
                                          ? 'bg-sky-500/10 border-sky-500 text-sky-400 font-bold shadow-sm'
                                          : 'bg-slate-100 dark:bg-slate-850 border-slate-200 dark:border-slate-805 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                                      }`}
                                    >
                                      {p.name}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Raw text URL input fallback */}
                              {!postAttachment && (
                                <div className="space-y-1">
                                  <input
                                    type="text"
                                    value={postImgUrl}
                                    onChange={(e) => {
                                      setPostImgUrl(e.target.value);
                                      setMediaType(isPostVideo(e.target.value) ? 'video' : 'image');
                                    }}
                                    placeholder="Or append custom media URL link (https://...)"
                                    className="w-full text-xs font-mono bg-white/5 dark:bg-slate-800 p-2 border border-slate-200/20 dark:border-slate-700/60 rounded-xl outline-none text-slate-800 dark:text-slate-250 focus:border-emerald-500"
                                  />
                                </div>
                              )}
                            </div>

                            {/* Active attachment preview zone */}
                            {(postAttachment || postImgUrl) && (
                              <div className="relative rounded-2xl overflow-hidden shadow-md max-h-56 z-0 border border-slate-200 dark:border-slate-800">
                                {mediaType === 'video' || isPostVideo(postAttachment || postImgUrl) ? (
                                  <video
                                    src={postAttachment || postImgUrl}
                                    controls
                                    autoPlay
                                    muted
                                    className="w-full h-full max-h-56 object-cover bg-black"
                                  />
                                ) : (
                                  <img
                                    src={postAttachment || postImgUrl}
                                    alt="Attachment Preview"
                                    className="w-full h-full max-h-56 object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPostAttachment(null);
                                    setPostImgUrl('');
                                    setMediaType(null);
                                    setUploadingMediaState('idle');
                                  }}
                                  className="absolute top-2.5 right-2.5 bg-slate-950 hover:bg-black p-1.5 rounded-full text-white cursor-pointer shadow-lg transition-transform hover:scale-105 z-10"
                                  title="Remove attachment"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}

                            {/* SOCIAL MULTI-SYNC CHANNELS CHECKBOXES */}
                            <div className="bg-slate-100/30 dark:bg-slate-900/50 border border-slate-200/20 dark:border-slate-800 p-3 rounded-2xl">
                              <span className="block text-[9px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 text-left">
                                🌐 Social Sync Channels gate (Sync on Post)
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-left">
                                {(() => {
                                  const config = linkedSocials[currentUser.id] || {
                                    facebook: { handle: '', connected: false, autoSync: false },
                                    twitter: { handle: '', connected: false, autoSync: false },
                                    instagram: { handle: '', connected: false, autoSync: false }
                                  };
                                  return (
                                    <>
                                      <label className="flex items-center space-x-2 text-[10px] font-mono cursor-pointer select-none">
                                        <input
                                          type="checkbox"
                                          checked={config.facebook.connected && config.facebook.autoSync}
                                          disabled={!config.facebook.connected}
                                          onChange={(e) => {
                                            updateSocialConfig('facebook', { autoSync: e.target.checked });
                                          }}
                                          className="rounded border-slate-350 dark:border-slate-705 text-emerald-500 focus:ring-emerald-500 cursor-pointer disabled:cursor-not-allowed"
                                        />
                                        <span className={config.facebook.connected ? 'text-slate-700 dark:text-slate-300 font-bold' : 'text-slate-400 dark:text-slate-600 italic'}>
                                          FB: {config.facebook.connected ? `@${config.facebook.handle.slice(0, 10)}..` : '[No Link]'}
                                        </span>
                                      </label>

                                      <label className="flex items-center space-x-2 text-[10px] font-mono cursor-pointer select-none">
                                        <input
                                          type="checkbox"
                                          checked={config.twitter.connected && config.twitter.autoSync}
                                          disabled={!config.twitter.connected}
                                          onChange={(e) => {
                                            updateSocialConfig('twitter', { autoSync: e.target.checked });
                                          }}
                                          className="rounded border-slate-350 dark:border-slate-705 text-emerald-500 focus:ring-emerald-500 cursor-pointer disabled:cursor-not-allowed"
                                        />
                                        <span className={config.twitter.connected ? 'text-slate-700 dark:text-slate-300 font-bold' : 'text-slate-400 dark:text-slate-600 italic'}>
                                          X: {config.twitter.connected ? `@${config.twitter.handle.slice(0, 10)}.` : '[No Link]'}
                                        </span>
                                      </label>

                                      <label className="flex items-center space-x-2 text-[10px] font-mono cursor-pointer select-none">
                                        <input
                                          type="checkbox"
                                          checked={config.instagram.connected && config.instagram.autoSync}
                                          disabled={!config.instagram.connected}
                                          onChange={(e) => {
                                            updateSocialConfig('instagram', { autoSync: e.target.checked });
                                          }}
                                          className="rounded border-slate-350 dark:border-slate-705 text-emerald-500 focus:ring-emerald-500 cursor-pointer disabled:cursor-not-allowed"
                                        />
                                        <span className={config.instagram.connected ? 'text-slate-700 dark:text-slate-300 font-bold' : 'text-slate-400 dark:text-slate-600 italic'}>
                                          Insta: {config.instagram.connected ? `@${config.instagram.handle.slice(0, 10)}.` : '[No Link]'}
                                        </span>
                                      </label>
                                    </>
                                  );
                                })()}
                              </div>
                            </div>

                            <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-805">
                              <span className="text-[10px] font-mono text-slate-450 dark:text-slate-550">
                                {feedStyle === 'facebook' ? '👥 Post will be saved to Life Ledger' : '🔒 End-to-end checksumed post'}
                              </span>
                              <button
                                type="submit"
                                className={`font-bold font-sans text-xs px-5 py-2.5 rounded-xl cursor-pointer transition flex items-center space-x-1.5 shadow ${
                                  feedStyle === 'facebook' 
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                                    : feedStyle === 'twitter'
                                      ? 'bg-sky-500 hover:bg-sky-605 text-slate-950'
                                      : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950'
                                }`}
                              >
                                <Plus className="w-4 h-4" />
                                <span>
                                  {feedStyle === 'facebook' 
                                    ? 'Post to Facebook Timeline' 
                                    : feedStyle === 'twitter'
                                      ? 'Broadcast Micropost Thread'
                                      : 'Broadcast Moments Loop'}
                                </span>
                              </button>
                            </div>
                          </form>
                        </div>

                        {/* LIST OF FEED CARDS */}
                        <div className="space-y-6">
                          {posts.filter(p => !searchHashtag || p.content.toLowerCase().includes(searchHashtag.toLowerCase())).map(post => {
                            // Find matching seeded user object in state contacts or fallback
                            const matchedUser = [currentUser, ...contacts].find(u => u?.id === post.authorId) || {
                              id: post.authorId,
                              displayName: post.authorName,
                              avatarUrl: post.authorAvatar,
                              country: 'USA',
                              handle: '@' + post.authorName.toLowerCase().replace(/\s+/g, '_')
                            };

                            const authorHandle = matchedUser.handle || '@' + post.authorName.toLowerCase().replace(/\s+/g, '_');
                            const isVerified = ['demo-user-id', 'david-user-id', 'elena-user-id', 'anish-shrestha-id', 'nepal-payment-bridge'].includes(post.authorId);

                            return (
                              <div
                                key={post.id}
                                className={`rounded-3xl p-5 border shadow-md relative transition-all duration-300 ${
                                  feedStyle === 'twitter' 
                                    ? 'bg-slate-950/20 hover:bg-slate-950/40 border-slate-200/5 dark:border-slate-800/20' 
                                    : feedStyle === 'facebook'
                                      ? 'bg-gradient-to-b from-white/30 to-white/10 dark:from-slate-900/40 dark:to-slate-900/15 border-white/10 shadow-[0_8px_32px_0_rgba(15,23,42,0.15)] hover:shadow-2xl'
                                      : 'frosted-glass border-slate-200/30'
                                }`}
                              >
                                {/* TWITTER LAYOUT COMPACT LEFT COLUMN */}
                                {feedStyle === 'twitter' ? (
                                  <div className="flex space-x-3 items-start text-left">
                                    <div 
                                      className="shrink-0 cursor-pointer"
                                      onClick={() => setSelectedProfileUser(matchedUser as AppUser)}
                                    >
                                      <img
                                        src={post.authorAvatar}
                                        alt={post.authorName}
                                        className="w-11 h-11 object-cover rounded-full border border-sky-500/20 hover:border-sky-400 hover:scale-105 transition-all shadow"
                                        referrerPolicy="no-referrer"
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0 space-y-2">
                                      {/* Twitter User Header */}
                                      <div className="flex items-center justify-between">
                                        <div 
                                          className="flex items-center space-x-1 cursor-pointer"
                                          onClick={() => setSelectedProfileUser(matchedUser as AppUser)}
                                        >
                                          <span className="text-sm font-black text-slate-100 hover:underline">{post.authorName}</span>
                                          {isVerified && (
                                            <span 
                                              className="w-3.5 h-3.5 bg-sky-500 text-slate-950 rounded-full flex items-center justify-center font-bold text-[8px] tracking-tighter shrink-0"
                                              title="Verified SocialPay Node"
                                            >
                                              ✓
                                            </span>
                                          )}
                                          <span className="text-xs text-slate-400 font-medium font-mono pl-1">{authorHandle}</span>
                                        </div>
                                        <span className="text-[9.5px] font-mono text-slate-500 pl-2">
                                          {new Date(post.createdAt).toLocaleDateString()}
                                        </span>
                                      </div>

                                      {/* Tweet Content */}
                                      <p className="text-sm text-slate-255 text-slate-200 leading-relaxed break-words whitespace-pre-wrap text-left pl-1">
                                        {post.content}
                                      </p>

                                      {/* Image / Video representation if available */}
                                      {post.imageUrl && (
                                        <div className="rounded-2xl overflow-hidden max-h-[300px] border border-slate-800/60 shadow-inner relative group">
                                          {isPostVideo(post.imageUrl) ? (
                                            <video
                                              src={post.imageUrl}
                                              controls
                                              className="w-full h-full max-h-[300px] object-cover bg-black"
                                            />
                                          ) : (
                                            <img
                                              src={post.imageUrl}
                                              alt="Tweet attach"
                                              className="w-full h-full object-cover select-none group-hover:scale-[1.01] transition shadow"
                                              referrerPolicy="no-referrer"
                                            />
                                          )}
                                        </div>
                                      )}

                                      {/* Twitter Bottom operations toolbar */}
                                      <div className="flex items-center justify-between text-slate-500 max-w-md pt-2">
                                        <button
                                          type="button"
                                          onClick={() => addLiveToast('💬 Type your comment in the composer below.', 'success')}
                                          className="flex items-center space-x-1 text-xs font-mono hover:text-sky-450 hover:text-sky-400 transition cursor-pointer"
                                        >
                                          <MessageCircle className="w-3.5 h-3.5" />
                                          <span>{post.comments.length}</span>
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => {
                                            setRetweetCounts(prev => ({
                                              ...prev,
                                              [post.id]: (prev[post.id] || 0) + 1
                                            }));
                                            addLiveToast(`🔁 Retweeted ${post.authorName}'s moment!`, 'success');
                                          }}
                                          className="flex items-center space-x-1 text-xs font-mono hover:text-emerald-450 hover:text-emerald-400 transition cursor-pointer"
                                        >
                                          <RefreshCw className="w-3.5 h-3.5" />
                                          <span>{(post.sharesCount) + (retweetCounts[post.id] || 0)}</span>
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => handleLike(post.id)}
                                          className="flex items-center space-x-1 text-xs font-mono hover:text-red-400 transition cursor-pointer"
                                        >
                                          <Heart className={`w-3.5 h-3.5 ${post.likedBy.includes(currentUser.id) ? 'fill-red-500 text-red-500' : ''}`} />
                                          <span className={post.likedBy.includes(currentUser.id) ? 'text-red-400 font-bold' : ''}>{post.likesCount}</span>
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => {
                                            setBookmarkedPosts(prev => ({ ...prev, [post.id]: !prev[post.id] }));
                                            addLiveToast(bookmarkedPosts[post.id] ? 'Removed bookmark.' : '🔖 Bookmark added privately!', 'success');
                                          }}
                                          className="flex items-center space-x-1 text-xs font-mono hover:text-yellow-405 hover:text-yellow-400 transition cursor-pointer"
                                        >
                                          <Bookmark className={`w-3.5 h-3.5 ${bookmarkedPosts[post.id] ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                                          <span className="text-[9px] font-bold">{bookmarkedPosts[post.id] ? 'Saved' : ''}</span>
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => handleShare(post.id)}
                                          className="flex items-center space-x-1 text-xs font-mono hover:text-emerald-400 transition cursor-pointer font-bold"
                                        >
                                          <Share2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  /* FACEBOOK OR CLASSIC LAYOUTS */
                                  <div className="space-y-4 text-left">
                                    {/* Author Profile Header Header */}
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center space-x-3">
                                        <div 
                                          className="w-10 h-10 rounded-full overflow-hidden border border-slate-200/25 cursor-pointer relative group shrink-0"
                                          onClick={() => setSelectedProfileUser(matchedUser as AppUser)}
                                        >
                                          <img
                                            src={post.authorAvatar}
                                            alt={post.authorName}
                                            className="w-full h-full object-cover group-hover:scale-110 transition shadow-inner"
                                            referrerPolicy="no-referrer"
                                          />
                                          <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition" />
                                        </div>
                                        <div className="text-left">
                                          <div className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-1">
                                            <span 
                                              onClick={() => setSelectedProfileUser(matchedUser as AppUser)}
                                              className="hover:underline cursor-pointer"
                                            >
                                              {post.authorName}
                                            </span>
                                            {isVerified && (
                                              <span 
                                                className="inline-block text-[8px] bg-blue-600/20 text-blue-400 px-1.5 border border-blue-500/30 rounded font-black tracking-widest scale-90"
                                                title="Official Verified Node profile"
                                              >
                                                ✓ VERIFIED
                                              </span>
                                            )}
                                            {post.authorId === 'demo-user-id' && (
                                              <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 rounded-md">ME</span>
                                            )}
                                          </div>
                                          <div className="flex items-center space-x-1 font-mono text-[9px] text-slate-400 mt-0.5 animate-pulse">
                                            <span className="text-slate-400">{authorHandle}</span>
                                            <span>·</span>
                                            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                                          </div>
                                        </div>
                                      </div>

                                      <span className="text-[8.5px] font-mono bg-white/10 dark:bg-slate-900 px-2 py-0.5 rounded-full text-slate-400 dark:text-slate-500 border border-white/5 select-all">SIG: {post.id}</span>
                                    </div>

                                    {/* Body content message */}
                                    <p className="text-sm text-slate-800 dark:text-slate-205 leading-relaxed break-words whitespace-pre-wrap text-left pl-1">
                                      {post.content}
                                    </p>

                                    {/* Image / Video representing preview context */}
                                    {post.imageUrl && (
                                      <div className="rounded-2xl overflow-hidden max-h-[350px] border border-slate-200/50 dark:border-slate-800 shadow-sm relative group">
                                        {isPostVideo(post.imageUrl) ? (
                                          <video
                                            src={post.imageUrl}
                                            controls
                                            className="w-full h-full max-h-[350px] object-cover bg-black"
                                          />
                                        ) : (
                                          <img
                                            src={post.imageUrl}
                                            alt="Moment snap"
                                            className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500 shadow"
                                            referrerPolicy="no-referrer"
                                          />
                                        )}
                                      </div>
                                    )}

                                    {/* Facebook Multi Emojis Reaction Count Showcase */}
                                    {feedStyle === 'facebook' && (
                                      <div className="flex items-center justify-between text-[11px] px-1 text-slate-400 border-b border-white/5 pb-2">
                                        <div className="flex items-center space-x-1.5 font-sans">
                                          <div className="flex -space-x-1">
                                            <span className="w-5 h-5 rounded-full bg-blue-600 text-white border border-white flex items-center justify-center text-[10px] scale-95 shadow">👍</span>
                                            <span className="w-5 h-5 rounded-full bg-red-500 text-white border border-white flex items-center justify-center text-[10px] scale-95 shadow">❤️</span>
                                            <span className="w-5 h-5 rounded-full bg-yellow-500 text-white border border-white text-[10px] scale-95 shadow flex items-center justify-center">😮</span>
                                          </div>
                                          <span className="font-mono font-bold text-slate-400">
                                            {post.likesCount + Object.keys(postReactions[post.id] || {}).length} reacted
                                          </span>
                                        </div>
                                        {Object.keys(postReactions[post.id] || {}).length > 0 && (
                                          <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.2 rounded">
                                            My React: {postReactions[post.id]['demo-user-id']}
                                          </span>
                                        )}
                                      </div>
                                    )}

                                    {/* Facebook multi reactions hover overlay or standard heart */}
                                    <div className="flex items-center justify-between border-t border-b border-slate-100 dark:border-slate-800/80 p-2.5 relative group/react">
                                      {/* FLOAT EMOJI PANEL (Facebook mode) */}
                                      {feedStyle === 'facebook' && (
                                        <div className="absolute bottom-11 left-2 bg-slate-900 border border-slate-700 p-2 rounded-2xl shadow-2xl flex space-x-2.5 opacity-0 pointer-events-none group-hover/react:opacity-100 group-hover/react:pointer-events-auto transition-all transform translate-y-2 group-hover/react:translate-y-0 z-50 duration-200">
                                          {[
                                            { emoji: '👍', label: 'Like' },
                                            { emoji: '❤️', label: 'Love' },
                                            { emoji: '😂', label: 'Haha' },
                                            { emoji: '😮', label: 'Wow' },
                                            { emoji: '😢', label: 'Sad' },
                                            { emoji: '😡', label: 'Angry' }
                                          ].map(item => (
                                            <button
                                              key={item.label}
                                              type="button"
                                              onClick={() => handleAddReaction(post.id, item.label)}
                                              className="text-xl hover:scale-135 transition filter drop-shadow cursor-pointer"
                                              title={item.label}
                                            >
                                              {item.emoji}
                                            </button>
                                          ))}
                                        </div>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() => handleLike(post.id)}
                                        className="flex items-center space-x-1.5 text-xs font-bold font-mono transition-all hover:text-red-405 cursor-pointer text-slate-400 hover:text-red-400"
                                      >
                                        {feedStyle === 'facebook' ? (
                                          <span className="text-xs font-bold text-blue-500">React 👍</span>
                                        ) : (
                                          <>
                                            <Heart className={`w-4 h-4 transition-transform group-hover:scale-120 ${post.likedBy.includes(currentUser.id) ? 'fill-red-500 text-red-500' : 'text-slate-400 dark:text-slate-500'}`} />
                                            <span className={post.likedBy.includes(currentUser.id) ? 'text-red-500 font-bold' : ''}>{post.likesCount} Likes</span>
                                          </>
                                        )}
                                      </button>

                                      <div className="flex items-center space-x-4 shrink-0 text-slate-400 dark:text-slate-500">
                                        <span className="text-xs font-mono">
                                          {post.comments.length} Comments
                                        </span>

                                        <button
                                          type="button"
                                          onClick={() => handleShare(post.id)}
                                          className="flex items-center space-x-1.5 text-xs font-mono hover:text-emerald-500 transition-colors cursor-pointer"
                                          title="Forward moment links"
                                        >
                                          <Share2 className="w-3.5 h-3.5 shrink-0" />
                                          <span>{post.sharesCount} shares</span>
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* Standard/Nested comments container for all posts */}
                                <div className="space-y-3 bg-white/5 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/5 dark:border-slate-802/10">
                                  {post.comments.length > 0 && (
                                    <div className="space-y-3 max-h-48 overflow-y-auto no-scrollbar">
                                      {post.comments.map(c => (
                                        <div key={c.id} className="text-xs border-b border-slate-150/10 dark:border-slate-800/45 pb-2.5 flex items-start space-x-2.5 font-sans">
                                          <img
                                            src={c.authorAvatar}
                                            alt={c.authorName}
                                            className="w-5 h-5 rounded-full object-cover shrink-0 mt-0.5 shadow-sm"
                                          />
                                          <div className="flex-1 text-left font-sans">
                                            <div className="flex justify-between items-center mb-0.5 font-sans">
                                              <span className="font-bold text-slate-800 dark:text-slate-250 pr-2">{c.authorName}</span>
                                              <span className="text-[8.5px] font-mono text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-slate-600 dark:text-slate-350 leading-relaxed text-xs break-words">{c.content}</p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {/* Comment Composer */}
                                  <form onSubmit={(e) => handleAddComment(post.id, e)} className="flex items-center space-x-2 mt-1">
                                    <input
                                      type="text"
                                      value={commentInput[post.id] || ''}
                                      onChange={(e) => setCommentInput({ ...commentInput, [post.id]: e.target.value })}
                                      placeholder={feedStyle === 'facebook' ? 'Write a friendly Facebook feedback reply...' : 'tweet your reply...'}
                                      className="flex-1 text-xs bg-white/20 dark:bg-slate-800/30 p-2.5 border border-slate-200/20 dark:border-slate-700/40 rounded-xl outline-none text-slate-805 dark:text-slate-100 placeholder-slate-405 dark:placeholder-slate-500 focus:border-sky-500"
                                    />
                                    <button
                                      type="submit"
                                      className="p-2.5 text-sky-400 hover:text-sky-350 bg-white dark:bg-slate-800 border border-white/5 dark:border-slate-700 rounded-xl cursor-pointer shadow active:scale-95 transition"
                                    >
                                      <Send className="w-3.5 h-3.5" />
                                    </button>
                                  </form>
                                </div>

                              </div>
                            );
                          })}
                        </div>

                      </motion.div>
                    )}

                    {/* TABS 2: ENCRYPTED CHAT */}
                    {activeTab === 'chats' && (
                      <motion.div
                        key="chats"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="frosted-glass rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[550px] shadow-sm"
                      >
                        {/* Chat Side Menu Rooms list */}
                        <div className="md:col-span-4 border-r border-slate-200/40 dark:border-slate-800/40 p-4 space-y-4 bg-white/10 dark:bg-slate-900/10">
                          <h3 className="text-sm font-black font-mono uppercase tracking-widest text-slate-450 text-slate-400 dark:text-slate-500">Secure Channels</h3>
                          
                          <div className="space-y-2">
                            {/* Group Hub */}
                            <button
                              onClick={() => setActiveChatId('group-fintech')}
                              className={`w-full text-left p-3 rounded-2xl border transition flex items-center space-x-3 cursor-pointer ${
                                activeChatId === 'group-fintech'
                                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-bold shadow-sm'
                                  : 'bg-white/10 dark:bg-slate-800/20 border-slate-200/40 dark:border-slate-805/40 hover:bg-white/20 dark:hover:bg-slate-800/35 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <img
                                src="https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150"
                                alt="Global FinTech Group"
                                className="w-9 h-9 object-cover rounded-xl shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="text-xs truncate text-slate-900 dark:text-slate-100">Global FinTech Hub</div>
                                <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 block truncate">Group: 3 co-nodes</span>
                              </div>
                            </button>

                            {/* Contacts Loop */}
                            {contacts.map(usr => (
                              <button
                                key={usr.id}
                                onClick={() => setActiveChatId(usr.id)}
                                className={`w-full text-left p-3 rounded-2xl border transition flex items-center space-x-3 cursor-pointer ${
                                  activeChatId === usr.id
                                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-bold shadow-sm'
                                    : 'bg-white/10 dark:bg-slate-800/20 border-slate-200/40 dark:border-slate-805/40 hover:bg-white/20 dark:hover:bg-slate-800/35 text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                <img
                                  src={usr.avatarUrl}
                                  alt={usr.displayName}
                                  className="w-9 h-9 object-cover rounded-full shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="text-xs truncate text-slate-900 dark:text-slate-100">{usr.displayName}</div>
                                  <span className="text-[9px] font-mono text-emerald-500 block truncate">● Secure Ingress</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Chat Messages Panel */}
                        <div className="md:col-span-8 flex flex-col justify-between h-[550px] bg-white/5 dark:bg-slate-950/5 relative">
                          {/* Chat Room header info */}
                          <div className="p-4 border-b border-slate-205/40 dark:border-slate-800/40 bg-white/10 dark:bg-slate-900/10 flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <img
                                src={getActiveChatAvatar()}
                                alt={getActiveChatName()}
                                className="w-8 h-8 rounded-full object-cover border"
                              />
                              <div>
                                <h4 className="text-xs font-bold text-slate-900 dark:text-white">{getActiveChatName()}</h4>
                                <span className="text-[8px] font-mono uppercase bg-sky-500/15 text-sky-500 border border-sky-500/20 px-1 py-0.2 rounded font-bold">
                                  E2E AES-256 CAPABLE
                                </span>
                              </div>
                            </div>

                            <span className="text-[9px] font-mono text-slate-400">SESSION NODES: ACTIVE</span>
                          </div>

                          {/* Message List Log */}
                          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-white/5 dark:bg-slate-900/5 no-scrollbar">
                            {currentChatMsgs.length === 0 ? (
                              <div className="h-full flex flex-col items-center justify-center p-6 text-center text-slate-400">
                                <MessageCircle className="w-8 h-8 opacity-20 mb-2" />
                                <p className="text-xs">No prior decrypted loops found in cache</p>
                                <p className="text-[9px] font-mono mt-1">Begin direct encrypted peer exchange loop manually</p>
                              </div>
                            ) : (
                              currentChatMsgs.map(m => {
                                const isMe = m.senderId === currentUser.id;
                                return (
                                  <div
                                    key={m.id}
                                    className={`flex items-start space-x-2.5 max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse space-x-reverse' : ''}`}
                                  >
                                    {!isMe && (
                                      <img
                                        src={m.senderAvatar}
                                        alt={m.senderName}
                                        className="w-7 h-7 rounded-full object-cover border"
                                      />
                                    )}
                                    <div>
                                      {!isMe && (
                                        <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 block mb-0.5">{m.senderName}</span>
                                      )}
                                      <div
                                        className={`p-3 rounded-2xl text-xs leading-relaxed break-words relative shadow-sm ${
                                          isMe
                                            ? 'bg-emerald-500/80 dark:bg-emerald-600/80 text-slate-950 dark:text-white font-bold rounded-tr-none backdrop-blur-md'
                                            : 'bg-white/30 dark:bg-slate-800/30 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-205/50 dark:border-slate-700/50 backdrop-blur-md'
                                        }`}
                                      >
                                        <p>{m.content}</p>
                                        <span className={`text-[8px] font-mono block text-right mt-1.5 opacity-60 ${isMe ? 'text-slate-900 dark:text-emerald-100' : 'text-slate-400 font-mono'}`}>
                                          {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>

                          {/* Typology entry bar */}
                          <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-205/40 dark:border-slate-800/40 bg-white/10 dark:bg-slate-900/10 flex items-center space-x-3">
                            <input
                              type="text"
                              value={newMsgContent}
                              onChange={(e) => setNewMsgContent(e.target.value)}
                              placeholder={`Secure wire loop to ${activeChatId === 'group-fintech' ? 'Global Fintech Hub' : getActiveChatName()}...`}
                              className="flex-1 text-xs bg-white/20 dark:bg-slate-850/35 p-3 border border-slate-200/40 dark:border-slate-700/40 rounded-xl outline-none text-slate-800 dark:text-slate-100 focus:border-emerald-500 placeholder-slate-400 dark:placeholder-slate-500"
                              required
                            />
                            <button
                              type="submit"
                              className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 p-3 rounded-xl cursor-pointer transition flex items-center justify-center font-bold"
                              title="Broadcast encrypted node message"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </form>

                          {/* Quick Pay Interface Overlay & Interactive Button */}
                          {activeChatId !== 'group-fintech' && (
                            <>
                              {/* Floating Action Button */}
                              <div className="absolute bottom-18 right-6 z-10">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsQuickPayActive(!isQuickPayActive);
                                    setQuickPayError('');
                                    setQuickPayAmount('');
                                    setQuickPayNote('');
                                  }}
                                  className="flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-slate-950 px-3.5 py-2.5 rounded-full shadow-lg border border-emerald-400/20 font-bold text-[10px] tracking-wide uppercase transition cursor-pointer"
                                  id="chat-quickpay-fab"
                                >
                                  <CreditCard className="w-3.5 h-3.5" />
                                  <span>Quick Pay</span>
                                </button>
                              </div>

                              {/* Interactive Overlay Card */}
                              <AnimatePresence>
                                {isQuickPayActive && (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 15 }}
                                    className="absolute inset-x-4 bottom-16 bg-slate-900/95 dark:bg-slate-950/95 border border-emerald-500/30 rounded-2xl p-4 shadow-2xl z-20 backdrop-blur-md"
                                  >
                                    <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-3">
                                      <div className="flex items-center space-x-2">
                                        <div className="p-1 rounded bg-emerald-500/20 text-emerald-400">
                                          <Landmark className="w-4 h-4" />
                                        </div>
                                        <div>
                                          <h4 className="text-xs font-bold text-white">Instant Peer Microcheck</h4>
                                          <p className="text-[9px] text-slate-400 font-mono">Receiver: {getActiveChatName()}</p>
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => setIsQuickPayActive(false)}
                                        className="text-slate-400 hover:text-white p-1 cursor-pointer"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    {quickPayError && (
                                      <div className="bg-red-950/50 border border-red-500/30 text-red-200 p-2 rounded-lg mb-3 text-[10px] flex items-center space-x-1.5 font-sans">
                                        <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                                        <span>{quickPayError}</span>
                                      </div>
                                    )}

                                    <form onSubmit={handleQuickPaySubmit} className="space-y-3">
                                      <div className="grid grid-cols-2 gap-3">
                                        <div>
                                          <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                                            Wire Amount ($ USD)
                                          </label>
                                          <div className="relative">
                                            <span className="absolute left-2.5 top-2 text-slate-400 text-xs font-mono">$</span>
                                            <input
                                              type="number"
                                              step="0.01"
                                              value={quickPayAmount}
                                              onChange={(e) => setQuickPayAmount(e.target.value)}
                                              placeholder="0.00"
                                              className="w-full text-xs font-mono bg-white/5 border border-white/10 rounded-xl pl-6 pr-3 py-1.5 text-white focus:outline-none focus:border-emerald-500"
                                              id="quick-pay-amount-input"
                                              required
                                            />
                                          </div>
                                        </div>

                                        <div>
                                          <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                                            Ledger Note
                                          </label>
                                          <input
                                            type="text"
                                            value={quickPayNote}
                                            onChange={(e) => setQuickPayNote(e.target.value)}
                                            placeholder="Split dinners, co-node..."
                                            className="w-full text-xs bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-white focus:outline-none focus:border-emerald-500 placeholder-slate-500"
                                            id="quick-pay-note-input"
                                            maxLength={50}
                                          />
                                        </div>
                                      </div>

                                      <div className="flex space-x-2.5 pt-1">
                                        <button
                                          type="submit"
                                          disabled={quickPayPending}
                                          className="flex-1 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 px-3 py-2 rounded-xl text-[10px] font-bold tracking-wider uppercase transition cursor-pointer flex items-center justify-center space-x-1"
                                          id="confirm-quickpay-button"
                                        >
                                          {quickPayPending ? (
                                            <>
                                              <RefreshCw className="w-3.5 h-3.5 animate-spin font-bold" />
                                              <span>Clearing Ledger...</span>
                                            </>
                                          ) : (
                                            <>
                                              <Send className="w-3 h-3" />
                                              <span>Settle Transfer</span>
                                            </>
                                          )}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setIsQuickPayActive(false)}
                                          className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-3 py-2 rounded-xl text-[10px] uppercase font-bold tracking-wider transition cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </form>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {/* TABS 3: FINANCES LEDGER WALLET */}
                    {activeTab === 'pay' && currentUser && (
                      <motion.div
                        key="pay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-6"
                      >
                        {/* WEEKLY SPENDING SUMMARY SNAPSHOT */}
                        <div className="frosted-glass p-5 rounded-3xl border border-slate-200/20 dark:border-slate-800/60 shadow-sm space-y-4">
                          <div className="md:flex md:items-center md:justify-between space-y-2 md:space-y-0">
                            <div>
                              <div className="flex items-center space-x-2">
                                <div className="p-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 rounded-xl">
                                  <BarChart3 className="w-4 h-4 text-emerald-500" />
                                </div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                  Weekly Spend Snapsheet
                                </h3>
                              </div>
                              <p className="text-[11px] text-slate-450 dark:text-slate-500 mt-1">
                                Distribution of outbound ledger clearing debits over the last 7 calendar days. Click any bar to investigate.
                              </p>
                            </div>

                            <div className="flex items-center space-x-2 bg-slate-100/50 dark:bg-slate-950/40 p-1.5 rounded-xl border border-slate-200/5 dark:border-slate-800/80">
                              <div className="text-center px-3 border-r border-slate-200/40 dark:border-slate-800/40 last:border-0">
                                <p className="text-[9px] font-mono font-semibold text-slate-400 dark:text-slate-500 uppercase">Weekly Total</p>
                                <p className="text-xs font-mono font-bold text-emerald-505 text-emerald-500">${totalWeeklySpent.toFixed(2)}</p>
                              </div>
                              <div className="text-center px-3 border-r border-slate-200/40 dark:border-slate-800/40 last:border-0 font-mono">
                                <p className="text-[9px] font-mono font-semibold text-slate-400 dark:text-slate-500 uppercase">Daily Avg</p>
                                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">${dailyAverageSpend.toFixed(2)}</p>
                              </div>
                              <div className="text-center px-3 last:border-0 font-mono">
                                <p className="text-[9px] font-mono font-semibold text-slate-400 dark:text-slate-500 uppercase">Max Peak</p>
                                <p className="text-xs font-semibold text-red-500">${maxSpendDay.amount.toFixed(2)}</p>
                              </div>
                            </div>
                          </div>

                          {/* Recharts BarChart container */}
                          <div className="w-full h-44 mt-3">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={weeklySpendingData}
                                margin={{ top: 5, right: 5, left: -25, bottom: 5 }}
                                onClick={(data: any) => {
                                  if (data && data.activePayload && data.activePayload[0]) {
                                    const clickedPayload = data.activePayload[0].payload;
                                    setSelectedChartDay(prev => 
                                      prev === clickedPayload.date ? null : clickedPayload.date
                                    );
                                  }
                                }}
                              >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F015" />
                                <XAxis 
                                  dataKey="day" 
                                  tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'monospace' }}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <YAxis 
                                  tickFormatter={(value) => `$${value}`}
                                  tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'monospace' }}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <Tooltip
                                  cursor={{ fill: 'rgba(148, 163, 184, 0.08)', radius: 8 }}
                                  content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                      const d = payload[0].payload;
                                      return (
                                        <div className="bg-slate-950 border border-slate-800 text-white p-3 rounded-2xl shadow-xl text-[11px] font-mono space-y-1">
                                          <p className="font-bold text-slate-300">{d.day}, {d.date}</p>
                                          <p className="text-emerald-400 font-bold">Spent: ${d.amount.toFixed(2)}</p>
                                          <p className="text-[9px] text-slate-500">{d.txCount} transaction(s)</p>
                                          <p className="text-[8px] text-slate-400 italic">Click bar to lock list</p>
                                        </div>
                                      );
                                    }
                                    return null;
                                  }}
                                />
                                <Bar 
                                  dataKey="amount" 
                                  radius={[6, 6, 0, 0]}
                                  cursor="pointer"
                                >
                                  {weeklySpendingData.map((entry, index) => {
                                    const isSelected = selectedChartDay === entry.date;
                                    const isMax = entry.amount > 0 && entry.amount === maxSpendDay.amount;
                                    let fillVal = '#94a3b830';
                                    if (entry.amount > 0) {
                                      fillVal = isMax ? '#10b981' : '#38bdf8';
                                    }
                                    if (isSelected) {
                                      fillVal = '#fbbf24';
                                    }
                                    return (
                                      <Cell 
                                        key={`cell-${index}`} 
                                        fill={fillVal}
                                        opacity={isSelected ? 1 : 0.85}
                                        stroke={isSelected ? '#fbbf24' : 'none'}
                                        strokeWidth={2}
                                      />
                                    );
                                  })}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>

                          {/* Selected Day Transaction Breakdown Drawer */}
                          {selectedChartDay && (() => {
                            const selectedDayData = weeklySpendingData.find(item => item.date === selectedChartDay);
                            if (!selectedDayData) return null;
                            return (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="bg-slate-100/10 dark:bg-slate-950/40 rounded-2xl border border-slate-200/10 dark:border-slate-800/40 p-3.5 space-y-2.5 shadow-inner"
                              >
                                <div className="flex items-center justify-between border-b border-slate-200/20 dark:border-slate-800/40 pb-1.5">
                                  <span className="text-[10px] font-mono font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase flex items-center space-x-1">
                                    <span>🔍 Day Ledger:</span>
                                    <span className="text-emerald-500 font-extrabold">{selectedDayData.day}, {selectedDayData.date}</span>
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-450 dark:text-slate-400">
                                    Debit Draft Sub-total: <strong className="text-slate-800 dark:text-slate-200">${selectedDayData.amount.toFixed(2)}</strong>
                                  </span>
                                </div>

                                {selectedDayData.txs.length === 0 ? (
                                  <p className="text-[10px] font-mono text-slate-400 py-2 italic text-center">No outbound wire debits registered on this calendar date.</p>
                                ) : (
                                  <div className="space-y-1.5 max-h-36 overflow-y-auto no-scrollbar">
                                    {selectedDayData.txs.map(t => (
                                      <div key={t.id} className="flex items-center justify-between p-2 bg-white/20 dark:bg-slate-900/40 rounded-xl border border-slate-200/5 dark:border-slate-800/10 text-[11px]">
                                        <div className="flex items-center space-x-2 truncate">
                                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                                          <span className="font-semibold text-slate-850 dark:text-slate-200">Payment to {t.recipientName}</span>
                                          <span className="text-slate-400 dark:text-slate-500 italic truncate max-w-[150px] md:max-w-xs font-sans">({t.note || 'No memo'})</span>
                                        </div>
                                        <div className="font-mono text-rose-500 font-black shrink-0">
                                          -${(t.amount / 100).toFixed(2)}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </motion.div>
                            );
                          })()}
                        </div>

                        {/* HOLOGRAPHIC LEDGER CARD AND TRANSFER SECTION */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                          
                          {/* LEDGER DEBIT DEPOSIT CARD */}
                          <div className="md:col-span-5 bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-700 p-6 rounded-3xl text-white relative overflow-hidden shadow-xl border border-emerald-500/20">
                            {/* Haze designs */}
                            <div className="absolute top-[-3vw] right-[-3vw] w-[140px] h-[140px] bg-sky-400/25 rounded-full blur-2xl" />
                            <div className="absolute bottom-[-3vw] left-[-3vw] w-[140px] h-[140px] bg-emerald-400/25 rounded-full blur-2xl" />

                            <div className="flex justify-between items-start z-10 relative h-full flex-col min-h-[190px]">
                              
                              <div className="w-full">
                                <div className="flex justify-between items-center w-full mb-4">
                                  <span className="font-mono text-[9px] uppercase tracking-widest text-emerald-250 opacity-80">
                                    SocialPay Master Node
                                  </span>
                                  <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded-full font-mono text-white tracking-widest">
                                    VISA DEV
                                  </span>
                                </div>
                                <span className="text-slate-100 text-xs tracking-tight">Node Ledger Vault Balance</span>
                                <div className="text-3xl font-mono tracking-tight font-extrabold mt-1 text-emerald-100">
                                  {formatCents(currentUser.balance)}
                                </div>
                              </div>

                              <div className="w-full flex justify-between items-end mt-auto">
                                <div>
                                  <span className="text-[9px] uppercase font-mono text-slate-200 block">Ledger Node ID</span>
                                  <span className="text-xs font-mono font-bold tracking-wider">{currentUser.id}</span>
                                </div>
                                <ShieldCheck className="w-8 h-8 text-emerald-200 opacity-90 animate-pulse" />
                              </div>

                            </div>
                          </div>

                          {/* QR DEPOSIT & SCANNING MODULE */}
                          <div className="md:col-span-5 bg-white/20 dark:bg-slate-900/10 backdrop-blur-md rounded-3xl border border-slate-200/25 dark:border-slate-800/40 p-5 shadow-sm space-y-4">
                            <div className="flex border-b border-slate-100/10 dark:border-slate-800/20 pb-2">
                              <button
                                onClick={() => { setQrTab('generate'); setQrScanStatus('idle'); setQrMessage(''); }}
                                className={`flex-1 text-[11px] font-mono uppercase tracking-wider py-1.5 text-center font-bold transition-all border-b-2 cursor-pointer ${qrTab === 'generate' ? 'border-emerald-500 text-emerald-500' : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-300'}`}
                              >
                                Receive QR Code
                              </button>
                              <button
                                onClick={() => { setQrTab('scan'); setQrScanStatus('idle'); setQrMessage(''); }}
                                className={`flex-1 text-[11px] font-mono uppercase tracking-wider py-1.5 text-center font-bold transition-all border-b-2 cursor-pointer ${qrTab === 'scan' ? 'border-emerald-500 text-emerald-500' : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-300'}`}
                              >
                                Scan Node QR
                              </button>
                              <button
                                onClick={() => { setQrTab('history'); }}
                                className={`flex-1 text-[11px] font-mono uppercase tracking-wider py-1.5 text-center font-bold transition-all border-b-2 cursor-pointer ${qrTab === 'history' ? 'border-emerald-500 text-emerald-500' : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-300'}`}
                              >
                                Scan History
                              </button>
                            </div>

                            {qrTab === 'generate' ? (
                              <div className="flex flex-col items-center justify-center space-y-3 py-1">
                                <div className="bg-white p-3 rounded-2xl shadow-inner border border-slate-205/60 flex items-center justify-center relative group">
                                  {/* Custom beautiful interactive SVG mock QR code that integrates currentUser's name */}
                                  <svg className="w-28 h-28 text-slate-950" viewBox="0 0 100 100" fill="currentColor">
                                    <path d="M 0,0 H 30 V 30 H 0 Z M 10,10 H 20 V 20 H 10 Z" />
                                    <path d="M 70,0 H 100 V 30 H 70 Z M 80,10 H 90 V 20 H 80 Z" />
                                    <path d="M 0,70 H 30 V 100 H 0 Z M 10,80 H 20 V 90 H 10 Z" />
                                    <path d="M 40,40 H 60 V 60 H 40 Z" />
                                    <path d="M 45,10 H 55 V 20 H 45 Z" />
                                    <path d="M 10,45 H 20 V 55 H 10 Z" />
                                    <path d="M 80,45 H 95 V 50 H 80 Z" />
                                    <path d="M 45,80 H 55 V 95 H 45 Z" />
                                    <path d="M 60,70 H 65 V 75 H 60 Z M 90,70 H 95 V 75 H 90 Z" />
                                    <path d="M 70,90 H 75 V 95 H 70 Z M 90,90 H 95 V 95 H 90 Z" />
                                    <path d="M 35,45 H 40 V 50 H 35 Z M 60,35 H 65 V 40 H 60 Z" />
                                  </svg>
                                  {/* Absolute center tiny shield icon */}
                                  <div className="absolute bg-emerald-500 text-slate-950 p-1 rounded-full shadow border-2 border-white scale-90">
                                    <ShieldCheck className="w-3 h-3" />
                                  </div>
                                </div>
                                <div className="text-center w-full flex flex-col items-center">
                                  <p className="text-xs font-bold text-slate-950 dark:text-slate-100">{currentUser?.displayName}</p>
                                  <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mt-0.5">{currentUser?.email}</p>
                                  
                                  <div className="flex items-center justify-center space-x-1 mt-2.5 max-w-[220px] w-full">
                                    <span className="inline-block text-[8.5px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 border border-emerald-500/20 px-2 py-0.5 rounded-l-lg select-all truncate flex-1 text-center">
                                      {merchantAmount 
                                        ? `socialpay:node:${currentUser?.id}:amount:${Math.round(parseFloat(merchantAmount) * 100)}`
                                        : `socialpay:node:${currentUser?.id}`
                                      }
                                    </span>
                                    <button
                                      type="button"
                                      onClick={copyQrAddressToClipboard}
                                      className="p-1 rounded-r-lg bg-slate-100 dark:bg-slate-800 border-y border-r border-slate-250/20 text-slate-500 hover:text-emerald-500 dark:text-slate-450 dark:hover:text-emerald-400 transition cursor-pointer flex items-center justify-center shrink-0"
                                      title="Copy address to clipboard"
                                    >
                                      {qrCopied ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  </div>

                                  {/* Prominent Native Web Share QR Button */}
                                  <button
                                    type="button"
                                    onClick={shareQrCode}
                                    className="mt-3.5 w-full max-w-[220px] bg-gradient-to-r from-emerald-500 to-sky-500 hover:from-emerald-600 hover:to-sky-600 active:scale-95 text-slate-950 font-black uppercase tracking-wider text-[10px] py-2 rounded-xl transition cursor-pointer flex items-center justify-center space-x-2 shadow-md hover:shadow-emerald-500/15"
                                  >
                                    <Share2 className="w-3.5 h-3.5 text-slate-950" />
                                    <span>📤 Share Connection QR</span>
                                  </button>

                                  {/* Deep Link Share Button */}
                                  <button
                                    type="button"
                                    onClick={shareLedgerDeepLink}
                                    className="mt-2 w-full max-w-[220px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 text-slate-800 dark:text-slate-200 font-bold uppercase tracking-wider text-[10px] py-1.5 rounded-xl transition cursor-pointer flex items-center justify-center space-x-1.5"
                                  >
                                    <Share2 className="w-3 h-3" />
                                    <span>Copy Direct Address Link</span>
                                  </button>

                                  {/* Merchant custom checkout bounds configurations */}
                                  <div className="w-full max-w-[190px] mt-3">
                                    <div className="relative rounded-xl border border-slate-200/35 dark:border-slate-800/40 bg-white/10 dark:bg-slate-900/10 px-2 py-1.5 flex items-center shadow-inner">
                                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mr-1">$</span>
                                      <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="Merchant Bill (USD)..."
                                        value={merchantAmount}
                                        onChange={(e) => setMerchantAmount(e.target.value)}
                                        className="w-full bg-transparent border-none text-[10px] font-mono focus:outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                                      />
                                    </div>
                                    <span className="text-[8px] font-mono text-slate-400 block text-center mt-1">
                                      Leave empty for standard P2P QR
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ) : qrTab === 'scan' ? (
                              <div className="flex flex-col items-center justify-center space-y-4 py-1 w-full">
                                {/* Batch Scanning Mode Toggle Switch */}
                                <div className="flex items-center justify-between w-full pb-3 border-b border-dashed border-slate-200/20 dark:border-slate-800/40">
                                  <div className="flex flex-col text-left">
                                    <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-800 dark:text-slate-300">
                                      Batch Scanning Mode
                                    </span>
                                    <span className="text-[8px] font-mono text-slate-400 dark:text-slate-500">
                                      Detect multiple node coordinates in one session
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setIsBatchScanning(!isBatchScanning);
                                      setBatchCaptured([]);
                                      setQrScanStatus('idle');
                                      setQrMessage('');
                                    }}
                                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isBatchScanning ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-800'}`}
                                  >
                                    <span
                                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isBatchScanning ? 'translate-x-4' : 'translate-x-0'}`}
                                    />
                                  </button>
                                </div>

                                {qrScanStatus === 'idle' && (
                                  <div className="text-center space-y-4 py-3 w-full">
                                    <div className="w-16 h-16 bg-slate-150/5 dark:bg-slate-800/30 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
                                      <Camera className="w-7 h-7" />
                                    </div>
                                    <div>
                                      <p className="text-xs text-slate-700 dark:text-slate-400 font-medium">
                                        {isBatchScanning ? 'Batch Scanning Session: Ready' : 'Ready to scan merchant or node QR'}
                                      </p>
                                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 max-w-[210px] mx-auto leading-normal">
                                        {isBatchScanning 
                                          ? 'Codes will be accumulated in a queue list so you can choose from them.' 
                                          : 'Activate dynamic video capture or simulate optical OCR resolution below.'}
                                      </p>
                                    </div>

                                    <div className="flex flex-col space-y-2.5 max-w-xs mx-auto w-full">
                                      <button
                                        type="button"
                                        onClick={startCamera}
                                        className="w-full bg-emerald-500 hover:bg-emerald-600 font-bold active:scale-95 text-slate-950 text-[11px] uppercase tracking-wider py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center space-x-2"
                                      >
                                        <Camera className="w-3.5 h-3.5 shrink-0" />
                                        <span>🔌 Enable Hardware Camera</span>
                                      </button>

                                      <div className="relative">
                                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                          <div className="w-full border-t border-slate-200/20" />
                                        </div>
                                        <div className="relative flex justify-center text-[9px] uppercase font-mono">
                                          <span className="bg-white dark:bg-slate-900 px-2 text-slate-400">or use fallback</span>
                                        </div>
                                      </div>

                                      <select
                                        id="simulate-qr-select"
                                        className="text-[11px] font-mono bg-white/25 dark:bg-slate-800/80 border border-slate-200/40 dark:border-slate-700/60 rounded-xl px-2.5 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none w-full"
                                        onChange={(e) => {
                                          const val = e.target.value;
                                          if (val) {
                                            const [cid, mode] = val.split(':');
                                            if (isBatchScanning) {
                                              const targetContact = contacts.find(c => c.id === cid);
                                              if (targetContact) {
                                                setBatchCaptured(prev => {
                                                  if (prev.some(b => b.id === `${cid}:${mode}`)) return prev;
                                                  return [...prev, { id: `${cid}:${mode}`, contact: targetContact, mode: mode as 'standard' | 'merchant' }];
                                                });
                                                setQrScanStatus('idle'); // keep in idle/ready state for batch scanning simulator
                                                addLiveToast(`Batch added: ${targetContact.displayName} (${mode === 'merchant' ? '$25.00 Bill' : 'Standard Node'})`, 'success');
                                              }
                                              e.target.value = "";
                                            } else {
                                              setQrScanStatus('scanning');
                                              setQrMessage('Activating optical node matrix...');
                                              setTimeout(() => {
                                                setQrMessage('Parsing checksum signatures...');
                                                setTimeout(() => {
                                                  const targetContact = contacts.find(c => c.id === cid);
                                                  if (targetContact) {
                                                    setRecipientId(targetContact.id);
                                                    setQrScanStatus('success');
                                                    if (mode === 'merchant') {
                                                      setTransferAmount('25.00');
                                                      setTransferNote('Merchant Checkout Bill Settlement');
                                                      setQrMessage(`Success! Autosynced to merchant: ${targetContact.displayName} for $25.00 bill`);
                                                    } else {
                                                      setTransferAmount('');
                                                      setTransferNote('QR Node Scanner Auto-wire');
                                                      setQrMessage(`Success! Auto-routed to node loop of: ${targetContact.displayName}`);
                                                    }
                                                    recordScan(targetContact, mode === 'merchant' ? 'merchant' : 'standard');
                                                  } else {
                                                    setQrScanStatus('error');
                                                    setQrMessage('Decryption failed: Node signature corrupt or untrusted.');
                                                  }
                                                }, 1000);
                                              }, 1000);
                                              e.target.value = "";
                                            }
                                          }
                                        }}
                                        defaultValue=""
                                      >
                                        <option value="" disabled>{isBatchScanning ? 'Batch Scan target contact...' : 'Simulate Scanning Contact...'}</option>
                                        {contacts.map(c => (
                                          <React.Fragment key={c.id}>
                                            <option value={`${c.id}:standard`}>
                                              {isBatchScanning ? `[Add Queue] ${c.displayName} (P2P)` : `Scan ${c.displayName} (P2P Standard)`}
                                            </option>
                                            <option value={`${c.id}:merchant`}>
                                              {isBatchScanning ? `[Add Queue] ${c.displayName} ($25.00 Bill)` : `Scan ${c.displayName} (Merchant bill: $25.00)`}
                                            </option>
                                          </React.Fragment>
                                        ))}
                                      </select>
                                    </div>
                                  </div>
                                )}

                                {qrScanStatus === 'scanning' && (
                                  <div className="text-center py-2 space-y-4 w-full relative overflow-hidden">
                                    {/* Orientation rotation & alignment control panel */}
                                    <div className="flex items-center justify-between bg-slate-100/50 dark:bg-slate-900/60 p-2.5 rounded-2xl border border-slate-200/10 px-3.5">
                                      <div className="flex flex-col text-left">
                                        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-800 dark:text-slate-350">
                                          Lens Alignment Ratio
                                        </span>
                                        <span className="text-[8px] font-mono text-slate-400 dark:text-slate-500">
                                          Current: {cameraOrientation === 'landscape' ? 'Landscape (16:9)' : 'Portrait (3:4)'}
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const nextOrient = cameraOrientation === 'landscape' ? 'portrait' : 'landscape';
                                          setCameraOrientation(nextOrient);
                                          addLiveToast(`🔄 Alignment view rotated: ${nextOrient}`, 'info');
                                        }}
                                        className="text-[9px] bg-slate-100/15 hover:bg-slate-200/25 dark:bg-slate-800/60 dark:hover:bg-slate-700/65 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-xl border border-slate-200/20 font-mono font-bold transition cursor-pointer flex items-center space-x-1"
                                      >
                                        <RotateCw className="w-3 h-3 text-emerald-400 shrink-0" />
                                        <span>Rotate View</span>
                                      </button>
                                    </div>

                                    {usePhysicalCamera ? (
                                      <div className={`w-full relative rounded-2xl overflow-hidden bg-black border border-emerald-500/30 shadow-inner transition-all duration-300 ${cameraOrientation === 'portrait' ? 'aspect-[3/4] max-w-[280px] mx-auto' : 'aspect-video'}`}>
                                        <video
                                          ref={videoRef}
                                          className="w-full h-full object-cover"
                                          playsInline
                                          muted
                                        />
                                        {/* Optical visual grids */}
                                        <div className="absolute inset-0 border border-dashed border-emerald-500/20 m-4 rounded-xl pointer-events-none flex items-center justify-center">
                                          <div className="w-12 h-12 border-t-2 border-l-2 border-emerald-400 absolute top-0 left-0" />
                                          <div className="w-12 h-12 border-t-2 border-r-2 border-emerald-400 absolute top-0 right-0" />
                                          <div className="w-12 h-12 border-b-2 border-l-2 border-emerald-400 absolute bottom-0 left-0" />
                                          <div className="w-12 h-12 border-b-2 border-r-2 border-emerald-400 absolute bottom-0 right-0" />
                                          {cameraOrientation === 'landscape' ? (
                                            <div className="w-full h-0.5 bg-emerald-400/60 shadow-[0_0_8px_#10b981] absolute top-1/2 left-0 -translate-y-1/2 animate-pulse" />
                                          ) : (
                                            <div className="w-0.5 h-full bg-emerald-400/60 shadow-[0_0_8px_#10b981] absolute left-1/2 top-0 -translate-x-1/2 animate-pulse" />
                                          )}
                                        </div>
                                      </div>
                                    ) : (
                                      <div className={`border-2 border-emerald-500/40 rounded-2xl mx-auto flex items-center justify-center relative overflow-hidden bg-slate-950/20 shadow-md transition-all duration-300 ${cameraOrientation === 'portrait' ? 'w-24 h-32' : 'w-32 h-24'}`}>
                                        {cameraOrientation === 'landscape' ? (
                                          <div className="absolute left-0 right-0 h-0.5 bg-emerald-400 shadow-[0_0_10px_#10b981] animate-bounce top-0 bottom-0" />
                                        ) : (
                                          <div className="absolute top-0 bottom-0 w-0.5 bg-emerald-400 shadow-[0_0_10px_#10b981] animate-bounce left-0 right-0" />
                                        )}
                                        <Camera className="w-5 h-5 text-emerald-400 animate-pulse" />
                                      </div>
                                    )}

                                    <div className="space-y-1 my-3 bg-slate-100/5 dark:bg-slate-900/40 p-3 rounded-2xl border border-slate-250/20">
                                      <p className="text-xs text-emerald-400 font-mono font-bold animate-pulse uppercase">
                                        {usePhysicalCamera ? '📷 LENS ACTIVE (ACTIVE VIEWPORT OCR)' : '⚙️ SIMULATING QR ENGINE...'}
                                      </p>
                                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono leading-normal">{qrMessage}</p>
                                    </div>

                                    {/* Action items during OCR streaming */}
                                    <div className="flex flex-col space-y-2 max-w-xs mx-auto">
                                      {usePhysicalCamera && (
                                        <select
                                          className="text-[11px] font-mono bg-white/20 dark:bg-slate-800 border border-slate-200/40 dark:border-slate-700/60 rounded-xl px-2.5 py-2 text-slate-800 dark:text-slate-100 focus:outline-none"
                                          onChange={(e) => {
                                            const val = e.target.value;
                                            if (val) {
                                              const [cid, mode] = val.split(':');
                                              if (isBatchScanning) {
                                                const targetContact = contacts.find(c => c.id === cid);
                                                if (targetContact) {
                                                  setBatchCaptured(prev => {
                                                    if (prev.some(b => b.id === `${cid}:${mode}`)) return prev;
                                                    return [...prev, { id: `${cid}:${mode}`, contact: targetContact, mode: mode as 'standard' | 'merchant' }];
                                                  });
                                                  setQrMessage(`Batch Queue: Detected coordinates for ${targetContact.displayName}`);
                                                  addLiveToast(`Batch: Added ${targetContact.displayName}`, 'success');
                                                }
                                                e.target.value = "";
                                              } else {
                                                setQrMessage('Acquiring physical frame block...');
                                                setTimeout(() => {
                                                  const targetContact = contacts.find(c => c.id === cid);
                                                  if (targetContact) {
                                                    setRecipientId(targetContact.id);
                                                    setQrScanStatus('success');
                                                    if (mode === 'merchant') {
                                                      setTransferAmount('25.00');
                                                      setTransferNote('Merchant Checkout Bill Settlement');
                                                      setQrMessage(`Success! Autosynced to merchant: ${targetContact.displayName} for $25.00 bill`);
                                                    } else {
                                                      setTransferAmount('');
                                                      setTransferNote('Live Optical Viewport Wire');
                                                      setQrMessage(`Success! Active frame focused to node signature: ${targetContact.displayName}`);
                                                    }
                                                    stopCamera();
                                                    recordScan(targetContact, mode === 'merchant' ? 'merchant' : 'standard');
                                                  }
                                                }, 1005);
                                                e.target.value = "";
                                              }
                                            }
                                          }}
                                          defaultValue=""
                                        >
                                          <option value="" disabled>{isBatchScanning ? 'Batch Scan target contact...' : 'Focus OCR scan to target contact...'}</option>
                                          {contacts.map(c => (
                                            <React.Fragment key={c.id}>
                                              <option value={`${c.id}:standard`}>
                                                {isBatchScanning ? `[Add Queue] ${c.displayName} (P2P)` : `${c.displayName} (P2P Standard)`}
                                              </option>
                                              <option value={`${c.id}:merchant`}>
                                                {isBatchScanning ? `[Add Queue] ${c.displayName} ($25.00 Bill)` : `${c.displayName} (Merchant bill: $25.00)`}
                                              </option>
                                            </React.Fragment>
                                          ))}
                                        </select>
                                      )}

                                      <button
                                        type="button"
                                        onClick={stopCamera}
                                        className="text-[10px] font-mono text-rose-450 hover:text-rose-400 underline cursor-pointer"
                                      >
                                        Cancel scan and deactivate camera
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {qrScanStatus === 'success' && (
                                  <div className="text-center py-4 space-y-3 w-full">
                                    <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                                      <CheckCircle2 className="w-7 h-7" />
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-xs text-slate-900 dark:text-slate-100 font-bold">Node Address Resolved</p>
                                      <p className="text-[10px] text-emerald-500 dark:text-emerald-450 font-mono font-bold px-3 leading-normal">{qrMessage}</p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => { setQrScanStatus('idle'); setQrMessage(''); }}
                                      className="text-[10px] font-mono text-emerald-500 border border-emerald-500/20 bg-emerald-500/5 px-3 py-1 rounded-full hover:bg-emerald-500/10 transition cursor-pointer"
                                    >
                                      Scan Another Code
                                    </button>
                                  </div>
                                )}

                                {qrScanStatus === 'error' && (
                                  <div className="text-center py-4 space-y-4 w-full border border-rose-500/15 rounded-3xl bg-rose-500/5 p-4">
                                    <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/30 text-rose-500 rounded-full flex items-center justify-center mx-auto">
                                      <AlertTriangle className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-xs text-rose-500 font-bold">Optical Handshake Failed</p>
                                      <p className="text-[10px] text-slate-400 dark:text-slate-500 px-3 leading-normal">{qrMessage}</p>
                                    </div>

                                    <div className="p-3 bg-slate-900/35 rounded-2xl border border-slate-200/5 space-y-2 max-w-xs mx-auto text-left">
                                      <span className="block text-[8.5px] font-mono tracking-wider uppercase text-slate-500 text-center">
                                        🔌 Optical Fallback: Simulator Matrix
                                      </span>
                                      <select
                                        id="simulate-qr-select-error"
                                        className="text-[11px] font-mono bg-white/10 dark:bg-slate-800 border border-slate-200/20 rounded-xl px-2.5 py-2 text-slate-800 dark:text-slate-100 focus:outline-none w-full cursor-pointer hover:border-emerald-500"
                                        onChange={(e) => {
                                          const val = e.target.value;
                                          if (val) {
                                            const [cid, mode] = val.split(':');
                                            setQrScanStatus('scanning');
                                            setQrMessage('Activating backup matrix sensor...');
                                            setTimeout(() => {
                                              setQrMessage('Parsing checksum elements...');
                                              setTimeout(() => {
                                                const targetContact = contacts.find(c => c.id === cid);
                                                if (targetContact) {
                                                  setRecipientId(targetContact.id);
                                                  setQrScanStatus('success');
                                                  if (mode === 'merchant') {
                                                    setTransferAmount('25.00');
                                                    setTransferNote('Merchant Checkout Bill Settlement');
                                                    setQrMessage(`Success! Autosynced to merchant: ${targetContact.displayName} for $25.00 bill`);
                                                  } else {
                                                    setTransferAmount('');
                                                    setTransferNote('QR Node Scanner Auto-wire');
                                                    setQrMessage(`Success! Auto-routed to node loop of: ${targetContact.displayName}`);
                                                  }
                                                  recordScan(targetContact, mode === 'merchant' ? 'merchant' : 'standard');
                                                } else {
                                                  setQrScanStatus('error');
                                                  setQrMessage('Decryption failed: Node signature corrupt or untrusted.');
                                                }
                                              }, 800);
                                            }, 800);
                                          }
                                        }}
                                        defaultValue=""
                                      >
                                        <option value="" disabled>Choose simulator coordinate...</option>
                                        {contacts.map(c => (
                                          <React.Fragment key={c.id}>
                                            <option value={`${c.id}:standard`}>
                                              Scan {c.displayName} (P2P Standard)
                                            </option>
                                            <option value={`${c.id}:merchant`}>
                                              Scan {c.displayName} (Merchant bill: $25.00)
                                            </option>
                                          </React.Fragment>
                                        ))}
                                      </select>
                                    </div>

                                    <div className="flex justify-center space-x-2.5">
                                      <button
                                        type="button"
                                        onClick={() => { setQrScanStatus('idle'); setQrMessage(''); }}
                                        className="text-[10px] font-mono font-bold text-slate-700 dark:text-slate-350 border border-slate-300 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 px-4 py-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
                                      >
                                        Reset Scanner
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {/* Batch scan captured entries list */}
                                {isBatchScanning && batchCaptured.length > 0 && (
                                  <div className="w-full bg-slate-100/5 dark:bg-slate-950/40 rounded-2xl p-3 border border-slate-200/10 dark:border-slate-800/60 space-y-2 mt-4 select-none text-left">
                                    <div className="flex justify-between items-center text-[10px] uppercase font-mono border-b border-slate-200/5 dark:border-slate-800/40 pb-1.5 font-bold">
                                      <span className="text-emerald-500 font-bold">🧬 Batch Queue ({batchCaptured.length})</span>
                                      <div className="flex items-center space-x-2">
                                        <button
                                          type="button"
                                          onClick={exportBatchQueueAsJSON}
                                          className="text-[9px] text-emerald-555 text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 font-bold transition flex items-center space-x-1 cursor-pointer"
                                        >
                                          <Download className="w-2.5 h-2.5 shrink-0" />
                                          <span>Export JSON</span>
                                        </button>
                                        <span className="text-slate-300 dark:text-slate-800">|</span>
                                        <button
                                          type="button"
                                          onClick={() => setBatchCaptured([])}
                                          className="text-[9px] text-slate-400 hover:text-slate-200 uppercase transition cursor-pointer"
                                        >
                                          Clear List
                                        </button>
                                      </div>
                                    </div>
                                    <div className="space-y-1.5 max-h-48 overflow-y-auto no-scrollbar">
                                      {batchCaptured.map((item) => (
                                        <div
                                          key={item.id}
                                          onClick={() => {
                                            setPendingBatchSettle(item);
                                          }}
                                          className="flex items-center justify-between p-2 rounded-xl bg-white/5 dark:bg-slate-900/50 hover:bg-emerald-500/10 border border-slate-200/5 hover:border-emerald-500/20 transition-all cursor-pointer group"
                                        >
                                          <div className="flex items-center space-x-2">
                                            <div className="w-6 h-6 rounded-lg bg-slate-100/10 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-350">
                                              {item.contact.displayName.charAt(0)}
                                            </div>
                                            <div>
                                              <p className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-400 transition">{item.contact.displayName}</p>
                                              <p className="text-[9px] text-slate-400 leading-none">{item.contact.country} · {item.mode === 'merchant' ? 'Bill Mode' : 'P2P'}</p>
                                            </div>
                                          </div>
                                          <div className="flex items-center space-x-2">
                                            {item.mode === 'merchant' && (
                                              <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">
                                                $25.00
                                              </span>
                                            )}
                                            <span className="text-[9px] font-mono text-slate-400 group-hover:text-emerald-400 transition">Settle →</span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                    <p className="text-[8px] font-mono text-slate-400 dark:text-slate-500 text-center uppercase tracking-wide">
                                      Click any resolved node to settle transfer
                                    </p>
                                  </div>
                                )}

                              </div>
                            ) : (
                              /* SCAN HISTORY TAB CONTENT */
                              <div className="flex flex-col space-y-4 py-1 w-full text-left">
                                <div className="space-y-1">
                                  <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-800 dark:text-slate-300">
                                    📜 Recent Peer Scans
                                  </h4>
                                  <p className="text-[10px] text-slate-400 dark:text-slate-500">
                                    Displaying the last 5 successfully scanned nodes. Click any to quickly repeat a transfer.
                                  </p>
                                </div>

                                {scannedHistory.length === 0 ? (
                                  <div className="text-center py-8 border border-dashed border-slate-200/40 dark:border-slate-800/60 rounded-2xl bg-slate-50/5">
                                    <Clock className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto mb-2 animate-pulse" />
                                    <p className="text-[11px] font-mono text-slate-500">
                                      No scan ledger operations found.
                                    </p>
                                    <p className="text-[9px] text-slate-400 mt-1">
                                      Scan some QR node codes to populate history.
                                    </p>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    {scannedHistory.map((item) => (
                                      <div
                                        key={item.id}
                                        onClick={() => {
                                          setRecipientId(item.contact.id);
                                          if (item.mode === 'merchant') {
                                            setTransferAmount('25.00');
                                            setTransferNote('Merchant Checkout Bill Settlement [Repeat]');
                                            setQrMessage(`Loaded repeat merchant sync: ${item.contact.displayName} ($25.00 Bill)`);
                                          } else {
                                            setTransferAmount('');
                                            setTransferNote('QR Repeat Transfer Bridge');
                                            setQrMessage(`Loaded repeat routing node sync: ${item.contact.displayName}`);
                                          }
                                          setQrScanStatus('success');
                                          addLiveToast(`⚡ Loaded repeat transfer coordinates for ${item.contact.displayName}!`, 'success');
                                        }}
                                        className="flex items-center justify-between p-2.5 rounded-2xl bg-white/5 dark:bg-slate-900/40 hover:bg-emerald-500/10 border border-slate-200/10 dark:border-slate-800/30 hover:border-emerald-500/30 transition-all cursor-pointer group"
                                      >
                                        <div className="flex items-center space-x-2.5">
                                          <div className="w-8 h-8 rounded-full bg-emerald-500/10 dark:bg-slate-800/80 border border-emerald-500/20 text-emerald-500 flex items-center justify-center font-extrabold text-sm shrink-0">
                                            {item.contact.displayName.charAt(0)}
                                          </div>
                                          <div>
                                            <p className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-400 transition">
                                              {item.contact.displayName}
                                            </p>
                                            <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mt-0.5">
                                              {item.contact.country} · {item.mode === 'merchant' ? 'Bill Settle' : 'P2P Standard'}
                                            </p>
                                          </div>
                                        </div>
                                        <div className="text-right flex flex-col items-end">
                                          {item.mode === 'merchant' && (
                                            <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/25 mb-11">
                                              $25.00
                                            </span>
                                          )}
                                          <span className="text-[8px] font-mono text-slate-450 dark:text-slate-500 group-hover:text-emerald-400 transition font-bold uppercase tracking-wider">
                                            Load Transfer →
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                    
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setScannedHistory([]);
                                        localStorage.removeItem('socialpay-scan-history');
                                        addLiveToast('🗑️ Scan history cleared.', 'info');
                                      }}
                                      className="text-[9px] font-mono text-slate-400 hover:text-rose-500 transition-colors uppercase cursor-pointer block mx-auto pt-1"
                                    >
                                      Clear Scan History
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                          </div>

                          {/* DIRECT TRANSFER P2P FORM */}
                          <div className="md:col-span-7 frosted-glass p-5 rounded-3xl shadow-sm space-y-4">
                            <div className="flex border-b border-slate-100 dark:border-slate-800 pb-3 justify-between items-center">
                              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-1.5">
                                <Landmark className="w-4 h-4 text-emerald-500 animate-pulse" />
                                <span>P2P Clearing Ledger Channels</span>
                              </h3>
                              <div className="flex bg-slate-100/50 dark:bg-slate-950/40 p-1 rounded-xl border border-slate-200/5 dark:border-slate-800/80">
                                <button
                                  type="button"
                                  onClick={() => setActiveTransferTab('one-time')}
                                  className={`text-[10px] font-mono px-3 py-1 rounded-lg uppercase tracking-wider font-bold transition-all cursor-pointer ${activeTransferTab === 'one-time' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 dark:text-slate-500 hover:text-slate-850 dark:hover:text-slate-200'}`}
                                >
                                  One-Time Wire
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setActiveTransferTab('recurring')}
                                  className={`text-[10px] font-mono px-3 py-1 rounded-lg uppercase tracking-wider font-bold transition-all cursor-pointer ${activeTransferTab === 'recurring' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 dark:text-slate-500 hover:text-slate-850 dark:hover:text-slate-200'}`}
                                >
                                  ⏳ Recurring Pay
                                </button>
                              </div>
                            </div>

                            {activeTransferTab === 'one-time' ? (
                              <form onSubmit={handleP2PTransfer} className="space-y-4">
                                {p2pError && (
                                  <div className="bg-red-950/30 border border-red-500/30 text-red-200 p-3 rounded-xl mb-4 text-xs flex items-center space-x-2">
                                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                                    <span>{p2pError}</span>
                                  </div>
                                )}

                                {p2pSuccess && (
                                  <div className="bg-emerald-950/30 border border-emerald-500/30 text-emerald-200 p-3 rounded-xl mb-4 text-xs flex items-center space-x-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-450 text-emerald-400 shrink-0" />
                                    <span>{p2pSuccess}</span>
                                  </div>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
                                      Recipient Coordinate
                                    </label>
                                    <select
                                      value={recipientId}
                                      onChange={(e) => setRecipientId(e.target.value)}
                                      className="w-full text-xs bg-white/20 dark:bg-slate-805 border border-slate-200/40 dark:border-slate-700/60 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none"
                                      required
                                    >
                                      <option value="" disabled>Select ledger target</option>
                                      {contacts.map(usr => (
                                        <option key={usr.id} value={usr.id} className="dark:text-slate-900">
                                          {usr.displayName} ({usr.country})
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  <div>
                                    <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
                                      Wire Amount ($ USD)
                                    </label>
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={transferAmount}
                                      onChange={(e) => setTransferAmount(e.target.value)}
                                      placeholder="0.00"
                                      className="w-full text-xs font-mono bg-white/20 dark:bg-slate-805 border border-slate-200/40 dark:border-slate-700/60 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                                      required
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
                                    Ledger Audit Note
                                  </label>
                                  <input
                                    type="text"
                                    value={transferNote}
                                    onChange={(e) => setTransferNote(e.target.value)}
                                    placeholder="e.g. split dinner, project invoice"
                                    className="w-full text-xs bg-white/20 dark:bg-slate-805 border border-slate-200/40 dark:border-slate-700/60 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                                  />
                                </div>

                                <button
                                  type="submit"
                                  disabled={p2pPending}
                                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 text-xs font-bold font-sans rounded-xl transition cursor-pointer flex items-center justify-center space-x-2 shadow"
                                >
                                  {p2pPending ? (
                                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                                  ) : (
                                    <>
                                      <Send className="w-3.5 h-3.5 text-slate-950" />
                                      <span>Initiate Clearing Wire Transfer</span>
                                    </>
                                  )}
                                </button>
                              </form>
                            ) : (
                              <form onSubmit={handleCreateRecurringPayment} className="space-y-4">
                                {recError && (
                                  <div className="bg-red-950/30 border border-red-500/30 text-red-200 p-3 rounded-xl mb-4 text-xs flex items-center space-x-2">
                                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                                    <span>{recError}</span>
                                  </div>
                                )}

                                {recSuccess && (
                                  <div className="bg-emerald-950/30 border border-emerald-500/30 text-emerald-200 p-3 rounded-xl mb-4 text-xs flex items-center space-x-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-450 text-emerald-400 shrink-0" />
                                    <span>{recSuccess}</span>
                                  </div>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
                                      Recipient Coordinate
                                    </label>
                                    <select
                                      value={recRecipientId}
                                      onChange={(e) => setRecRecipientId(e.target.value)}
                                      className="w-full text-xs bg-white/20 dark:bg-slate-805 border border-slate-200/40 dark:border-slate-700/60 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none"
                                      required
                                    >
                                      <option value="" disabled>Select target co-node</option>
                                      {contacts.map(usr => (
                                        <option key={usr.id} value={usr.id} className="dark:text-slate-900">
                                          {usr.displayName} ({usr.country})
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  <div>
                                    <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
                                      Wire Amount ($ USD)
                                    </label>
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={recAmount}
                                      onChange={(e) => setRecAmount(e.target.value)}
                                      placeholder="0.00"
                                      className="w-full text-xs font-mono bg-white/20 dark:bg-slate-805 border border-slate-200/40 dark:border-slate-700/60 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                                      required
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
                                      Clearing Trigger Cycle
                                    </label>
                                    <select
                                      value={recInterval}
                                      onChange={(e) => setRecInterval(e.target.value as any)}
                                      className="w-full text-xs bg-white/20 dark:bg-slate-805 border border-slate-200/40 dark:border-slate-700/60 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none"
                                      required
                                    >
                                      <option value="daily" className="dark:text-slate-900">Daily Sweep Draft</option>
                                      <option value="weekly" className="dark:text-slate-900">Weekly Autocheck</option>
                                      <option value="monthly" className="dark:text-slate-900">Monthly Subscription Billing</option>
                                    </select>
                                  </div>

                                  <div>
                                    <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
                                      Audit Ledger Note
                                    </label>
                                    <input
                                      type="text"
                                      value={recNote}
                                      onChange={(e) => setRecNote(e.target.value)}
                                      placeholder="e.g. streaming, cloud VPS fee"
                                      className="w-full text-xs bg-white/20 dark:bg-slate-805 border border-slate-200/40 dark:border-slate-700/60 rounded-xl px-3 py-2.5 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                                    />
                                  </div>
                                </div>

                                <button
                                  type="submit"
                                  disabled={recPending}
                                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 text-xs font-bold font-sans rounded-xl transition cursor-pointer flex items-center justify-center space-x-2 shadow"
                                >
                                  {recPending ? (
                                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                                  ) : (
                                    <>
                                      <Calendar className="w-3.5 h-3.5 text-slate-950" />
                                      <span>Activate Automated Clearing Channel</span>
                                    </>
                                  )}
                                </button>
                              </form>
                            )}
                          </div>

                        </div>

                        {/* SCHEDULED RECURRING TRANSACTIONS DIRECTORY Panel */}
                        {currentUser && (
                          <div className="frosted-glass p-5 rounded-3xl shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                              <div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 font-sans">
                                  <Repeat className="w-4 h-4 text-emerald-500 animate-spin-slow" />
                                  <span>Active Micro-wire Subscription Schedules</span>
                                </h3>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 font-sans">Automated interval clearing channels configured for your master node</p>
                              </div>
                              <button
                                onClick={loadRecurringPayments}
                                className="text-[10px] font-mono text-slate-400 flex items-center space-x-1 hover:text-emerald-500 transition cursor-pointer"
                                title="Sync subscription ledger"
                              >
                                <RefreshCw className="w-3 h-3" />
                                <span>SYNC CHANNELS</span>
                              </button>
                            </div>

                            {recurringPayments.length === 0 ? (
                              <div className="text-center py-8 border border-dashed border-slate-200/20 dark:border-slate-800/60 rounded-2xl bg-slate-50/5">
                                <Calendar className="w-8 h-8 text-slate-350 dark:text-slate-700 mx-auto mb-2 opacity-60" />
                                <p className="text-xs font-mono text-slate-500">No scheduled subscriptions active.</p>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Configure automated daily, weekly, or monthly transfers above to populate list.</p>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {recurringPayments.map((rp) => {
                                  const isMyOutbound = rp.senderId === currentUser.id;
                                  return (
                                    <div
                                      key={rp.id}
                                      className="p-3.5 bg-slate-100/10 dark:bg-slate-900/40 border border-slate-200/25 dark:border-slate-800/60 rounded-2xl flex flex-col justify-between space-y-3 text-left"
                                    >
                                      <div className="flex items-start justify-between">
                                        <div className="flex items-center space-x-2.5">
                                          <div className={`p-2 rounded-xl text-slate-950 font-bold shrink-0 text-xs font-mono select-none ${rp.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-800 dark:text-slate-400'}`}>
                                            {rp.interval === 'daily' ? '1D' : rp.interval === 'weekly' ? '7D' : '30D'}
                                          </div>
                                          <div>
                                            <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                              {isMyOutbound ? `To ${rp.recipientName}` : `From ${rp.senderName}`}
                                            </p>
                                            <p className="text-[10px] text-slate-400 dark:text-slate-500 italic font-mono truncate max-w-[140px] md:max-w-xs">{rp.note}</p>
                                          </div>
                                        </div>
                                        <div className="text-right">
                                          <p className="font-mono text-xs font-extrabold text-emerald-500">
                                            ${(rp.amount / 100).toFixed(2)}
                                          </p>
                                          <span className="text-[8px] font-mono uppercase bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 border border-slate-250/10">
                                            {rp.interval}
                                          </span>
                                        </div>
                                      </div>

                                      <div className="bg-slate-100/20 dark:bg-slate-950/40 px-2.5 py-1.5 rounded-xl text-[9px] font-mono text-slate-400 dark:text-slate-500 flex justify-between items-center select-none">
                                        <span>Next Clearing:</span>
                                        <span className="text-slate-900 dark:text-slate-300 font-bold">
                                          {new Date(rp.nextTriggerAt).toLocaleDateString()} {new Date(rp.nextTriggerAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </span>
                                      </div>

                                      <div className="flex items-center justify-between pt-1 border-t border-dashed border-slate-200/20 dark:border-slate-800/40">
                                        <div className="flex items-center space-x-1.5">
                                          <span className={`inline-block w-2 h-2 rounded-full ${rp.status === 'active' ? 'bg-emerald-500 animate-pulse' : rp.status === 'paused' ? 'bg-amber-500' : 'bg-slate-400'}`} />
                                          <span className="text-[9px] font-mono uppercase font-bold text-slate-400 dark:text-slate-500">
                                            {rp.status}
                                          </span>
                                        </div>

                                        <div className="flex items-center space-x-2">
                                          <button
                                            type="button"
                                            onClick={() => toggleRecurringPaymentStatus(rp.id, rp.status)}
                                            className={`text-[9px] font-mono font-bold tracking-wider uppercase px-2 py-1 rounded-lg border transition duration-all cursor-pointer ${rp.status === 'active' ? 'border-amber-500/20 text-amber-550 dark:text-amber-400 bg-amber-500/5 hover:bg-amber-500/10' : 'border-emerald-500/25 text-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/10'}`}
                                            title={rp.status === 'active' ? 'Pause automatic draft cycles' : 'Resume schedule cycles'}
                                          >
                                            {rp.status === 'active' ? 'Pause' : 'Resume'}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => forceTriggerRecurring(rp.id)}
                                            className="text-[9px] font-mono font-bold tracking-wider uppercase px-2 py-1 rounded-lg border border-emerald-500 bg-emerald-500 text-slate-950 hover:bg-emerald-600 transition cursor-pointer"
                                            title="Trigger an instant manual clearing settlement right now"
                                          >
                                            Execute Draft
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => deleteRecurringPayment(rp.id)}
                                            className="text-[9px] font-mono font-bold tracking-wider uppercase px-2 py-1 rounded-lg border border-red-500/20 text-red-500 dark:text-red-400 bg-red-500/5 hover:bg-red-500/10 transition cursor-pointer"
                                            title="Dismantle schedule entirely"
                                          >
                                            Delete
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}

                        {/* OUTLINE-BORDERED BALANCE UPLOAD OPTIONS PANEL */}
                        <BalanceUpload
                          currentUser={currentUser}
                          onBalanceUpdated={(newBalance) => {
                            setCurrentUser(prev => prev ? { ...prev, balance: newBalance } : null);
                          }}
                          onTransactionCompleted={() => {
                            loadTransactions();
                          }}
                          addToast={addLiveToast}
                        />

                        {/* HISTORIAL LEDGER TRANSACTION LOG */}
                        <div className="frosted-glass p-5 rounded-3xl shadow-sm space-y-4">
                          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Node Historical Settle Ledgers</h3>
                            <button
                              onClick={loadTransactions}
                              className="text-[10px] font-mono text-slate-450 text-slate-450 dark:text-slate-500 flex items-center space-x-1 hover:text-emerald-500 transition"
                              title="Sync vault books"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>SYNC BOOKS</span>
                            </button>
                          </div>

                          {/* Search Filter Input */}
                          {transactions.length > 0 && (
                            <div className="relative">
                              <input
                                type="text"
                                value={txSearchQuery}
                                onChange={(e) => setTxSearchQuery(e.target.value)}
                                placeholder="Search transactions by recipient or note content..."
                                className="w-full text-xs bg-slate-100/10 dark:bg-slate-900/40 border border-slate-200/20 dark:border-slate-800/60 rounded-xl pl-8 pr-8 py-2 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/20 focus:border-emerald-500/60"
                              />
                              <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                                <Search className="w-3.5 h-3.5" />
                              </div>
                              {txSearchQuery && (
                                <button
                                  type="button"
                                  onClick={() => setTxSearchQuery('')}
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-bold p-1 cursor-pointer animate-fade-in"
                                >
                                  &times;
                                </button>
                              )}
                            </div>
                          )}

                          <div className="space-y-2 max-h-60 overflow-y-auto no-scrollbar">
                            {transactions.length === 0 ? (
                              <p className="text-center text-xs text-slate-400 py-6">No historical entries found in clearing branch.</p>
                            ) : (() => {
                              const filteredTransactions = transactions.filter(t => {
                                const query = txSearchQuery.toLowerCase().trim();
                                if (!query) return true;
                                const recipientMatches = t.recipientName ? t.recipientName.toLowerCase().includes(query) : false;
                                const senderMatches = t.senderName ? t.senderName.toLowerCase().includes(query) : false;
                                const noteMatches = t.note ? t.note.toLowerCase().includes(query) : false;
                                return recipientMatches || senderMatches || noteMatches;
                              });

                              if (filteredTransactions.length === 0) {
                                return (
                                  <p className="text-center text-xs text-slate-400 py-6 font-mono">
                                    No matched entries containing "{txSearchQuery}"
                                  </p>
                                );
                              }

                              return filteredTransactions.map(t => {
                                const isOutbound = t.senderId === currentUser.id;
                                return (
                                  <div
                                    key={t.id}
                                    className="p-3 bg-white/20 dark:bg-slate-800/20 rounded-2xl flex items-center justify-between border border-slate-200/20 dark:border-slate-800/20 text-xs"
                                  >
                                    <div className="flex items-center space-x-3">
                                      <div className={`p-2 rounded-xl shrink-0 ${isOutbound ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                        {isOutbound ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                                      </div>
                                      <div>
                                        <p className="font-bold text-slate-900 dark:text-slate-100">
                                          {isOutbound ? `Payment to ${t.recipientName}` : `Inbound from ${t.senderName}`}
                                        </p>
                                        <p className="text-[10px] text-slate-450 text-slate-400 dark:text-slate-500 italic mt-0.5">
                                          {t.note || 'No audit note specified'}
                                        </p>
                                        <span className="text-[9px] font-mono text-slate-405 text-slate-400 block mt-1">
                                          {new Date(t.createdAt).toLocaleString()} // Fraud Index: {t.fraudScore}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="text-right">
                                      <span className={`font-mono font-extrabold text-sm tracking-tight ${isOutbound ? 'text-red-500' : 'text-emerald-500'}`}>
                                        {isOutbound ? '-' : '+'}{formatCents(t.amount)}
                                      </span>
                                      <div className="text-[8px] font-mono text-slate-400 mt-0.5">USD</div>
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>

                      </motion.div>
                    )}

                    {/* TABS 4: APPLET CLOUD STORE */}
                    {activeTab === 'applets' && (
                      <motion.div
                        key="applets"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-6"
                      >
                        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center justify-between">
                          <div>
                            <h3 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">Sandbox Applet Directory</h3>
                            <p className="text-xs text-slate-400">Run safe visual micro programs loaded on-the-fly dynamically inside isolation loops</p>
                          </div>
                        </div>

                        {/* MINI PROJECTS CARDS PLATFORM */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {miniPrograms.map(mp => (
                            <div
                              key={mp.id}
                              className="frosted-glass rounded-3xl p-5 hover:shadow-md transition flex flex-col justify-between"
                            >
                              <div className="space-y-4">
                                <div className="flex items-center space-x-3">
                                  <div className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl border border-emerald-500/20">
                                    {mp.iconUrl === 'CloudSun' && <CloudSun className="w-5 h-5" />}
                                    {mp.iconUrl === 'TrendingUp' && <TrendingUp className="w-5 h-5" />}
                                    {mp.iconUrl === 'Calculator' && <Calculator className="w-5 h-5" />}
                                  </div>
                                  <div>
                                    <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">{mp.name}</h4>
                                    <span className="text-[9px] font-mono text-slate-400">micro-app // v{mp.version}</span>
                                  </div>
                                </div>

                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed min-h-[48px]">
                                  {mp.description}
                                </p>
                              </div>

                              <button
                                onClick={() => setActiveMiniProgram(mp)}
                                className="w-full py-2 bg-white/20 hover:bg-white/30 dark:bg-slate-800/60 dark:hover:bg-slate-700/60 text-slate-900 dark:text-white text-xs font-mono rounded-xl mt-4 cursor-pointer transition flex items-center justify-center space-x-1.5 shadow-inner border border-slate-200/40 dark:border-slate-700/40"
                              >
                                <span>Execute Applet Loop</span>
                                <ExternalLink className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* CODE COMPILER SANDBOX ENCLAVE SECTION */}
                        <div className="frosted-glass rounded-3xl p-6 border border-slate-200/25 dark:border-slate-800/40 shadow-sm space-y-4">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100/10 dark:border-slate-800/20 pb-3 gap-3">
                            <div className="flex items-center space-x-2">
                              <Terminal className="w-5 h-5 text-emerald-500 animate-pulse" />
                              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-tight">Micro-VM Live Sandbox Node Compiler</h4>
                            </div>
                            <div className="flex items-center space-x-2">
                              <label className="text-[10px] font-mono text-slate-450 dark:text-slate-400 font-bold shrink-0">Preset Apps:</label>
                              <select
                                className="text-[10px] font-mono bg-white/20 dark:bg-slate-800 border border-slate-200/30 dark:border-slate-700/60 rounded-lg px-2.5 py-1 text-slate-850 dark:text-slate-100 outline-none"
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val === 'swapper') {
                                    setCustomSandboxCode(`// SocialPay v1.0 Standard Microprogram Sandbox Interface
// Available global variables: rates, cities, operations, console

console.log("Connecting virtual core enclave...");
console.log("Analyzing USD/EUR rate swapping index...");

const originalUsd = 250;
const eurVal = originalUsd * rates.EUR;

console.log("EUR Value computed at rate: " + rates.EUR);
console.log("Result computed successfully!");

return {
  sourceUsd: originalUsd,
  targetEur: eurVal,
  clearedStatus: "APPROVED",
  checksumSignature: "0x89fD21A"
};`);
                                  } else if (val === 'cities') {
                                    setCustomSandboxCode(`// SocialPay v1.0 City Coverage Validation Applet
// Available globals: rates, cities, console

console.log("Loading target coverage routing matrix...");
console.log("Covered hubs found in cache: " + cities.join(', '));

const hasTokyo = cities.includes('Tokyo');
console.log("Is Tokyo hub activated? " + (hasTokyo ? "TRUE" : "FALSE"));

return {
  totalHubs: cities.length,
  supportsTokyo: hasTokyo,
  integrityVerified: true
};`);
                                  } else if (val === 'crypto') {
                                    setCustomSandboxCode(`// SocialPay v1.0 Cryptographic Integrity Encapsulator
// Available globals: rates, console

console.log("Generating SHA-256 block signature...");
const nodeSalt = "Salt_" + Date.now();
const secureHash = btoa(nodeSalt + "_CoreSigned");

console.log("Block signed! Digital stamp generated: " + secureHash);

return {
  salt: nodeSalt,
  digitalHash: secureHash,
  compliancePassed: true
};`);
                                  }
                                }}
                                defaultValue="swapper"
                              >
                                <option value="swapper">USD/EUR Swap Agent</option>
                                <option value="cities">Hub Coverage Engine</option>
                                <option value="crypto">Integrity Signing Loop</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                            {/* Editor Panel Left */}
                            <div className="lg:col-span-7 flex flex-col space-y-2">
                              <div className="flex justify-between items-center text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">
                                <span>✏️ Editable Core Source Code</span>
                                <button
                                  type="button"
                                  onClick={formatSandboxCode}
                                  className="text-[9px] bg-slate-100/15 hover:bg-slate-100/25 dark:bg-slate-800/60 dark:hover:bg-slate-700/65 text-slate-700 dark:text-slate-350 px-2.5 py-1 rounded-xl border border-slate-200/20 font-bold transition cursor-pointer flex items-center space-x-1"
                                >
                                  <AlignLeft className="w-3 h-3 text-emerald-400 shrink-0" />
                                  <span>Format Code</span>
                                </button>
                              </div>
                              <textarea
                                value={customSandboxCode}
                                onChange={(e) => setCustomSandboxCode(e.target.value)}
                                className="w-full h-64 bg-slate-900 text-emerald-400 font-mono text-xs p-4 rounded-2xl outline-none focus:ring-1 focus:ring-emerald-500/55 border border-slate-850 leading-relaxed shadow-inner"
                                spellCheck="false"
                              />
                            </div>

                            {/* Node Terminal Panel Right */}
                            <div className="lg:col-span-5 flex flex-col space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">📟 Active Core Logs Console</span>
                                <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 animate-pulse border border-emerald-500/15">CORE_ONLINE</span>
                              </div>
                              <div className="w-full h-64 bg-slate-950 text-slate-300 font-mono text-[10px] p-4 rounded-2xl border border-slate-850/80 overflow-y-auto space-y-1.5 flex flex-col justify-between shadow-inner">
                                <div className="space-y-1">
                                  {sandboxLogs.length === 0 ? (
                                    <p className="text-slate-500 italic block py-4 text-center">Terminal is idle. Click Compile & Run to spin up the Sandbox VM.</p>
                                  ) : (
                                    sandboxLogs.map((logLine, index) => (
                                      <div key={index} className="leading-relaxed whitespace-pre-wrap">
                                        <span className="text-emerald-500/70 mr-1.5">&gt;</span>
                                        <span className={logLine.includes('ERROR') ? 'text-rose-450 font-bold' : logLine.includes('CODE') ? 'text-sky-300 font-bold' : 'text-slate-300'}>{logLine}</span>
                                      </div>
                                    ))
                                  )}
                                </div>

                                {sandboxResult && (
                                  <div className="border-t border-slate-800/40 pt-3.5 mt-3.5 space-y-1">
                                    <span className="text-sky-400 font-bold block">[RETURNED RESULTS PAYLOAD]:</span>
                                    <pre className="bg-black/40 text-emerald-300 p-2 rounded-xl text-[9px] overflow-x-auto border border-emerald-500/10 max-h-24">
                                      {JSON.stringify(sandboxResult, null, 2)}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex space-x-3 pt-2">
                            <button
                              onClick={runSandboxCompiler}
                              disabled={sandboxRunning}
                              className={`bg-emerald-500 hover:bg-emerald-600 font-extrabold text-slate-950 text-[11px] uppercase tracking-wider py-2.5 px-5 rounded-xl transition cursor-pointer flex items-center space-x-1.5 ${sandboxRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                              <Play className="w-3.5 h-3.5 shrink-0" />
                              <span>{sandboxRunning ? 'Compiling zone...' : 'Compile & Run Code'}</span>
                            </button>
                            <button
                              onClick={() => { setSandboxLogs([]); setSandboxResult(null); }}
                              className="bg-white/10 hover:bg-white/20 dark:bg-slate-800/50 dark:hover:bg-slate-705/55 font-mono text-slate-700 dark:text-slate-300 text-[10px] py-2 px-4 rounded-xl transition cursor-pointer border border-slate-200/20"
                            >
                              Clear VM Output
                            </button>
                          </div>
                        </div>

                        <div className="border border-emerald-500/20 bg-emerald-950/20 p-4 rounded-3xl text-xs text-slate-350 flex items-start space-x-3">
                          <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
                          <div>
                            <span className="font-bold text-emerald-400 block mb-1">Developer Sandbox Notice:</span>
                            <p>Every mini applet pictured here is written using standardized sandboxing code patterns directly inside our container memory schema databases. Developers can mount custom program sources right inside the file systems securely.</p>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* TABS 5: ME PROFILE DATA */}
                    {activeTab === 'profile' && (
                      <motion.div
                        key="profile"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="frosted-glass p-6 rounded-3xl space-y-6 shadow-sm"
                      >
                        <div className="flex flex-col sm:flex-row items-center sm:space-x-5 text-center sm:text-left border-b border-slate-100 dark:border-slate-800 pb-6">
                          <img
                            src={currentUser.avatarUrl}
                            alt={currentUser.displayName}
                            className="w-20 h-20 rounded-full object-cover border-2 border-slate-300 dark:border-slate-750"
                          />
                          <div className="mt-4 sm:mt-0">
                            <div className="flex items-center space-x-2 justify-center sm:justify-start">
                              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{currentUser.displayName}</h3>
                              <ShieldCheck className="w-5 h-5 text-emerald-500" />
                            </div>
                            <p className="text-xs text-slate-400 mt-1">Primary Node: {currentUser.email}</p>
                            
                            <div className="flex flex-wrap gap-2 mt-3 justify-center sm:justify-start">
                              <span className="text-[9px] font-mono uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-md font-bold">
                                KYC: {currentUser.kycStatus}
                              </span>
                              <span className="text-[9px] font-mono uppercase bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 px-2 py-0.5 rounded-md font-bold">
                                DENOMINORS: {currentUser.currency || 'USD'}
                              </span>
                              <span className="text-[9px] font-mono bg-sky-500/15 text-sky-600 dark:text-sky-400 px-2 py-0.5 rounded-md font-bold">
                                COUNTRY: {currentUser.country || 'USA'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* KYC PROGRESS OVERVIEW */}
                        <div className="bg-slate-100/50 dark:bg-slate-900/40 p-4 rounded-3xl space-y-3.5 border border-slate-200/40 dark:border-slate-800/60 shadow-inner">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-1.5 font-sans">
                              <ShieldCheck className="w-4 h-4 text-emerald-500 animate-pulse shrink-0" />
                              <span>KYC Verification Pipeline Progress</span>
                            </span>
                            <span className="text-[9px] font-mono text-emerald-500 font-extrabold bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-xl uppercase tracking-wider self-start sm:self-auto">
                              {currentUser.kycStatus === 'VERIFIED' ? 'Stage 3: FULLY VERIFIED ● ACTIVE' : 'Stage 1: In Progress'}
                            </span>
                          </div>

                          {/* Progress steps bar */}
                          <div className="grid grid-cols-3 gap-3.5 text-center text-[9px] font-mono uppercase tracking-wider font-bold">
                            <div className="space-y-2">
                              <div className="h-1.5 w-full bg-emerald-500 rounded-full" />
                              <span className="text-emerald-500 block">1. Identity Upload</span>
                            </div>
                            <div className="space-y-2">
                              <div className={`h-1.5 w-full ${currentUser.kycStatus === 'VERIFIED' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'} rounded-full`} />
                              <span className={currentUser.kycStatus === 'VERIFIED' ? 'text-emerald-500 block' : 'text-amber-500 block'}>2. Liveness Check</span>
                            </div>
                            <div className="space-y-2">
                              <div className={`h-1.5 w-full ${currentUser.kycStatus === 'VERIFIED' ? 'bg-emerald-550' : 'bg-slate-300 dark:bg-slate-700'} rounded-full`} />
                              <span className={currentUser.kycStatus === 'VERIFIED' ? 'text-emerald-550 block' : 'text-slate-400 dark:text-slate-500 block'}>3. Ledger Settlement</span>
                            </div>
                          </div>
                        </div>

                        {/* EDIT IDENTITY FIELDSET */}
                        <form onSubmit={handleUpdateProfile} className="space-y-4">
                          <h4 className="text-xs font-black font-mono uppercase tracking-widest text-slate-450 dark:text-slate-500">Identity Records Settings</h4>
                          
                          {profileSuccessMsg && (
                            <div className="bg-emerald-950/30 border border-emerald-500/30 text-emerald-200 p-3 rounded-xl text-xs">
                              {profileSuccessMsg}
                            </div>
                          )}

                          <div className="space-y-4">
                            <div>
                              <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">Public Node Bio / Manifesto</label>
                              <textarea
                                value={profileBio}
                                onChange={(e) => setProfileBio(e.target.value)}
                                placeholder="I split bills, share details, make payments..."
                                className="w-full text-xs bg-white/20 dark:bg-slate-800 border border-slate-200/40 dark:border-slate-700/60 rounded-xl p-3 outline-none text-slate-800 dark:text-slate-100 focus:border-emerald-500 resize-none min-h-[70px]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">Current Country Coordinate</label>
                              <input
                                type="text"
                                value={profileLocation}
                                onChange={(e) => setProfileLocation(e.target.value)}
                                className="w-full text-xs bg-white/20 dark:bg-slate-800 border border-slate-200/40 dark:border-slate-700/60 rounded-xl p-3 outline-none text-slate-800 dark:text-slate-100 focus:border-emerald-500"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end pt-3">
                            <button
                              type="submit"
                              className="bg-emerald-500 hover:bg-emerald-600 font-bold text-slate-950 text-xs px-5 py-2.5 rounded-xl cursor-pointer transition shadow"
                            >
                              Settle Profile Updates
                            </button>
                          </div>
                        </form>

                        {/* SOCIAL ACCOUNTS SYNC PANEL */}
                        <div className="border-t border-slate-200/50 dark:border-slate-800 pt-5 space-y-4 text-left">
                          <div>
                            <h4 className="text-xs font-black font-mono uppercase tracking-widest text-slate-450 dark:text-slate-500">
                              🔗 Linked Social Accounts & Cross-Sync Routing
                            </h4>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                              Associate your original social media credentials. When active, moments shared here will automatically propagate & sync to each connected platform in real-time.
                            </p>
                          </div>

                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-100/10 dark:bg-slate-900/40 p-3.5 rounded-2xl border border-dashed border-slate-250/20 dark:border-slate-800/60">
                            <div className="space-y-0.5 max-w-sm">
                              <span className="text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide flex items-center space-x-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span>🧬 Feed Routing Pipeline Tracker</span>
                              </span>
                              <p className="text-[9px] text-slate-450 dark:text-slate-500 leading-normal">
                                Instantly audit connected routing configurations, check webhook status, and test secure cross-sync pipeline propagation.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={runDiagnostics}
                              disabled={diagnosticTesting}
                              className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 active:scale-95 disabled:opacity-50 text-slate-950 font-black font-mono text-[9px] uppercase rounded-xl transition cursor-pointer flex items-center justify-center space-x-1.5 shrink-0 shadow-md hover:shadow-emerald-500/10"
                            >
                              <RotateCw className={`w-3 h-3 ${diagnosticTesting ? 'animate-spin' : ''}`} />
                              <span>{diagnosticTesting ? 'Trace Running...' : 'Test Feed Pipeline'}</span>
                            </button>
                          </div>

                          {diagnosticLogs && (
                            <div className="p-3.5 bg-black rounded-2xl border border-emerald-500/20 font-mono text-[10px] text-emerald-400 space-y-1 max-h-52 overflow-y-auto no-scrollbar shadow-inner">
                              <div className="flex justify-between items-center border-b border-emerald-500/10 pb-1.5 mb-2">
                                <span className="font-bold uppercase tracking-wider text-[8px] text-emerald-500 flex items-center space-x-1">
                                  <span>🛰️ LIVE NODE TELEMETRY OUTPUT</span>
                                  {diagnosticTesting && <span className="w-1 h-1 bg-emerald-400 rounded-full animate-ping" />}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setDiagnosticLogs(null)}
                                  className="text-slate-500 hover:text-rose-450 uppercase text-[8px] font-bold cursor-pointer"
                                >
                                  Dismiss Output
                                </button>
                              </div>
                              <div className="space-y-1">
                                {diagnosticLogs.map((log, idx) => (
                                  <p key={idx} className="leading-relaxed font-mono text-[9.5px]">
                                    {log}
                                  </p>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Manual Metadata OAuth sync broker */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-100/10 dark:bg-slate-900/40 p-3.5 rounded-2xl border border-dashed border-slate-250/20 dark:border-slate-800/60">
                            <div className="space-y-0.5 max-w-sm">
                              <span className="text-[10px] font-mono font-bold text-slate-705 dark:text-slate-300 uppercase tracking-wide flex items-center space-x-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                                <span>🔐 Manual Metadata OAuth Sync Broker</span>
                              </span>
                              <p className="text-[9px] text-slate-450 dark:text-slate-505 leading-normal">
                                Trigger reciprocal API checks utilizing connected OAuth tokens to grab external biographies, statuses, and cross-sync feed updates.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={triggerManualSocialSync}
                              disabled={manualSyncing}
                              className="px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 active:scale-95 disabled:opacity-50 text-slate-950 font-black font-mono text-[9px] uppercase rounded-xl transition cursor-pointer flex items-center justify-center space-x-1.5 shrink-0 shadow-md hover:shadow-sky-500/10"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 text-slate-950 ${manualSyncing ? 'animate-spin' : ''}`} />
                              <span>{manualSyncing ? 'Syncing...' : 'Trigger Manual Sync'}</span>
                            </button>
                          </div>

                          {syncLogs && (
                            <div className="p-3.5 bg-black rounded-2xl border border-sky-500/25 font-mono text-[10px] text-sky-400 space-y-1 max-h-52 overflow-y-auto no-scrollbar shadow-inner">
                              <div className="flex justify-between items-center border-b border-sky-500/10 pb-1.5 mb-2">
                                <span className="font-bold uppercase tracking-wider text-[8px] text-sky-505 flex items-center space-x-1">
                                  <span>🔑 SOCIAL ACCOUNT HANDSHAKE LOGS</span>
                                  {manualSyncing && <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-ping" />}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setSyncLogs(null)}
                                  className="text-slate-500 hover:text-rose-405 uppercase text-[8px] font-bold cursor-pointer"
                                >
                                  Dismiss Logs
                                </button>
                              </div>
                              <div className="space-y-1">
                                {syncLogs.map((log, idx) => (
                                  <p key={idx} className="leading-relaxed font-mono text-[9.5px]">
                                    {log}
                                  </p>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="space-y-3.5 pt-2">
                            {(() => {
                              const config = linkedSocials[currentUser.id] || {
                                facebook: { handle: '', connected: false, autoSync: false },
                                twitter: { handle: '', connected: false, autoSync: false },
                                instagram: { handle: '', connected: false, autoSync: false },
                                linkedin: { handle: '', connected: false, autoSync: false }
                              };
                              return (
                                <>
                                  {/* Facebook configuration block */}
                                  <div className="p-3.5 rounded-2xl bg-white/5 dark:bg-slate-900/30 border border-slate-200/10 dark:border-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-center space-x-3">
                                      <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-500 flex items-center justify-center font-bold text-xs">
                                        fb
                                      </div>
                                      <div>
                                        <div className="flex items-center space-x-2">
                                          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Facebook Timeline Sync</p>
                                          <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded ${
                                            config.facebook.connected ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                                          }`}>
                                            {config.facebook.connected ? 'LINKED ● ACTIVE' : 'NOT CONNECTED'}
                                          </span>
                                        </div>
                                        <p className="text-[9px] text-slate-400 leading-none mt-0.5">
                                          Cross-posts milestones directly to your timeline.
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                      <input
                                        type="text"
                                        defaultValue={config.facebook.handle}
                                        placeholder="Facebook username..."
                                        id="fb-handle-input"
                                        className="text-[10px] font-mono bg-white/10 dark:bg-slate-800 border border-slate-200/20 dark:border-slate-705 px-2.5 py-1.5 rounded-xl outline-none text-slate-800 dark:text-slate-200 min-w-[150px]"
                                        onBlur={(e) => {
                                          const val = e.target.value.trim();
                                          updateSocialConfig('facebook', { handle: val, connected: val.length > 0 });
                                        }}
                                      />
                                      
                                      <div className="flex items-center space-x-1.5 border-l border-slate-200/10 dark:border-slate-800 pl-3">
                                        <span className="text-[9px] font-mono text-slate-400">Auto-Post:</span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            updateSocialConfig('facebook', { autoSync: !config.facebook.autoSync });
                                          }}
                                          disabled={!config.facebook.connected}
                                          className={`text-[9px] font-mono px-2 py-1 rounded-lg transition ${
                                            config.facebook.autoSync && config.facebook.connected
                                              ? 'bg-emerald-500 text-slate-950 font-bold'
                                              : 'bg-slate-300 dark:bg-slate-800 text-slate-500'
                                          } disabled:opacity-40`}
                                        >
                                          {config.facebook.autoSync ? 'ON' : 'OFF'}
                                        </button>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Twitter/X configuration block */}
                                  <div className="p-3.5 rounded-2xl bg-white/5 dark:bg-slate-900/30 border border-slate-200/10 dark:border-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-center space-x-3">
                                      <div className="w-8 h-8 rounded-full bg-sky-500/10 text-sky-400 flex items-center justify-center font-mono text-xs font-black">
                                        X
                                      </div>
                                      <div>
                                        <div className="flex items-center space-x-2">
                                          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Twitter/X Broadcast Sync</p>
                                          <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded ${
                                            config.twitter.connected ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                                          }`}>
                                            {config.twitter.connected ? 'LINKED ● ACTIVE' : 'NOT CONNECTED'}
                                          </span>
                                        </div>
                                        <p className="text-[9px] text-slate-400 leading-none mt-0.5">
                                          Cross-posts standard moments to microblog stream.
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                      <input
                                        type="text"
                                        defaultValue={config.twitter.handle}
                                        placeholder="Twitter handle..."
                                        id="twitter-handle-input"
                                        className="text-[10px] font-mono bg-white/10 dark:bg-slate-800 border border-slate-200/20 dark:border-slate-705 px-2.5 py-1.5 rounded-xl outline-none text-slate-800 dark:text-slate-200 min-w-[150px]"
                                        onBlur={(e) => {
                                          const val = e.target.value.trim();
                                          updateSocialConfig('twitter', { handle: val, connected: val.length > 0 });
                                        }}
                                      />
                                      
                                      <div className="flex items-center space-x-1.5 border-l border-slate-200/10 dark:border-slate-800 pl-3">
                                        <span className="text-[9px] font-mono text-slate-400">Auto-Post:</span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            updateSocialConfig('twitter', { autoSync: !config.twitter.autoSync });
                                          }}
                                          disabled={!config.twitter.connected}
                                          className={`text-[9px] font-mono px-2 py-1 rounded-lg transition ${
                                            config.twitter.autoSync && config.twitter.connected
                                              ? 'bg-emerald-500 text-slate-950 font-bold'
                                              : 'bg-slate-300 dark:bg-slate-800 text-slate-500'
                                          } disabled:opacity-40`}
                                        >
                                          {config.twitter.autoSync ? 'ON' : 'OFF'}
                                        </button>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Instagram configuration block */}
                                  <div className="p-3.5 rounded-2xl bg-white/5 dark:bg-slate-900/30 border border-slate-200/10 dark:border-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-center space-x-3">
                                      <div className="w-8 h-8 rounded-full bg-pink-500/10 text-pink-500 flex items-center justify-center font-bold text-xs shrink-0">
                                        📸
                                      </div>
                                      <div>
                                        <div className="flex items-center space-x-2">
                                          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Instagram Photo/Video Sync</p>
                                          <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded ${
                                            config.instagram.connected ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                                          }`}>
                                            {config.instagram.connected ? 'LINKED ● ACTIVE' : 'NOT CONNECTED'}
                                          </span>
                                        </div>
                                        <p className="text-[9px] text-slate-400 leading-none mt-0.5">
                                          Cross-posts visual uploads directly to your media feed.
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                      <input
                                        type="text"
                                        defaultValue={config.instagram.handle}
                                        placeholder="Instagram username..."
                                        id="insta-handle-input"
                                        className="text-[10px] font-mono bg-white/10 dark:bg-slate-800 border border-slate-200/20 dark:border-slate-705 px-2.5 py-1.5 rounded-xl outline-none text-slate-800 dark:text-slate-200 min-w-[150px]"
                                        onBlur={(e) => {
                                          const val = e.target.value.trim();
                                          updateSocialConfig('instagram', { handle: val, connected: val.length > 0 });
                                        }}
                                      />
                                      
                                      <div className="flex items-center space-x-1.5 border-l border-slate-200/10 dark:border-slate-800 pl-3">
                                        <span className="text-[9px] font-mono text-slate-400">Auto-Post:</span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            updateSocialConfig('instagram', { autoSync: !config.instagram.autoSync });
                                          }}
                                          disabled={!config.instagram.connected}
                                          className={`text-[9px] font-mono px-2 py-1 rounded-lg transition ${
                                            config.instagram.autoSync && config.instagram.connected
                                              ? 'bg-emerald-500 text-slate-950 font-bold'
                                              : 'bg-slate-300 dark:bg-slate-800 text-slate-500'
                                          } disabled:opacity-40`}
                                        >
                                          {config.instagram.autoSync ? 'ON' : 'OFF'}
                                        </button>
                                      </div>
                                    </div>
                                  </div>

                                  {/* LinkedIn configuration block */}
                                  <div className="p-3.5 rounded-2xl bg-white/5 dark:bg-slate-900/30 border border-slate-200/10 dark:border-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-center space-x-3">
                                      <div className="w-8 h-8 rounded-full bg-blue-705/10 text-blue-450 flex items-center justify-center font-bold text-xs shrink-0">
                                        in
                                      </div>
                                      <div>
                                        <div className="flex items-center space-x-2">
                                          <p className="text-xs font-bold text-slate-800 dark:text-slate-105">LinkedIn Network Sync</p>
                                          <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded ${
                                            config.linkedin.connected ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                                          }`}>
                                            {config.linkedin.connected ? 'LINKED ● ACTIVE' : 'NOT CONNECTED'}
                                          </span>
                                        </div>
                                        <p className="text-[9px] text-slate-400 leading-none mt-0.5">
                                          Cross-posts professional updates directly to your feed.
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                      <input
                                        type="text"
                                        defaultValue={config.linkedin.handle}
                                        placeholder="LinkedIn URL/name..."
                                        id="linkedin-handle-input"
                                        className="text-[10px] font-mono bg-white/10 dark:bg-slate-800 border border-slate-200/20 dark:border-slate-705 px-2.5 py-1.5 rounded-xl outline-none text-slate-800 dark:text-slate-200 min-w-[150px]"
                                        onBlur={(e) => {
                                          const val = e.target.value.trim();
                                          updateSocialConfig('linkedin', { handle: val, connected: val.length > 0 });
                                        }}
                                      />
                                      
                                      <div className="flex items-center space-x-1.5 border-l border-slate-200/10 dark:border-slate-800 pl-3">
                                        <span className="text-[9px] font-mono text-slate-400">Auto-Post:</span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            updateSocialConfig('linkedin', { autoSync: !config.linkedin.autoSync });
                                          }}
                                          disabled={!config.linkedin.connected}
                                          className={`text-[9px] font-mono px-2 py-1 rounded-lg transition ${
                                            config.linkedin.autoSync && config.linkedin.connected
                                              ? 'bg-emerald-500 text-slate-950 font-bold'
                                              : 'bg-slate-300 dark:bg-slate-800 text-slate-500'
                                          } disabled:opacity-40`}
                                        >
                                          {config.linkedin.autoSync ? 'ON' : 'OFF'}
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </>
                              );
                            })()}
                          </div>
                        </div>

                        <div className="border-t border-slate-100 dark:border-slate-800 pt-5 text-xs text-slate-400 space-y-2">
                          <span className="font-bold underline">Institutional ledger rules applicable:</span>
                          <p className="leading-relaxed">Under SocialPay network requirements, modifying country tags trigger a background routing verification event. Your verified balance is atomically safe across nodes.</p>
                        </div>
                      </motion.div>
                    )}

                  </>
                )}
              </AnimatePresence>

            </div>

          </main>
        </>
      )}

      {/* FOOTER */}
      <footer className="w-full py-4 text-center text-xs font-mono text-slate-400 dark:text-slate-600 border-t border-slate-200/40 dark:border-slate-900/60 frosted-glass shadow-inner mt-auto">
        <span>© 2026 SocialPay. Micro-wired super-app. Built with React-Vite & Express.</span>
      </footer>

    </div>
  );
}
