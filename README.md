# 🧠 Lexicon – Smart Vocabulary Trainer

Eine moderne Vokabellern-App mit Next.js, Spaced Repetition und 10 Trainingsmodi.

---

## ⚡ Schnellstart (3 Schritte)

```bash
# 1. Abhängigkeiten installieren
npm install

# 2. Datenbank initialisieren + Beispieldaten laden
npm run db:push
npm run db:seed

# 3. App starten
npm run dev
```

Öffne http://localhost:3000 🎉

---

## 📋 Voraussetzungen

- **Node.js** ≥ 18.0
- **npm** ≥ 9.0

---

## 🗂 Projektstruktur

```
lexicon/
├── prisma/
│   ├── schema.prisma        # Datenbankschema (SQLite)
│   └── seed.ts              # Beispieldaten
├── src/
│   ├── app/
│   │   ├── page.tsx         # Home / Dashboard
│   │   ├── sets/            # Vokabelsets verwalten
│   │   ├── train/           # Trainingsmodi
│   │   ├── analytics/       # Statistiken & Charts
│   │   └── api/             # REST API Routes
│   ├── components/
│   │   ├── training/        # Alle Übungstypen
│   │   └── ui/              # Navbar, Notifications
│   ├── lib/
│   │   ├── prisma.ts        # DB Client
│   │   ├── spaced-repetition.ts  # SM-2 Algorithmus
│   │   └── training-generator.ts # Fragen-Generator
│   ├── store/index.ts       # Zustand (XP, Streak, Dark Mode)
│   └── types/index.ts       # TypeScript Typen
└── public/
    └── manifest.json        # PWA Manifest
```

---

## 🎮 Trainingsmodi

| Modus | Beschreibung | XP |
|---|---|---|
| 🃏 Karteikarten | Flip-Animation, Selbstbewertung | 5 |
| 📖 Klassisch | Wort → Übersetzung eingeben | 10 |
| ↩️ Umgekehrt | Übersetzung → Wort eingeben | 12 |
| ☑️ Multiple Choice | 4 Antwortoptionen | 8 |
| ✏️ Lückentext | Wort im Satz ergänzen | 15 |
| ⌨️ Tippen | Fuzzy-Match Autokorrektur | 18 |
| 🔤 Buchstabieren | Exakte Schreibweise | 22 |
| 🔀 Satzbau | Wörter in richtige Reihenfolge | 20 |
| ⚡ Blitzmodus | 5 Sekunden Zeitdruck | 25 |
| 🎯 Zuordnen | Paare finden | 12 |

---

## 🧠 Spaced Repetition (SM-2)

Die App implementiert den **SM-2 Algorithmus**:
- Jedes Wort hat einen `easeFactor` (Startwert 2.5) und ein `interval` (Tage bis zur Wiederholung)
- Richtige Antworten verlängern das Intervall, falsche setzen es zurück
- `masteryLevel` 0–5 zeigt den Lernfortschritt pro Wort

---

## 📊 Features

- ✅ 10 Trainingsmodi mit automatischer Fragengenerierung
- ✅ SM-2 Spaced Repetition Algorithmus
- ✅ XP-System mit Level-Aufstieg
- ✅ Streak-Tracking (tägliche Lernkette)
- ✅ Analytics Dashboard mit Recharts
- ✅ Aktivitäts-Heatmap (12 Wochen)
- ✅ Import/Export als JSON
- ✅ Dark Mode (Standard)
- ✅ Mobile First Design
- ✅ KI-Beispielsatz-Generierung (Mock)
- ✅ Fuzzy-Matching beim Tippen (Levenshtein)
- ✅ PWA-ready (manifest.json)

---

## 🛠 Nützliche Befehle

```bash
npm run dev          # Entwicklungsserver starten
npm run build        # Produktions-Build
npm run db:push      # Schema in DB schreiben
npm run db:seed      # Beispieldaten laden
npm run db:studio    # Prisma Studio (DB Browser)
```

---

## 📦 Import-Format (JSON)

```json
{
  "name": "Mein Vokabelset",
  "sourceLanguage": "Englisch",
  "targetLanguage": "Deutsch",
  "words": [
    {
      "word": "apple",
      "translation": "Apfel",
      "example": "I eat an apple every day.",
      "category": "Lebensmittel",
      "difficulty": 1
    }
  ]
}
```

---

## 🔧 Technologie-Stack

- **Framework**: Next.js 14 (App Router)
- **Sprache**: TypeScript
- **Styling**: Tailwind CSS + CSS Variables
- **State**: Zustand (mit localStorage Persistenz)
- **Datenbank**: Prisma + SQLite
- **Charts**: Recharts
- **Animationen**: CSS (Flip-Cards, Bounce, Shake)
- **Fuzzy-Match**: Levenshtein-Distanz (eigene Impl.)
