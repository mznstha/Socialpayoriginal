# SocialPay Ledger Super-App

An institutional-grade React SPA, styled with elegant, futuristic frosted-glass visual treatments on Tailwind CSS and fueled by a secure custom Express server.

## 🛠️ Tech Stack & Integrations

- **Client Framework**: React 19 (TypeScript) on Vite
- **Server Framework**: Express Node Ecosystem with `tsx` dynamic types and custom middleware routing
- **Styling Paradigm**: Tailwind CSS 4.x featuring beautiful ambient glassmorphic textures
- **Animation Motion**: Framer Motion (`motion/react`) for fluid component state transitions
- **Runtime Deployment**: Configured for instant Docker orchestration & scalable Dokploy deployments

---

## 🚀 Commands & Development Cycles

### 1. Direct Startup
Install standard system node modules and spin up local execution matching the reverse proxy configuration.
```bash
npm install
npm run dev
```

### 2. Standalone Containerization
Build a robust Docker container and expose local execution cleanly on port `3000`:
```bash
docker build -t socialpay:latest .
docker run -p 3000:3000 socialpay:latest
```

### 3. Verification & Safety Audits
Validate type boundaries and check layout constraints silently before deployment tasks.
```bash
npm run lint
npm run build
```
