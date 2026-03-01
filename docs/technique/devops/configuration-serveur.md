---
title: Configuration Serveur - Application Batch Cooking
author: T. KARCHER
creator: Typora inc.
subject: Documentation
header:
footer: Configuration Serveur - Projet CDA - Page ${pageNo} / ${totalPages}
---

# Configuration Serveur

---

**Date de création :** 12/02/2026 - T. KARCHER
**Date de modification :** 28/02/2026 - T. KARCHER
**Matière :** Documentation

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>

## 1. Présentation du serveur

Ce document a pour but de présenter les étapes de personnalisation et de sécurisation d'un serveur. La première partie décrit les étapes de première connexion sur un serveur fourni par le centre de formation ainsi que sur mon VPS personnel OVH. Les sections suivantes seront plus centrées sur des exemples concrets de mon serveur.

## 2. Première connexion

### 2.1 Serveur centre de formation

```bash
# Première connexion root avec numéro de port fourni, mot de passe requis également fourni
ssh -p <port> ubuntu@mngt.cda-alt.ovh

# Modification du mot de passe ubuntu (root)
passwd

# Création d'un nouvel utilisateur puis l'ajouter au groupe sudo
sudo adduser <utilisateur>
sudo adduser <utilisateur> sudo

# En gardant la connexion root active, ouvrir un nouveau terminal pour tester la connexion avec le nouvel utilisateur
ssh -p <port> <utilisateur>@mngt.cda-alt.ovh

# Mettre le serveur à jour en testant les droits sudo
sudo apt update -y && sudo apt upgrade -y

# Fermer la connexion ubuntu, sauvegarder les identifiants ubuntu et utilisateur
```

### 2.2 Serveur VPS OVH personnel

```bash
# Première connexion avec les identifiants reçus par e-mail
ssh <utilisateur>@<adresse-ip>

# Changement du mot de passe
passwd

# Création d'un utilisateur personnel + ajout sudo
sudo adduser <utilisateur>
sudo adduser <utilisateur> sudo

# Mise à jour du système
sudo apt update -y && sudo apt upgrade -y
```

## 3. Audit de sécurité (Lynis)

Une fois l'étape précédente réalisée, je me suis intéressé à la sécurisation du serveur, principalement sur le sujet de la connexion SSH. Lynis est un outil d'audit serveur qui met à jour les défauts de sécurité et donne des suggestions et explications de correction.

Voici les étapes pour effectuer l'audit :

```bash
wget https://downloads.cisofy.com/lynis/lynis-3.1.6.tar.gz
# Extraction avec alias spécifiques à mon environnement pour extraire n'importe quelle archive
extract lynis-3.1.6.tar.gz
cd lynis
sudo ./lynis audit system
```

## 4. Sécurisation SSH

De l'audit Lynis, je tire les conclusions qui permettent de rédiger un fichier de configuration personnalisé.

Celui-ci est ajouté au dossier `/etc/ssh/sshd_config.d/` dans un fichier `.conf` qui prend précédence sur la configuration par défaut.

L'une des recommandations de lynis concerne l'authentification par mot de passe qui ne devrait pas être autorisée. Pour éviter de me bloquer l'accès au serveur, je m'occupe de ça en premier.

### 4.1 Connexion par clef SSH publique/privée

```bash
# Opération à réaliser en local
# Création d'une paire de clefs ed25519, avec commentaire pour identification, nom de fichier explicite et skip des prompts
ssh-keygen -t ed25519 -C "vps-ovh-mac" -f ~/.ssh/vps-ovh-mac -N ""

# Copie de la clef publique sur le serveur avec l'utilitaire ssh
ssh-copy-id -i ~/.ssh/vps-ovh-mac.pub -p 47*** thomas@141.227.165.114

# Ajout du host dans le fichier ~/.ssh/config pour confort de connexion
Host vps-ovh
    HostName 141.227.165.114
    User thomas
    Port 47***
    IdentityFile ~/.ssh/vps-ovh-mac

# Pour se connecter
ssh vps-ovh
```

