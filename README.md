# Convertisseur Universel 🔄

> **50+ outils de conversion pour développeurs et designers — 100% client-side, gratuit, sans tracking, déployable gratuitement.**

## ✨ Fonctionnalités

| Catégorie | Outils |
|-----------|--------|
| 🎨 **Couleurs** | Hex ↔ RGB ↔ HSL (bidirectionnel) |
| 📏 **Unités CSS** | Px ↔ Rem ↔ Em (base configurable) |
| 🔐 **Encodage** | Base64, URL, HTML Entities, Unicode |
| 📊 **Données** | JSON ↔ CSV ↔ YAML ↔ TypeScript, Minify/Prettify |
| ⏰ **Temps** | Timestamp Unix ↔ Date ISO, Maintenant |
| 🛡️ **Crypto** | MD5, SHA-1/256/512, JWT Decode, UUID v4 |
| 📝 **Texte** | Compteur, Slugify, Kebab/Snake/Camel/Pascal Case, Reverse, Shuffle |
| 🌐 **Réseau** | Parse URL, Build URL avec paramètres |

## 🚀 Démarrage rapide

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer en développement
npm run dev

# 3. Build pour production (export statique)
npm run build
# → Le dossier `out/` est prêt à déployer
```

## ☁️ Déploiement gratuit (Cloudflare Pages)

1. Push ce repo sur GitHub
2. Allez sur [dash.cloudflare.com/pages](https://dash.cloudflare.com/pages)
3. "Create a project" → Connect GitHub → Sélectionnez ce repo
4. Config :
   - **Build command** : `npm run build`
   - **Build output directory** : `out`
   - **Root directory** : `/` (ou dossier du projet)
5. Deploy → Live en ~1 minute sur `https://votre-projet.pages.dev`

**Alternative Vercel** : Même principe, importez le repo sur Vercel, il détecte Next.js auto.

## 🛠 Stack technique

- **Next.js 14** (App Router, Static Export)
- **TypeScript** (strict mode)
- **Tailwind CSS** (design system avec variables CSS)
- **Lucide React** (icônes)
- **clsx + tailwind-merge** (classes utilitaires)
- **Zero backend** — Tout tourne dans le navigateur

## 📁 Structure

```
convertisseur-universel/
├── app/
│   ├── globals.css          # Design tokens + styles globaux
│   ├── layout.tsx           # Root layout + metadata SEO
│   └── page.tsx             # Page principale
├── components/
│   └── Converter.tsx        # UI des convertisseurs (cards, tabs, grid)
├── lib/
│   └── converters.ts        # 50+ fonctions pures de conversion
├── public/                  # Assets statiques
├── next.config.js           # output: 'export'
├── tailwind.config.js       # Design system
├── tsconfig.json
└── package.json
```

## 🔧 Ajouter un convertisseur

1. Ajoutez la fonction pure dans `lib/converters.ts`
2. Ajoutez l'entrée dans le tableau `converters[]`
3. C'est tout — l'UI se génère automatiquement

Exemple :
```typescript
const maConversion = (input: string) => {
  // Votre logique pure ici
  return resultat
}

{ 
  id: 'mon-id',
  name: 'Mon Convertisseur',
  description: 'Ce qu\'il fait',
  category: 'encoding', // ou colors, units, data, time, crypto, text, network
  inputLabel: 'Entrée',
  outputLabel: 'Sortie',
  placeholder: 'Exemple...',
  convert: safeConvert(maConversion),
  copyButton: true,
},
```

## 🎯 Cas d'usage

- **Dev** : Hex→RGB, Px→Rem, JSON→TS, JWT decode, Timestamp, Base64, Hash
- **Design** : Couleurs, Unités responsives, Contraste (bientôt)
- **Data** : CSV→JSON, JSON→YAML, Minify/Prettify
- **Quotidien** : URL encode/decode, Slugify, Compteur mots, UUID

## 📄 Licence

MIT — Faites ce que vous voulez, mentionnez l'auteur si vous êtes sympa.

---

**Fait avec ❤️ pour la communauté dev/design** — *Zero backend, zero bullshit.*