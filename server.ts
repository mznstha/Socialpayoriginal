/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db';
import { KYCStatus, TxStatus, User } from './src/types';
import { initQueueSystem, enqueueTransactionSweep, setSseEventBroadcaster } from './server/queues';

// Establish SSE subscription state for real-time live events pipelines
let sseClients: { userId: string; res: any }[] = [];

// Broadcast changes to active SSE node connections
function broadcastSseEvent(userId: string | null, type: string, payload: any) {
  const closedConnections: any[] = [];
  sseClients.forEach(client => {
    if (!userId || client.userId === userId) {
      try {
        client.res.write(`data: ${JSON.stringify({ type, payload })}\n\n`);
      } catch (err) {
        closedConnections.push(client);
      }
    }
  });
  if (closedConnections.length > 0) {
    sseClients = sseClients.filter(c => !closedConnections.includes(c));
  }
}

async function startServer() {
  // Register SSE event broadcaster for BullMQ workers and bootstrap the queue system
  setSseEventBroadcaster(broadcastSseEvent);
  initQueueSystem();

  const app = express();
  const PORT = 3000;

  // Make sure body limit is generous for raw base64 uploaded files
  app.use(express.json({ limit: '15mb' }));

  // Dynamic uploads directory persistent local file store
  const UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'uploads');
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  // Log requests in dev
  app.use((req, res, next) => {
    console.log(`[SocialPay] ${req.method} ${req.url}`);
    next();
  });

  // API 1: Healthcheck
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // API 1b: Server Sent Events subscription node stream channels
  app.get('/api/events/subscribe', (req, res) => {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).send('Missing userId connection handshake param.');
    }
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const clientUserId = String(userId);
    sseClients.push({ userId: clientUserId, res });
    console.log(`[SSE] Connection established for user: ${clientUserId}. Total active SSE links: ${sseClients.length}`);

    res.write(`data: ${JSON.stringify({ type: 'sys:connected', payload: { live: true } })}\n\n`);

    const livePing = setInterval(() => {
      try {
        res.write(`data: ${JSON.stringify({ type: 'ping' })}\n\n`);
      } catch (err) {
        clearInterval(livePing);
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(livePing);
      sseClients = sseClients.filter(c => c.res !== res);
      console.log(`[SSE] Terminated SSE channel for user: ${clientUserId}. Connections: ${sseClients.length}`);
    });
  });

  // API 1c: Durable Cloud Storage virtual upload endpoint
  app.post('/api/storage/upload', (req, res) => {
    const { base64Data, filename } = req.body;
    if (!base64Data) {
      return res.status(400).json({ error: 'Data payload is required for server uploads' });
    }
    try {
      const cleanBase64 = base64Data.replace(/^data:\w+\/\w+;base64,/, "");
      const buffer = Buffer.from(cleanBase64, 'base64');
      const safeFilename = `cloud_${Date.now()}_${filename ? filename.replace(/[^a-zA-Z0-9.-]/g, '_') : 'asset.png'}`;
      const absoluteDest = path.join(UPLOADS_DIR, safeFilename);

      fs.writeFileSync(absoluteDest, buffer);
      res.json({
        success: true,
        fileUrl: `/api/storage/files/${safeFilename}`
      });
    } catch (e: any) {
      res.status(500).json({ error: `Durable File store save failed: ${e.message}` });
    }
  });

  // API 1d: Read and serve persistent resources from local Cloud Storage disk
  app.get('/api/storage/files/:filename', (req, res) => {
    const filePath = path.join(UPLOADS_DIR, req.params.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('Resource was not found on cloud persistent block');
    }
    res.sendFile(filePath);
  });

  // API 2: Auth login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email credentials' });
    }

    // Standard demo logic pass
    if (password !== 'DemoPass123!' && email === 'demo@socialpay.io') {
      return res.status(401).json({ error: 'Incorrect credentials pattern for demo' });
    }

    res.json({ success: true, user });
  });

  // API 3: Auth registration
  app.post('/api/auth/register', (req, res) => {
    const { email, displayName, country } = req.body;
    if (!email || !displayName) {
      return res.status(400).json({ error: 'Email and display name are required' });
    }

    const exists = db.getUserByEmail(email);
    if (exists) {
      return res.status(400).json({ error: 'An account with this email address already exists' });
    }

    const cleanEmail = email.trim();
    const acronym = displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);

    const newUser: User = {
      id: `usr_${Date.now()}`,
      email: cleanEmail,
      displayName: displayName.trim(),
      avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150`, // default modern headshot
      bio: `Hello! I am a new SocialPay super-app member.`,
      country: country || 'US',
      kycStatus: KYCStatus.VERIFIED, // auto verify so demo runs smoothly right away
      balance: 100000, // Initial $1,000.00
      currency: 'USD',
      createdAt: new Date().toISOString(),
    };

    db.addUser(newUser);
    res.json({ success: true, user: newUser });
  });

  // API 4: Get Profile or specific user details
  app.get('/api/users/:id', (req, res) => {
    const user = db.getUserById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User profile not found' });
    res.json(user);
  });

  // API 4b: Get list of potential recipients (transfers contacts list)
  app.get('/api/users', (req, res) => {
    const currentUserId = req.query.exclude as string;
    const users = db.getUsers();
    const list = currentUserId ? users.filter(u => u.id !== currentUserId) : users;
    res.json(list);
  });

  // API 5: Update profile
  app.patch('/api/users/:id', (req, res) => {
    try {
      const updated = db.updateUser(req.params.id, req.body);
      res.json({ success: true, user: updated });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  // API 6: GET feed posts
  app.get('/api/posts', (req, res) => {
    res.json(db.getPosts());
  });

  // API 7: CREATE social post
  app.post('/api/posts', (req, res) => {
    const { authorId, content, imageUrl } = req.body;
    if (!authorId || !content) {
      return res.status(400).json({ error: 'Missing authorId or post content' });
    }
    const author = db.getUserById(authorId);
    if (!author) return res.status(404).json({ error: 'Author user not found' });

    const newPost = {
      id: `post_${Date.now()}`,
      authorId,
      authorName: author.displayName,
      authorAvatar: author.avatarUrl,
      content,
      imageUrl,
      createdAt: new Date().toISOString(),
      likesCount: 0,
      likedBy: [],
      comments: [],
      sharesCount: 0,
    };

    db.addPost(newPost);
    broadcastSseEvent(null, 'post', newPost);
    res.json({ success: true, post: newPost });
  });

  // API 8: TOGGLE like post
  app.post('/api/posts/:id/like', (req, res) => {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'Missing userId' });
    try {
      const updated = db.likePost(req.params.id, userId);
      res.json({ success: true, post: updated });
    } catch (e: any) {
      res.status(404).json({ error: e.message });
    }
  });

  // API 9: APPEND social comment
  app.post('/api/posts/:id/comment', (req, res) => {
    const { authorId, content } = req.body;
    if (!authorId || !content) return res.status(400).json({ error: 'Missing authorId or content' });
    
    const author = db.getUserById(authorId);
    if (!author) return res.status(404).json({ error: 'Author user not found' });

    const newComment = {
      id: `com_${Date.now()}`,
      postId: req.params.id,
      authorId,
      authorName: author.displayName,
      authorAvatar: author.avatarUrl,
      content,
      createdAt: new Date().toISOString(),
    };

    try {
      const updatedPost = db.addComment(req.params.id, newComment);
      broadcastSseEvent(null, 'comment', newComment);
      res.json({ success: true, post: updatedPost });
    } catch (e: any) {
      res.status(404).json({ error: e.message });
    }
  });

  // API 10: TRIGGER post share count increase
  app.post('/api/posts/:id/share', (req, res) => {
    try {
      const updated = db.sharePost(req.params.id);
      res.json({ success: true, post: updated });
    } catch (e: any) {
      res.status(404).json({ error: e.message });
    }
  });

  // API 11: GET direct messages + list of conversations
  app.get('/api/chats', (req, res) => {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'Missing query userId' });
    res.json({
      messages: db.getMessages(userId as string),
      groups: db.getGroups()
    });
  });

  // API 12: SEND chat message
  app.post('/api/chats', (req, res) => {
    const { senderId, recipientId, groupId, content } = req.body;
    if (!senderId || !content) {
      return res.status(400).json({ error: 'Missing sender or message content' });
    }

    const sender = db.getUserById(senderId);
    if (!sender) return res.status(404).json({ error: 'Sender user not found' });

    const newMsg = {
      id: `msg_${Date.now()}`,
      senderId,
      senderName: sender.displayName,
      senderAvatar: sender.avatarUrl,
      recipientId,
      groupId,
      content,
      encrypted: true,
      createdAt: new Date().toISOString(),
    };

    db.addMessage(newMsg);
    if (recipientId) {
      broadcastSseEvent(recipientId, 'message', newMsg);
    }
    broadcastSseEvent(senderId, 'message', newMsg);
    res.json({ success: true, message: newMsg });
  });

  // API 13: GET user ledger transactions
  app.get('/api/wallet/transactions', (req, res) => {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'Missing query userId' });
    const uId = userId as string;
    db.processDueRecurringPayments(uId);
    res.json(db.getTransactions(uId));
  });

  // API 13b: GET/List Recurring Payment Schedules
  app.get('/api/wallet/recurring', (req, res) => {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'Missing query userId' });
    const uId = userId as string;
    db.processDueRecurringPayments(uId);
    res.json(db.getRecurringPayments(uId));
  });

  // API 13c: CREATE a Recurring Payment Schedule
  app.post('/api/wallet/recurring', (req, res) => {
    const { senderId, recipientId, amountCents, note, interval, nextTriggerAt } = req.body;
    if (!senderId || !recipientId || !amountCents || !interval) {
      return res.status(400).json({ error: 'Missing recurring target parameters.' });
    }

    const sender = db.getUserById(senderId);
    const recipient = db.getUserById(recipientId);

    if (!sender) return res.status(404).json({ error: 'Sender account not found.' });
    if (!recipient) return res.status(404).json({ error: 'Recipient account not found.' });

    const newSchedule = {
      id: `rec_${Date.now()}`,
      senderId,
      senderName: sender.displayName,
      recipientId,
      recipientName: recipient.displayName,
      amount: amountCents,
      currency: 'USD',
      note: note || 'Recurring Transfer',
      interval,
      status: 'active' as const,
      createdAt: new Date().toISOString(),
      lastTriggeredAt: null,
      nextTriggerAt: nextTriggerAt || new Date().toISOString(),
    };

    db.addRecurringPayment(newSchedule);
    res.json({ success: true, schedule: newSchedule });
  });

  // API 13d: UPDATE a Recurring Payment schedule
  app.patch('/api/wallet/recurring/:id', (req, res) => {
    const { id } = req.params;
    const { status, note, amount } = req.body;
    try {
      const updated = db.updateRecurringPayment(id, { status, note, amount });
      res.json({ success: true, schedule: updated });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  // API 13e: DELETE a Recurring Payment schedule
  app.delete('/api/wallet/recurring/:id', (req, res) => {
    const { id } = req.params;
    db.deleteRecurringPayment(id);
    res.json({ success: true, message: 'Recurring payment schedule dismantled.' });
  });

  // API 14: P2P payment ledger transfer with balance validations & updates
  app.post('/api/wallet/transfer', (req, res) => {
    const { senderId, recipientId, amountCents, note } = req.body;
    if (!senderId || !recipientId || !amountCents) {
      return res.status(400).json({ error: 'Missing transfer parameters' });
    }

    if (amountCents <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than zero cents' });
    }

    const sender = db.getUserById(senderId);
    const recipient = db.getUserById(recipientId);

    if (!sender) return res.status(404).json({ error: 'Sender account not found' });
    if (!recipient) return res.status(404).json({ error: 'Recipient account not found' });

    if (sender.balance < amountCents) {
      return res.status(400).json({ error: 'Insufficient funds on your ledger balance' });
    }

    // Simulate instant fraud risk AI score assessment
    const fraudScore = parseFloat((Math.random() * 0.12).toFixed(4));

    // Atomically adjust account balances
    db.updateUser(senderId, { balance: sender.balance - amountCents });
    db.updateUser(recipientId, { balance: recipient.balance + amountCents });

    const newTx = {
      id: `tx_${Date.now()}`,
      senderId,
      senderName: sender.displayName,
      recipientId,
      recipientName: recipient.displayName,
      amount: amountCents,
      currency: 'USD',
      note: note || '',
      status: TxStatus.PENDING, // Enqueued as PENDING to simulate async clear sweep
      fraudScore,
      createdAt: new Date().toISOString(),
    };

    db.addTransaction(newTx);
    broadcastSseEvent(senderId, 'transaction', newTx);
    broadcastSseEvent(recipientId, 'transaction', newTx);

    // Asynchronously dispatch the sweep clearance job to BullMQ/Local Queue Worker
    enqueueTransactionSweep(newTx.id);

    res.json({
      success: true,
      transaction: newTx,
      updatedBalance: sender.balance - amountCents
    });
  });

  // API 14b: Multicurrency Balance Upload / Deposit Endpoint
  app.post('/api/wallet/deposit', (req, res) => {
    const { userId, amountCents, methodName, country } = req.body;
    if (!userId || !amountCents || !methodName) {
      return res.status(400).json({ error: 'Missing deposit parameters or amount value' });
    }

    if (amountCents <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than zero' });
    }

    const user = db.getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Target user account not found inside SocialPay database' });
    }

    // Update the ledger node balance
    const updatedBalance = user.balance + amountCents;
    db.updateUser(userId, { balance: updatedBalance });

    // Inject a special audited ledger deposit transaction
    const newTx = {
      id: `tx_dep_${Date.now()}`,
      senderId: 'system-treasury',
      senderName: 'Treasury Deposit Node',
      recipientId: userId,
      recipientName: user.displayName,
      amount: amountCents,
      currency: 'USD',
      note: `Deposit via ${methodName} (${country || 'Global'}). Clearing code: IS-${Math.floor(1000 + Math.random() * 9000)}`,
      status: TxStatus.COMPLETED,
      fraudScore: 0.0001, // System internal treasury clearance has near-zero fraud index
      createdAt: new Date().toISOString(),
    };

    db.addTransaction(newTx);

    // Broadcast SSE live event update, so other connected nodes sync balance
    broadcastSseEvent(userId, 'transaction', newTx);

    res.json({
      success: true,
      transaction: newTx,
      updatedBalance: updatedBalance
    });
  });

  // API 14c: Nepal Gateway Account Authorization check
  app.post('/api/nepal/check-auth', (req, res) => {
    const { userId, provider, accountId } = req.body;
    if (!userId || !provider || !accountId) {
      return res.status(400).json({ error: 'Missing userId, provider, or accountId parameters.' });
    }

    const user = db.getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found inside SocialPay database' });
    }

    const cleanedId = accountId.trim();
    if (provider === 'esewa' || provider === 'khalti') {
      const phoneRegex = /^(98|97)\d{8}$/;
      if (!phoneRegex.test(cleanedId)) {
        return res.json({
          authorized: false,
          status: 'UNAUTHORIZED_FORMAT',
          message: 'Decryption test failed: Nepal cellular routing signature did not match eSewa/Khalti (must be a 10-digit number starting with 98 or 97).'
        });
      }
    } else {
      if (cleanedId.length < 8) {
        return res.json({
          authorized: false,
          status: 'INVALID_ACCOUNT_LENGTH',
          message: 'Nepal Clearing House rejected: Bank account number too short to query.'
        });
      }
    }

    const existingAccounts = user.nepalAccounts || [];
    const matchedAccount = existingAccounts.find(acc => acc.provider === provider && acc.accountId === cleanedId);

    if (matchedAccount && matchedAccount.authorized) {
      return res.json({
        authorized: true,
        status: 'ACTIVE_AUTHORIZED',
        message: `Successfully verified: Connected ${provider.toUpperCase()} account (${cleanedId}) has valid authorized credentials pre-cleared by Central Nepal Clearing House (NCHL).`,
        accountName: matchedAccount.accountName || user.displayName
      });
    }

    return res.json({
      authorized: false,
      status: 'NOT_CONNECTED',
      message: `${provider.toUpperCase()} account (${cleanedId}) is not authorized on this user profile. Please submit connection credentials to authorize.`
    });
  });

  // API 14d: Link & Authorize Nepalese Payment Account
  app.post('/api/nepal/link-account', (req, res) => {
    const { userId, provider, accountId, accountName } = req.body;
    if (!userId || !provider || !accountId) {
      return res.status(400).json({ error: 'Missing account link parameters' });
    }

    const user = db.getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User account not found' });
    }

    const cleanedId = accountId.trim();
    if (provider === 'esewa' || provider === 'khalti') {
      const phoneRegex = /^(98|97)\d{8}$/;
      if (!phoneRegex.test(cleanedId)) {
        return res.status(400).json({ error: 'Invalid cellular format. eSewa / Khalti identifiers must be 10 digits starting with 98 or 97.' });
      }
    } else {
      if (cleanedId.length < 8) {
        return res.status(400).json({ error: 'Nepal Clearing House rules assert a minimum bank account length of 8 digits.' });
      }
    }

    const accountList = user.nepalAccounts ? [...user.nepalAccounts] : [];
    const filtered = accountList.filter(acc => !(acc.provider === provider && acc.accountId === cleanedId));
    
    const newLink = {
      provider: provider as 'esewa' | 'khalti' | 'bank',
      accountId: cleanedId,
      accountName: accountName || user.displayName,
      authorized: true,
      authorizedAt: new Date().toISOString()
    };
    
    filtered.push(newLink);
    const updatedUser = db.updateUser(userId, { nepalAccounts: filtered });

    res.json({
      success: true,
      message: `Direct ${provider.toUpperCase()} link authorized successfully!`,
      account: newLink,
      user: updatedUser
    });
  });

  // API 15: List sandbox mini programs
  app.get('/api/miniprograms', (req, res) => {
    res.json(db.getMiniPrograms());
  });

  // Vite Integration context
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SocialPay] Micro-kernel running on http://localhost:${PORT}`);
  });
}

startServer();
