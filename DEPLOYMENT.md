# Kolekti — VPS Deployment Guide

## Prerequisites
- A VPS (Ubuntu 22.04+ recommended) with Docker installed
- Domain name pointed to your VPS IP
- SSH access

## Step-by-step Setup

### 1. Clone the repository
```bash
git clone https://github.com/your-repo/kolekti.git
cd kolekti
```

### 2. Create production environment file
```bash
cp .env.local .env.production
# Edit .env.production with your actual values:
# NEXT_PUBLIC_CONVEX_URL=https://your-convex-deployment.convex.cloud
```

### 3. Build and run with Docker Compose
```bash
docker compose up -d
```

The app will be running on port 3000.

### 4. Configure NGINX reverse proxy
```bash
sudo apt install nginx
sudo nano /etc/nginx/sites-available/kolekti
```

Add the following configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/kolekti /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 5. Add SSL with Certbot
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 6. Verify
Visit `https://your-domain.com` — the app should load and render correctly at any screen width.

## Updating
```bash
git pull
docker compose down
docker compose up -d --build
```

## Smart Contract Deployment (Foundry)
```bash
cd contracts
forge install foundry-rs/forge-std
forge build
forge script script/Deploy.s.sol \
  --rpc-url https://alfajores-forno.celo-testnet.org \
  --broadcast \
  --private-key $DEPLOYER_KEY
```

After deployment, update the contract address in `src/lib/celo.ts`.
