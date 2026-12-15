# Deploy on a VPS (Node.js + Nginx)

> 🇧🇷 [Português (Brasil)](pt-BR/deployment_vps.md)

For a small, always-on Node server with HTTPS. Ubuntu/Debian assumed.

## 1. Install Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx
node -v
```

## 2. Install the app

```bash
sudo mkdir -p /var/www && sudo chown -R $USER:$USER /var/www
cd /var/www
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm install --omit=dev
cp config.yml.example config.yml
# edit config.yml (github.secret + repositories)
```

## 3. Run as a service (PM2)

```bash
sudo npm install -g pm2
pm2 start index.js --name git-notifier
pm2 save
pm2 startup   # follow the printed command
```

## 4. Nginx reverse proxy + HTTPS

Create `/etc/nginx/sites-available/git-notifier`:

```nginx
server {
    listen 80;
    server_name your-domain.example;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable and issue TLS:

```bash
sudo ln -s /etc/nginx/sites-available/git-notifier /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.example
```

Point the GitHub webhook to `https://your-domain.example/github`.

## 5. Update

```bash
cd /var/www/Git-Notifier
git pull
npm install --omit=dev
pm2 restart git-notifier
```
