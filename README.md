# Les Cours — Plateforme Numérique Algérienne de Soutien Scolaire

Les Cours est une plateforme de soutien scolaire en direct conçue spécifiquement pour le marché algérien, permettant de rapprocher le savoir de chaque élève algérien et d'offrir aux enseignants les portes d'une classe sans limites.

Ce dépôt contient le code source complet de la plateforme structuré sous forme de monorepo (workspaces npm).

---

## 🛠️ Stack Technique

### Frontend
- **Framework** : Next.js 15 (App Router)
- **Langage** : JavaScript (ES Modules)
- **Styling** : Tailwind CSS & shadcn/ui
- **Gestion d'état** : Zustand
- **Gestion de formulaires** : React Hook Form & Zod
- **Client HTTP** : Axios

### Backend
- **Framework** : Node.js & Express.js
- **Base de données** : PostgreSQL & Prisma ORM
- **Authentification** : Jetons d'accès JWT & Jeton de rafraîchissement
- **Validation** : Express Validator
- **Upload de fichiers** : Multer (Dossiers de candidatures enseignants)
- **Envoi de courriels** : Nodemailer
- **Documentation API** : OpenAPI & Swagger UI

---

## 🏗️ Structure du Projet

```
les-cours/
├── backend/            # Serveur API Express.js
│   ├── prisma/         # Schémas et migrations de la base de données
│   └── src/            # Code source du backend (Controllers, Repositories, Services, etc.)
└── frontend/           # Application Next.js 15
    ├── app/            # Pages du tableau de bord (Routes et layouts)
    ├── components/     # Éléments d'interface partagés
    └── services/       # Client Axios et services d'appels API
```

---

## 🚀 Installation et Démarrage

### Prérequis
- Node.js (v18.x ou v20.x+)
- npm (v9.x+)
- Un serveur PostgreSQL actif sur votre machine locale

### 1. Configuration des variables d'environnement
Créez ou modifiez le fichier `.env` à la racine de la console `backend/` :
```env
# Connexion PostgreSQL
DATABASE_URL="postgresql://<username>:<password>@localhost:5432/les_cours?schema=public"

# Paramètres serveur
PORT=5000
NODE_ENV=development

# Clés de chiffrement
JWT_SECRET="votre-cle-secrete-jwt"
JWT_REFRESH_SECRET="votre-cle-secrete-refresh-jwt"
```

### 2. Installation des dépendances
Depuis la racine du projet, exécutez la commande suivante pour installer toutes les dépendances du monorepo :
```bash
npm install
```

### 3. Exécution des migrations Prisma et Seeding
Une fois votre serveur PostgreSQL lancé et les identifiants configurés dans le fichier `backend/.env`, lancez la synchronisation de la structure et l'alimentation des données par défaut (ADMIN principal, Matières, Niveaux scolaires) :
```bash
# Se placer dans le dossier backend
cd backend

# Exécuter les migrations de base de données
npx prisma db push

# Charger les données initiales de seeding
npm run db:seed
```

**Compte administrateur créé par défaut** :
- **Email** : `admin@lescours.dz`
- **Mot de passe** : `AdminSecurePassword2026!`

### 4. Lancement en mode Développement
Depuis la racine du projet, lancez simultanément les serveurs de développement de l'API et de l'application cliente :
```bash
npm run dev
```

- **Frontend** : disponible sur [http://localhost:3000](http://localhost:3000)
- **API Backend** : disponible sur [http://localhost:5000](http://localhost:5000)
- **Documentation API (Swagger UI)** : disponible sur [http://localhost:5000/api/docs](http://localhost:5000/api/docs)