### 4.2 Configuration sshd

==**/ ! \ Réaliser l'étape précédente en vérifiant que la connexion par paire fonctionne correctement. Toujours garder une connexion active pendant ces manipulations, en cas d'erreur / ! \ **==

```bash
# Pour créer le fichier au bon endroit
sudo nano /etc/ssh/sshd_config.d/maconfig.conf
```

Contenu du fichier :

```bash
#########################################################
# /etc/ssh/sshd_config.d/maconfig.conf		  						#
# Surcharge personnalisee - prioritaire sur sshd_config #
#########################################################

# Reseau
Port 47***

# Acces
PermitRootLogin no
PasswordAuthentication no
MaxAuthTries 3
MaxSessions 2
AllowGroups sshusers

# Logging
LogLevel VERBOSE

# Desactivation des fonctionnalites inutiles
X11Forwarding no
AllowAgentForwarding no
AllowTcpForwarding no
PrintMotd no

# Keepalive
TCPKeepAlive no
ClientAliveCountMax 2

# Crypto (algorithmes durcis)
KexAlgorithms curve25519-sha256,curve25519-sha256@libssh.org
Ciphers chacha20-poly1305@openssh.com,aes256-gcm@openssh.com,aes128-gcm@openssh.com
MACs hmac-sha2-512-etm@openssh.com,hmac-sha2-256-etm@openssh.com
```

À l'initialisation, OVH ajoute un fichier de configuration qui autorise la connexion par mot de passe pour une première connexion. Penser à le modifier (cette config n'apparaît pas dans l'audit mais prend le dessus).

```bash
# Accéder au fichier
sudo nano /etc/ssh/sshd_config.d/50-cloud-init.conf

# Modifier le paramètre
PasswordAuthentication no
```

### 4.3 Gestion des clefs SSH

En prévision de l'utilisation d'un service de déploiement continu, créer des clefs dédiées pour ce service (GitLab, pour le projet CDA).

**Création de clefs spécifiques aux services provider**

```bash
# Générer les clefs, sans passphrase
ssh-keygen -t ed25519 -C "gitlab-ci → vps deploy" -f ~/.ssh/vps-ovh-gitlab -N ""
ssh-keygen -t ed25519 -C "github-actions → vps deploy" -f ~/.ssh/vps-ovh-github -N ""

# Copie des clefs sur le serveur
ssh-copy-id -i ~/.ssh/vps-ovh-gitlab.pub vps-ovh
ssh-copy-id -i ~/.ssh/vps-ovh-github.pub vps-ovh

#-----------OU-----------#

# Ajout forcé (ssh-copy peut avoir du mal s'il existe déjà une clef sur le serveur)
ssh-copy-id -f -i ~/.ssh/vps-ovh-gitlab.pub vps-ovh
ssh-copy-id -f -i ~/.ssh/vps-ovh-github.pub vps-ovh

# Test individuel des clefs
ssh -i ~/.ssh/vps-ovh-gitlab -p 47*** thomas@141.227.165.114 "echo 'GitLab key OK'"
ssh -i ~/.ssh/vps-ovh-github -p 47*** thomas@141.227.165.114 "echo 'GitHub key OK'"

# Récupération de la clef privée à ajouter aux variables GitLab ou GitHub (voir deploiement-continue.md)
cat ~/.ssh/vps-ovh-gitlab
cat ~/.ssh/vps-ovh-github
```

### 4.4 Rotation des clefs

En cas de soucis (fuite de données, copier / coller maladroit...), voici la manipulation à appliquer pour remplacer la clef principale d'accès au serveur.

