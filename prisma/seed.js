/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Simple database seeder for high-scale micro-wired networks
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('🌱 Starting micro-wired SocialPay database seeding...');
  
  const demoSeedFile = path.resolve(__dirname, 'seed-data.json');
  const initialData = {
    user: {
      email: 'demo@socialpay.io',
      displayName: 'Demo User',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop',
      bio: 'Professional micro-payments operator & super-app pilot.',
      country: 'USA',
      balance: 125000, // $1,250.00
      currency: 'USD',
      kycStatus: 'VERIFIED'
    },
    systemFlags: {
      e2eEncryption: true,
      sandboxIsolated: true
    }
  };

  try {
    fs.writeFileSync(demoSeedFile, JSON.stringify(initialData, null, 2), 'utf-8');
    console.log(`✅ Seed registry updated: ${demoSeedFile}`);
    console.log('🎉 Seed successfully injected into registry pipeline!');
  } catch (err) {
    console.error('❌ Failed to write seed data:', err);
    process.exit(1);
  }
}

main();
