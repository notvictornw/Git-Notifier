# Deploy em VPS (Node.js + Nginx)

> 🇺🇸 [English](../deployment_vps.md)

Para um servidor Node pequeno e sempre ligado com HTTPS. Supõe Ubuntu/Debian.

## 1. Instalar Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx
node -v
```

## 2. Instalar a aplicação

```bash
sudo mkdir -p /var/www && sudo chown -R $USER:$USER /var/www
cd /var/www
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm install --omit=dev
cp config.yml.example config.yml
# edite config.yml (github.secret + repositories)
```

## 3. Rodar como serviço (PM2)

```bash
sudo npm install -g pm2
pm2 start index.js --name git-notifier
pm2 save
pm2 startup   # siga o comando exibido
```

## 4. Proxy reverso Nginx + HTTPS

Crie `/etc/nginx/sites-available/git-notifier`:

```nginx
server {
    listen 80;
    server_name seu-dominio.exemplo;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Habilite e emita TLS:

```bash
sudo ln -s /etc/nginx/sites-available/git-notifier /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d seu-dominio.exemplo
```

Aponte o webhook do GitHub para `https://seu-dominio.exemplo/github`.

## 5. Atualizar

```bash
cd /var/www/Git-Notifier
git pull
npm install --omit=dev
pm2 restart git-notifier
```
