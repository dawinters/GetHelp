# Self-hosting Get Help Sacramento

This package runs the existing Vinext application in Docker and places Caddy in
front of it. Caddy obtains and renews the HTTPS certificate automatically.

## What you need

- A Linux VPS or dedicated server with a public IP address. Ubuntu 24.04 LTS or
  Debian 12 are straightforward choices.
- Administrator access with `sudo`.
- A domain or subdomain you control, such as `help.yourdomain.org`.
- At least 1 GB of memory and about 5 GB of free disk space.

This is a server-side Node.js application. Basic shared hosting that only runs
PHP or serves static files is not sufficient. A cPanel host can work only if it
supports Node.js 22, long-running processes, and a reverse proxy; ask the host
before uploading this package.

## 1. Point your domain to the server

At your DNS provider, create an `A` record for the domain or subdomain and set it
to the server's public IPv4 address. Add an `AAAA` record only if the server has
working public IPv6.

Wait for DNS to resolve before starting Caddy:

```bash
dig +short help.yourdomain.org
```

The result should be your server's IP address.

## 2. Install Docker

Follow Docker's official instructions for your Linux distribution:

- Ubuntu: https://docs.docker.com/engine/install/ubuntu/
- Debian: https://docs.docker.com/engine/install/debian/
- Compose plugin: https://docs.docker.com/compose/install/linux/

Confirm both components are available:

```bash
docker --version
docker compose version
```

## 3. Open the web ports

Allow inbound TCP ports 80 and 443 in both the VPS provider's firewall and the
server firewall. If UFW is enabled:

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw status
```

The Compose configuration also enables HTTP/3 on UDP port 443. Opening that UDP
port is optional; the site still works over TCP when it is closed.

## 4. Upload and unpack the release

From your computer, upload the supplied archive. Replace the example values:

```bash
scp get-help-sacramento-self-host-2026-08-18.tar.gz your-user@SERVER_IP:/tmp/
scp get-help-sacramento-self-host-2026-08-18.tar.gz.sha256 your-user@SERVER_IP:/tmp/
```

Then connect to the server and verify the file before extracting it:

```bash
ssh your-user@SERVER_IP
cd /tmp
sha256sum -c get-help-sacramento-self-host-2026-08-18.tar.gz.sha256
sudo mkdir -p /opt/get-help-sacramento
sudo tar -xzf get-help-sacramento-self-host-2026-08-18.tar.gz -C /opt/get-help-sacramento --strip-components=1
sudo chown -R "$USER":"$USER" /opt/get-help-sacramento
cd /opt/get-help-sacramento
```

## 5. Set the domain and launch

Create the local environment file and replace the example hostname:

```bash
cp self-host.env.example .env
nano .env
docker compose --env-file .env up -d --build
```

The first build can take several minutes. Check its status and recent logs:

```bash
docker compose --env-file .env ps
docker compose --env-file .env logs --tail=100 app caddy
```

Once the app is healthy, open `https://help.yourdomain.org`. Caddy will obtain a
certificate when the domain points to this server and inbound ports 80 and 443
are reachable.

## 6. Verify the live site

Check the response from the command line:

```bash
curl -I https://help.yourdomain.org
```

Then complete these browser checks:

1. Browse each service category and open the Jail and Court Services section.
2. Check the layout at mobile and desktop widths.
3. Confirm phone and external website links.
4. In a private/test browser window, click **Quick exit** and confirm the browser
   goes to Google and Back does not reopen the site.
5. Return to the site and press Escape twice within 1.5 seconds; confirm the same
   exit behavior.
6. Run a Lighthouse or axe accessibility scan, followed by keyboard-only and
   screen-reader checks.

Do not publicly promote the site until every demonstration listing has been
replaced and directly verified with the service provider.

## Updating the site

Back up your edited `data/resources.json`, upload and extract the new release in
the same directory, restore any local data edits, and rebuild:

```bash
cd /opt/get-help-sacramento
docker compose --env-file .env up -d --build
docker image prune
```

`docker image prune` only removes dangling images and is optional. Keep the
previous release archive until the new deployment has passed its checks.

## Operations and troubleshooting

```bash
# Follow live logs
docker compose --env-file .env logs -f app caddy

# Restart the application
docker compose --env-file .env restart app

# Stop the site without deleting certificate data
docker compose --env-file .env down

# Start it again
docker compose --env-file .env up -d
```

Application listings are stored in `data/resources.json`; there is no production
database in this version. Caddy's certificates are held in the named
`caddy_data` Docker volume. Do not run `docker compose down -v` unless you
intentionally want to delete that certificate state.

If HTTPS issuance fails, first verify DNS, public reachability of ports 80 and
443, and the Caddy logs. Caddy's requirements are documented at
https://caddyserver.com/docs/automatic-https.
