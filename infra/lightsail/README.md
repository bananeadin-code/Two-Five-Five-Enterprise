# Despliegue del server en Lightsail

```
visitante ──► CloudFront (2fivefive.com)
                 ├─ /*      → S3 (Angular)
                 └─ /api/*  → origin.2fivefive.com ──► Caddy (HTTPS + cabecera secreta) ──► Spring Boot en 127.0.0.1:8080
```

| Archivo | Dónde va en la instancia |
|---|---|
| `twofivefive-api.service` | `/etc/systemd/system/twofivefive-api.service` |
| `Caddyfile` | `/etc/caddy/Caddyfile` |
| `twofivefive-deploy.sh` | `/usr/local/bin/twofivefive-deploy` |

## Instancia

- Lightsail, us-east-1, Ubuntu 24.04, 1 GB, *Automatic snapshots* activado, IP estática.
- Firewall: 80 y 443 abiertos (Caddy rechaza con 403 lo que no trae la cabecera de CloudFront); 22 abierto solo con llave.
- Route 53: registro A `origin` → IP estática.

## Preparación

```bash
sudo apt update && sudo apt full-upgrade -y && sudo apt install -y openjdk-21-jre-headless caddy
sudo fallocate -l 1G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile && echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
echo 'vm.swappiness=10' | sudo tee /etc/sysctl.d/99-swappiness.conf && sudo sysctl --system
sudo useradd --system --home /var/lib/twofivefive --shell /usr/sbin/nologin twofivefive
sudo mkdir -p /opt/twofivefive /var/lib/twofivefive /etc/twofivefive && sudo chown twofivefive: /var/lib/twofivefive
```

### Variables (`/etc/twofivefive/api.env`, `root:twofivefive`, `640`)

```
SERVER_ADDRESS=127.0.0.1
DATABASE_PATH=/var/lib/twofivefive/twofivefive.db
COVERS_DIR=/var/lib/twofivefive/covers
RESEND_API_KEY=
CONTACT_FROM_EMAIL="Two Five Five <contacto@2fivefive.com>"
CONTACT_TO_EMAIL=
CORS_ALLOWED_ORIGINS=https://2fivefive.com,https://www.2fivefive.com
ADMIN_USERNAME=
ADMIN_PASSWORD_HASH=
SECURE_COOKIES=true
CLIENT_IP_HEADER=CloudFront-Viewer-Address
```

`CLIENT_IP_HEADER` hace que los límites de login y de contacto cuenten por visitante. Solo es seguro porque Caddy exige la cabecera secreta: nadie puede llegar al server sin pasar por CloudFront.

### Caddy

```bash
echo "ORIGIN_VERIFY_SECRET=$(openssl rand -hex 32)" | sudo tee /etc/caddy/secret.env > /dev/null && sudo chmod 600 /etc/caddy/secret.env
sudo mkdir -p /etc/systemd/system/caddy.service.d && printf '[Service]\nEnvironmentFile=/etc/caddy/secret.env\n' | sudo tee /etc/systemd/system/caddy.service.d/override.conf > /dev/null
sudo systemctl daemon-reload && sudo systemctl restart caddy
```

El mismo valor del secreto va en CloudFront como cabecera de origen `X-Origin-Verify`.

## Despliegue automático

GitHub Actions (`.github/workflows/deploy-server.yml`) compila, prueba y envía el jar por SSH. La llave solo puede ejecutar `twofivefive-deploy`, que valida el jar, guarda el anterior, reinicia el servicio y vuelve a la versión anterior si no responde en 90 segundos.

### En la instancia

```bash
sudo install -m 755 twofivefive-deploy.sh /usr/local/bin/twofivefive-deploy
sudo useradd --create-home --shell /bin/sh deploy && sudo usermod -p '*' deploy
echo 'deploy ALL=(root) NOPASSWD: /usr/local/bin/twofivefive-deploy' | sudo tee /etc/sudoers.d/twofivefive-deploy > /dev/null
sudo chmod 440 /etc/sudoers.d/twofivefive-deploy && sudo visudo -cf /etc/sudoers.d/twofivefive-deploy
sudo install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
```

En `/home/deploy/.ssh/authorized_keys` (`deploy:deploy`, `600`), una sola línea con la llave pública:

```
command="sudo /usr/local/bin/twofivefive-deploy",restrict ssh-ed25519 AAAA... github-deploy
```

### En GitHub (environment `production`)

| Tipo | Nombre | Valor |
|---|---|---|
| Secret | `LIGHTSAIL_SSH_KEY` | Llave privada `ed25519` del despliegue |
| Variable | `LIGHTSAIL_HOST` | `origin.2fivefive.com` |
| Variable | `LIGHTSAIL_KNOWN_HOSTS` | Salida de `ssh-keyscan -t ed25519 origin.2fivefive.com`, verificada contra la huella de la instancia |

## CloudFront y WAF

- Origen `origin.2fivefive.com`, HTTPS, *Origin path* vacío, cabecera `X-Origin-Verify` con el secreto de Caddy.
- Comportamiento `/api/*`: todos los métodos, *CachingDisabled*, *AllViewerExceptHostHeader*, sin la función `spa-rewrite`.
- Comportamiento `/sitemap.xml`: mismo origen, `GET, HEAD`, *CachingDisabled*, *AllViewerExceptHostHeader*, sin la función `spa-rewrite`. El server genera el sitemap con las páginas públicas y los casos de la base; `robots.txt` lo sirve S3.
- En el paquete de protección (Web ACL) de la distribución, la regla `SizeRestrictions_BODY` de `AWSManagedRulesCommonRuleSet` va en **Count**. En *Block* rechaza cualquier cuerpo de más de 8 KB y bloquea la subida de portadas; el límite real lo aplica el server (5 MB, solo admin).

## Operación

```bash
sudo journalctl -u twofivefive-api -f
sudo systemctl status twofivefive-api --no-pager
free -h
```
