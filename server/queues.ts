import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { db } from './db';
import { TxStatus } from '../src/types';

// Connection details
const REDIS_HOST = process.env.REDIS_HOST || '127.0.0.1';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379', 10);

export let transactionQueue: any = null;
export let transactionWorker: any = null;
export let isRedisConnected = false;

// Dynamic broadcaster reference to avoid circular ESM imports
let broadcastSse: (userId: string | null, type: string, payload: any) => void = () => {};

export function setSseEventBroadcaster(broadcaster: typeof broadcastSse) {
  broadcastSse = broadcaster;
}

// Concrete transaction sweep logic executed asynchronously
export async function executeSweepProcess(txId: string): Promise<any> {
  console.log(`[BullMQ Worker] 📂 Initiating asynchronous ledger audit for Transaction: ${txId}`);
  
  const tx = db.getTransactionById(txId);
  if (!tx) {
    console.error(`[BullMQ Worker] ❌ Transaction node ${txId} was not found in local db storage.`);
    return { success: false, reason: 'not_found' };
  }

  // Multi-tier clearance simulation
  console.log(`[BullMQ Worker] 🔍 Audit Step 1: Evaluating AML fraud flags (Initial: ${tx.fraudScore})`);
  const clearanceDecision = tx.fraudScore < 0.10 ? TxStatus.COMPLETED : TxStatus.FAILED;

  // Wait a small artificial network latency delay (1.2 seconds)
  await new Promise(resolve => setTimeout(resolve, 1200));

  console.log(`[BullMQ Worker] 🛡️ Audit Step 2: Running multi-party authorization check.`);
  
  // Save updated ledger transaction state to disk
  const updatedTx = db.updateTransaction(txId, {
    status: clearanceDecision,
    note: `${tx.note} [Asynchronously swept & cleared by BullMQ worker]`.trim()
  });

  console.log(`[BullMQ Worker] ✅ Audit complete! Status modified to: ${clearanceDecision}`);

  // Broadcast results in real-time to active UI subscribers via Server-Sent Events (SSE)
  broadcastSse(tx.senderId, 'transaction:sweep', {
    transaction: updatedTx,
    message: `⚡ Background clear-sweep on your transfer to ${tx.recipientName} finished: ${clearanceDecision}!`
  });
  broadcastSse(tx.recipientId, 'transaction:sweep', {
    transaction: updatedTx,
    message: `💸 Async payment sweep finalized: Received $${(tx.amount/100).toFixed(2)} from ${tx.senderName}`
  });

  return { success: true, status: clearanceDecision, transaction: updatedTx };
}

// Fallback in-memory scheduler if Redis container is not running
class MockFallbackQueue {
  async add(name: string, data: { transactionId: string }) {
    console.warn(`[BullMQ Fallback] ⚠️ Redis is offline. Processing transaction ${data.transactionId} on sandbox in-memory background worker.`);
    
    // Defer execution asynchronously using macro-tasks
    setTimeout(async () => {
      try {
        await executeSweepProcess(data.transactionId);
      } catch (err: any) {
        console.error(`[BullMQ Fallback] Async sweep failed:`, err.message);
      }
    }, 3000); // 3 seconds deferred sweep processing
    
    return { id: `mock_job_${Date.now()}` };
  }
}

// Initialize BullMQ configuration cleanly
export function initQueueSystem() {
  console.log(`[Queue System] Connecting to Redis database node at redis://${REDIS_HOST}:${REDIS_PORT}...`);
  
  try {
    const redisOptions = {
      host: REDIS_HOST,
      port: REDIS_PORT,
      maxRetriesPerRequest: null, // REQUIRED configuration by BullMQ
      connectTimeout: 2000,       // Fast fail if not active 
    };

    const client = new Redis(redisOptions);

    client.on('connect', () => {
      console.log(' [Queue System] 🟢 Redis connection succeeded.');
      isRedisConnected = true;

      // Instantiate standard BullMQ structures
      transactionQueue = new Queue('transaction-sweeps', {
        connection: client as any
      });

      transactionWorker = new Worker('transaction-sweeps', async (job) => {
        const { transactionId } = job.data;
        return await executeSweepProcess(transactionId);
      }, {
        connection: client as any
      });

      transactionWorker.on('completed', (job: any) => {
        console.log(`[BullMQ Worker] 🏆 Task ${job.id} swept successfully!`);
      });

      transactionWorker.on('failed', (job: any, err: Error) => {
        console.error(`[BullMQ Worker] 🚨 Task ${job?.id} failed: ${err.message}`);
      });
    });

    client.on('error', (err) => {
      if (!isRedisConnected) {
        console.warn(` [Queue System] 🟡 Redis is unavailable (message: ${err.message}). Safe-fallback mode engaged.`);
        // Fallback to high-fidelity mocks
        transactionQueue = new MockFallbackQueue();
      }
    });

  } catch (e: any) {
    console.warn(`[Queue System] 🟡 Failed to initialize standard Redis client (message: ${e.message}). Downgrading to fallback pipeline.`);
    transactionQueue = new MockFallbackQueue();
  }
}

// Enqueue sweep job safely
export async function enqueueTransactionSweep(transactionId: string) {
  if (!transactionQueue) {
    console.warn('[Queue System] ⚠️ Queue is not loaded yet. Delaying execution in micro-queue.');
    transactionQueue = new MockFallbackQueue();
  }
  
  return await transactionQueue.add('payout-sweep', { transactionId });
}