```bash
# Générer une nouvelle clef avec un nom temporaire
ssh-keygen -t ed25519 -C "vps-ovh-mac" -f ~/.ssh/vps-ovh-mac-new -N ""

# Copier la clef publique sur le serveur (l'ancienne fonctionne encore)
ssh-copy-id -i ~/.ssh/vps-ovh-mac-new.pub vps-ovh

#-----------OU-----------#

# Force si ça ne fonctionne
ssh-copy-id -f -i ~/.ssh/vps-ovh-mac-new.pub vps-ovh

# Tester la nouvelle clef explicitement
ssh -i ~/.ssh/vps-ovh-mac-new -p 47*** thomas@141.227.165.114 "echo 'New key OK'"

# Écraser l'ancienne clef par la nouvelle
mv ~/.ssh/vps-ovh-mac-new ~/.ssh/vps-ovh-mac
mv ~/.ssh/vps-ovh-mac-new.pub ~/.ssh/vps-ovh-mac.pub

# Vérifier que l'alias fonctionne toujours (utilise la clef swappée)
ssh vps-ovh "echo 'Rotation OK'"

# Retirer l'ancienne clef publique du serveur (authorized_keys)
```

## 5. Pare-feu (UFW)

```bash
sudo ‭ufw allow 25‬‭ #SMTP‬
sudo ‭ufw allow 80‬‭ #HTTP‬
‭sudo ufw allow 443‬‭ #HTTPS‬
‭sudo ufw allow 47*** #SSH

sudo ‭ufw‬‭ enable‬
sudo ufw reload
‭sudo ufw status numbered‬
```

## 6. Fail2ban

```bash
sudo apt install fail2ban
sudo systemctl enable fail2ban

# Créer le fichier de surcharge de la configuration par défaut
sudo nano /etc/fail2ban/jail.d/maconfig.local
```

Contenu du fichier :

```bash
[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 3

[sshd]
enabled  = true
port     = 47832
maxretry = 3
bantime  = 24h

[recidive]
enabled  = true
```

```bash
# Vérification de la validité de la configuration
sudo fail2ban-client -t

# Redémarrage du service
sudo systemctl restart fail2ban
```

Quelques commandes utiles :

```bash
# Vérifier les prisons actives
sudo fail2ban-client status

# Status détaillé d'une prison
sudo fail2ban-client status sshd

# Dé-bannir une IP
sudo fail2ban-client set sshd unbanip <adresse-ip>

# Consulter les logs fail2ban
tail -f /var/log/fail2ban.log
```

## 7. Docker

