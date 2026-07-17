# HyperTrack — frontend

Application web **React 19** + **TypeScript**, build **Vite**, styles **Tailwind CSS**. Elle consomme l’API backend (URL configurable).

## Démarrage local

1. Copier `frontend/.env.example` vers `.env` et renseigner `VITE_API_URL` (URL de l’API avec le suffixe `/api`).
2. Installer les dépendances et lancer le serveur de dev :

```bash
npm install
npm run dev
```

## Scripts utiles

- `npm run dev` — serveur de développement  
- `npm run build` — production dans `dist/`  
- `npm run lint` — ESLint  

Voir `DEPLOIEMENT.md` à la racine du projet pour un déploiement type (ex. Vercel).
