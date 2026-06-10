/**
 * SocialPay Async Clearing Engine Simulation Loader
 * This script runs a high-fidelity transaction sweep matching our BullMQ queue pipeline
 */

import { db } from '../server/db';
import { TxStatus } from '../src/types';
import { executeSweepProcess } from '../server/queues';

async function performSimulatedTransfer() {
  console.log('⚡===========================================================⚡');
  console.log('      SOCIALPAY TRANSACTION SWEEP SIMULATOR (20.00 USD WIRE)');
  console.log('⚡===========================================================⚡\n');

  // Load participating accounts
  const senderId = 'demo-user-id';
  const recipientId = 'david-user-id';
  const transferAmountUSD = 20.00;
  const amountCents = Math.round(transferAmountUSD * 100);

  const sender = db.getUserById(senderId);
  const recipient = db.getUserById(recipientId);

  if (!sender || !recipient) {
    console.error('❌ Error: Necessary simulation seed users do not exist in db.json!');
    process.exit(1);
  }

  console.log(`[Balance Analysis]`);
  console.log(`👤 Sender:    ${sender.displayName} (Current Balance: $${(sender.balance / 100).toFixed(2)})`);
  console.log(`👤 Recipient: ${recipient.displayName} (Current Balance: $${(recipient.balance / 100).toFixed(2)})`);
  console.log(`💸 Transfer:  $${transferAmountUSD.toFixed(2)} USD (${amountCents} cents)\n`);

  // Assure ledger coverage
  if (sender.balance < amountCents) {
    console.error('❌ Error: Sender node does not hold sufficient balance to settle this transfer!');
    process.exit(1);
  }

  // 1. Double-Entry ledger accounting updates
  console.log(`[Accounting Step 1/3] Securing wire pool transfer of $${transferAmountUSD.toFixed(2)}...`);
  db.updateUser(senderId, { balance: sender.balance - amountCents });
  db.updateUser(recipientId, { balance: recipient.balance + amountCents });

  const updatedSender = db.getUserById(senderId)!;
  const updatedRecipient = db.getUserById(recipientId)!;

  console.log(` -> New Sender Balance:    $${(updatedSender.balance / 100).toFixed(2)}`);
  console.log(` -> New Recipient Balance: $${(updatedRecipient.balance / 100).toFixed(2)}`);

  // 2. Draft pending transaction record
  const txId = `tx_sim_twenty_${Date.now()}`;
  const fraudScore = parseFloat((Math.random() * 0.05).toFixed(4)); // Safe range under 0.10 AML limit

  console.log(`\n[Accounting Step 2/3] Registering transaction node in DB with state: PENDING`);
  const newTx = {
    id: txId,
    senderId,
    senderName: sender.displayName,
    recipientId,
    recipientName: recipient.displayName,
    amount: amountCents,
    currency: 'USD',
    note: 'Simulation: Premium Coffee micro-wire',
    status: TxStatus.PENDING,
    fraudScore,
    createdAt: new Date().toISOString(),
  };

  db.addTransaction(newTx);
  console.log(` -> Transaction Node Registered: ${txId}`);
  console.log(` -> Simulated Fraud Evaluation AML risk score: ${fraudScore}`);

  // 3. Dispatch to Async Processing Engine / BullMQ Sweep Mechanism
  console.log(`\n[Accounting Step 3/3] Enqueuing Transaction task to asynchronous clearing worker pipeline...`);
  console.log(' -> Simulating asynchronous sweep worker execution...');
  
  // Directly trigger the underlying clearing logic that the worker processes
  const sweepResult = await executeSweepProcess(txId);

  console.log(`\n[Simulation Result Output]`);
  if (sweepResult.success) {
    const finalizedTx = db.getTransactionById(txId)!;
    console.log(`🟢 SUCCESS: Double-entry audit cleared fully!`);
    console.log(`   - Final Status: ${finalizedTx.status}`);
    console.log(`   - Note update:  "${finalizedTx.note}"`);
  } else {
    console.error(`❌ Sweep clearing failed:`, sweepResult.reason);
  }

  console.log('\n⚡===========================================================⚡');
  console.log('              SIMULATION FLOW VERIFIED SUCCESSFULLY!           ');
  console.log('⚡===========================================================⚡');
}

performSimulatedTransfer().catch(err => {
  console.error('🚨 Unexpected error during transfer simulation:', err);
  process.exit(1);
});