Installation depuis la [documentation officielle docker](https://docs.docker.com/engine/install/ubuntu/)

```bash
# Nettoyer une éventuelle installation
sudo apt remove $(dpkg --get-selections docker.io docker-compose docker-compose-v2 docker-doc podman-docker containerd runc | cut -f1)

# Configurer le repo apt officiel
# Ajouter la clef GPG officielle :
sudo apt update
sudo apt install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Ajouter les ressources Apt :
sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update

# Installation
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Ajouter l'utilisateur au groupe docker pour éviter les sudo
sudo usermod -aG docker <utilisateur>

# Vérifier l'installation
docker --version
docker compose version

```

## 8. Nginx

### 8.1 Installation

```bash
# Installation des prérequis
sudo apt install curl gnupg2 ca-certificates lsb-release ubuntu-keyring

# Récupération d'une clef officielle Nginx
curl https://nginx.org/keys/nginx_signing.key | gpg --dearmor \
    | sudo tee /usr/share/keyrings/nginx-archive-keyring.gpg >/dev/null

# Test pour vérifier la clef
gpg --dry-run --quiet --no-keyring --import --import-options import-show /usr/share/keyrings/nginx-archive-keyring.gpg


# La sortie devrait ressembler à ça
pub   rsa2048 2011-08-19 [SC] [expires: 2027-05-24]
      573BFD6B3D8FBC641079A6ABABF5BD827BD9BF62
uid                      nginx signing key <signing-key@nginx.com>

# Pour souscrire aux packages "stables"
echo "deb [signed-by=/usr/share/keyrings/nginx-archive-keyring.gpg] \
https://nginx.org/packages/ubuntu `lsb_release -cs` nginx" \
    | sudo tee /etc/apt/sources.list.d/nginx.list


# Installation
sudo apt update
sudo apt install nginx
```

### 8.2 Configuration Nginx principale

Pour gérer différents sites sur mon serveur, j'utilise la méthode sites-enabled / sites-available d'apache. Pour faire ça sur Nginx, j'ajoute la ligne ` include /etc/nginx/sites-enabled/*.conf;` au fichier `/etc/nginx/nginx.conf`.

Cela me permet d'ajouter un fichier de configuration par application dans le dossier `/etc/nginx/sites-available/ ` et de l'activer ou le désactiver avec un lien symbolique depuis le dossier `/etc/nginx/sites-enabled/ ` .

### 8.3 Configuration du site

#### 8.3.1 Configuration du point d'entrée

Voici le contenu du fichier `/etc/nginx/sites-available/cookly.karcherthomas.com.conf`.

J'ai utilisé l'outil d'analyse https://web-check.xyz/ pour découvrir et mettre en place ces paramètres.

```nginx
# Redirection HTTP -> HTTPS
# Tout le trafic HTTP (port 80) est redirigé vers HTTPS (port 443)
server {
    listen 80;
    listen [::]:80;
    server_name cookly.karcherthomas.com;
    return 301 https://$host$request_uri;
}

# Configuration HTTPS
server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;

    server_name cookly.karcherthomas.com;

    # Certificats SSL (gérés par Certbot)
    ssl_certificate /etc/letsencrypt/live/cookly.karcherthomas.com/fullchain.pem; # managed by Certbot
    ssl_certificate_key /etc/letsencrypt/live/cookly.karcherthomas.com/privkey.pem; # managed by Certbot
    include /etc/letsencrypt/options-ssl-nginx.conf; # managed by Certbot
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem; # managed by Certbot

    # Headers de sécurité HTTP
  	# Chaque header protège contre un type d'attaque spécifique

  	# Force HTTPS pendant 2 ans
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    # Empêche le navigateur de deviner le type MIME
    add_header X-Content-Type-Options "nosniff" always;
    # Interdit l'intégration dans une iframe (anti-clickjacking)
    add_header X-Frame-Options "DENY" always;
  	# Active le filtre XSS du navigateur
    add_header X-XSS-Protection "1; mode=block" always;
   	# Limite les infos envoyées dans le header Referer
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    # Désactive l'accès aux capteurs du navigateur
  	add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;

    # Dossier racine pour les fichiers statiques (page de maintenance)
    root /var/www/html/maintenance;
    index index.html;

    # Reverse proxy — tout le trafic vers le conteneur frontend (nginx interne)
    # Le conteneur gère le routage SPA et le proxy vers le backend (voir configuration-docker.md)
    location / {
        # Port exposé par le conteneur frontend
        proxy_pass http://127.0.0.1:8090;
        # HTTP/1.1 nécessaire pour les WebSockets
        proxy_http_version 1.1;
        # Support WebSocket
        proxy_set_header Upgrade $http_upgrade;
        # Support WebSocket
        proxy_set_header Connection 'upgrade';
        # Transmet le nom de domaine original
        proxy_set_header Host $host;
        # IP réelle du client
        proxy_set_header X-Real-IP $remote_addr;
        # Chaîne des proxys traversés
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        # Protocole original (https)
        proxy_set_header X-Forwarded-Proto $scheme;
        # Pas de cache pour les WebSockets
        proxy_cache_bypass $http_upgrade;

        # Si le conteneur Docker ne répond pas → afficher la page de maintenance
        proxy_intercept_errors on;
        error_page 502 503 504 /index.html;
    }

    # Page de maintenance servie directement par Nginx (pas par le conteneur)
    # "internal" = accessible uniquement via les redirections internes (error_page ci-dessus)
    location = /index.html {
        root /var/www/html/maintenance;
        internal;
    }

}
```

#### 8.3.2 Configuration du conteneur frontend

```nginx
server {
  	# Écoute sur le port 80 (interne au conteneur, pas exposé à l'extérieur)
    listen 80;
  	# Accepte tout nom de domaine (le filtrage est fait par le nginx hôte)
    server_name _;

  	# Dossier des fichiers buildés par Vite (copié dans le Dockerfile)
    root /usr/share/nginx/html;
    index index.html;

    # Routage SPA — toute URL qui ne correspond pas à un fichier existant
    # est renvoyée vers index.html, où React Router prend le relais
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy des requêtes API vers le backend Express
    # "backend" est le nom du service dans docker-compose (résolution DNS interne Docker)
    location /api/ {
        proxy_pass http://backend:5000;
        # Transmet le domaine original
        proxy_set_header Host $host;
       	# IP du client (ici l'IP du nginx hôte)
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        # Timeout si le backend ne répond pas en 30s
        proxy_read_timeout 30s;
        # Timeout si l'envoi vers le backend prend plus de 30s
        proxy_send_timeout 30s;
    }

    # Cache des assets statiques (JS, CSS, images, fonts)
    # Vite génère des noms de fichiers hashés (app-3a7b2c.js)
    # donc on peut cacher agressivement — si le contenu change, le hash change
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {
        # Le navigateur garde en cache pendant 1 an
        expires 1y;
        # "immutable" = ne pas revérifier, le hash garantit la fraîcheur
        add_header Cache-Control "public, immutable";
    }

    # Désactiver les logs pour favicon et robots (bruit inutile)
    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }
}

```

### 8.4 Chaîne de proxy

Le serveur utilise deux couches de proxy nginx. Le premier, installé sur le serveur hôte, gère le SSL et la sécurité. Le second, dans le conteneur Docker frontend, gère le routage de l'application.

```text
Internet (port 443)
  ↓
Nginx hôte (SSL + headers sécurité + page de maintenance)
  ↓ proxy_pass http://127.0.0.1:8090
Nginx conteneur (SPA routing + cache assets statiques)
  ├── /*        → React (try_files → index.html)
  └── /api/*    → proxy_pass http://backend:5000

Docker down → Nginx hôte sert /var/www/html/maintenance/index.html
```

## 9. SSL / Certbot

J'utilise Certbot via snap pour générer et renouveler automatiquement les certificats SSL Let's Encrypt.

```bash
# Installation via snap (méthode recommandée)
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/bin/certbot

# Génération du certificat pour le sous-domaine Cookly
sudo certbot --nginx -d cookly.karcherthomas.com

# Vérifier le statut et la date d'expiration
sudo certbot certificates

# Le renouvellement automatique est géré par un timer systemd (2x par jour)
# Pour tester le renouvellement manuellement :
sudo certbot renew --dry-run
```

Certbot modifie automatiquement la configuration nginx pour ajouter les directives SSL. Les certificats sont stockés dans `/etc/letsencrypt/live/cookly.karcherthomas.com/`.

## 10. Sauvegardes automatiques PostgreSQL

Mise en place d'une stratégie de sauvegarde automatique de la base de données avec rotation et copie locale.

### 10.1 Utilisateur système dédié

Un utilisateur système `cookly-backup` est créé uniquement pour posséder les fichiers de sauvegarde.
 Il ne peut pas se connecter au serveur de manière interactive (`nologin`).

```bash
sudo useradd \
  --system \
  --no-create-home \
  --shell /usr/sbin/nologin \
  --home-dir /var/backups/cookly \
  cookly-backup
```

### 10.2 Répertoire de sauvegarde

```bash
sudo mkdir -p /var/backups/cookly
sudo chown cookly-backup:cookly-backup /var/backups/cookly
sudo chmod 750 /var/backups/cookly

# Ajouter l'utilisateur courant au groupe pour accès en lecture
sudo usermod -aG cookly-backup thomas
```

Permissions résultantes : le propriétaire peut lire/écrire, le groupe peut lire, les autres n'ont aucun accès.

### 10.3 Service de sauvegarde automatique

Le service prodrigestivill/postgres-backup-local est ajouté à docker-compose.prod.yml. Il se
connecte à PostgreSQL via le réseau Docker interne (aucun port exposé), effectue un pg_dump compressé quotidiennement et gère la rotation automatique.

```yaml
postgres-backup:
  image: prodrigestivill/postgres-backup-local:17-alpine
  restart: unless-stopped
  user: "997:986"   # UID:GID de cookly-backup
  volumes:
    - /var/backups/cookly:/backups
  environment:
    POSTGRES_HOST: postgres
    POSTGRES_DB: ${POSTGRES_DB}
    POSTGRES_USER: ${POSTGRES_USER}
    POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    POSTGRES_EXTRA_OPTS: -Z1 --schema=public --blobs
    SCHEDULE: "@daily"
    BACKUP_KEEP_DAYS: 7
    BACKUP_KEEP_WEEKS: 2
    BACKUP_KEEP_MONTHS: 1
    TZ: Europe/Paris
  networks:
    - cookly-network
  depends_on:
    postgres:
      condition: service_healthy
```

Structure générée dans /var/backups/cookly/ :

daily/      → 1 fichier par jour, conservés 7 jours
last/       → horodatage à la minute (récupération précise)
monthly/    → 1 fichier par mois, conservé 1 mois
weekly/     → 1 fichier par semaine, conservés 2 semaines

Chaque dossier contient un lien symbolique *-latest.sql.gz pointant vers le fichier le plus récent.

Pour déclencher une sauvegarde manuellement :

```bash
docker exec cookly-prod-postgres-backup-1 /backup.sh
```

### 10.4 Récupération sur la machine locale

Un cron job sur la machine de développement récupère quotidiennement la dernière sauvegarde via SCP, en utilisant l'accès SSH existant (vps-ovh).

```bash
# Sur la machine locale — éditer le crontab
EDITOR=nano crontab -e

# Ligne à ajouter (exécution à 9h chaque jour)
0 9 * * * scp vps-ovh:/var/backups/cookly/daily/cookly_admin-latest.sql.gz /Users/thomas/Documents/projects/projet-cda/backups/cookly-$(date +\%Y\%m\%d).sql.gz
```

Le dossier backups/ est créé à la racine du projet et ajouté au .gitignore.

## 11. Récapitulatif des fichiers

| Fichier                                                    | Rôle                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------ |
| `/etc/ssh/sshd_config.d/maconfig.conf`                     | Configuration SSH personnalisée                              |
| `/etc/ssh/sshd_config.d/50-cloud-init.conf`                | Override OVH (PasswordAuthentication)                        |
| `/etc/fail2ban/jail.d/maconfig.local`                      | Configuration Fail2ban personnalisée                         |
| `/etc/nginx/nginx.conf`                                    | Config Nginx principale (include sites-enabled)              |
| `/etc/nginx/sites-available/cookly.karcherthomas.com.conf` | Config Nginx du site Cookly                                  |
| `/etc/letsencrypt/live/cookly.karcherthomas.com/`          | Certificats SSL (Certbot)                                    |
| `/var/www/html/maintenance/index.html`                     | Page de maintenance                                          |
| `/var/backups/cookly/`                                     | Répertoire des sauvegardes PostgreSQL (propriétaire : cookie-backup) |
| `backups/` (racine projet, local)                          | Copies locales des sauvegardes (gitignorées)                 |


---

_Document réalisé dans le cadre de la formation CDA - CCI Campus 2025_
