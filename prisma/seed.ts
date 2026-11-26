// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create user stats
  await prisma.userStats.upsert({
    where: { id: 'default' },
    create: { id: 'default', totalXP: 0, currentStreak: 0, longestStreak: 0, level: 1 },
    update: {},
  });

  // Create example vocab set
  const set = await prisma.vocabSet.create({
    data: {
      name: 'Englisch Basics',
      description: 'Grundlegende englische Vokabeln für Einsteiger',
      sourceLanguage: 'Englisch',
      targetLanguage: 'Deutsch',
      color: '#6366f1',
    },
  });

  const words = [
    { word: 'apple', translation: 'Apfel', example: 'I eat an apple every day.', category: 'Lebensmittel', difficulty: 1 },
    { word: 'house', translation: 'Haus', example: 'My house is big and comfortable.', category: 'Gebäude', difficulty: 1 },
    { word: 'beautiful', translation: 'schön', example: 'The sunset is beautiful tonight.', category: 'Adjektive', difficulty: 2 },
    { word: 'knowledge', translation: 'Wissen', example: 'Knowledge is power.', category: 'Abstraktes', difficulty: 3 },
    { word: 'ambiguous', translation: 'zweideutig', example: 'His answer was ambiguous.', category: 'Adjektive', difficulty: 4 },
    { word: 'ephemeral', translation: 'vergänglich', example: 'Fame can be ephemeral.', category: 'Adjektive', difficulty: 5 },
    { word: 'run', translation: 'laufen', example: 'I run every morning.', category: 'Verben', difficulty: 1 },
    { word: 'friend', translation: 'Freund', example: 'She is my best friend.', category: 'Personen', difficulty: 1 },
    { word: 'weather', translation: 'Wetter', example: 'The weather is nice today.', category: 'Natur', difficulty: 2 },
    { word: 'library', translation: 'Bibliothek', example: 'I study in the library.', category: 'Gebäude', difficulty: 2 },
    { word: 'necessary', translation: 'notwendig', example: 'Is it necessary to attend?', category: 'Adjektive', difficulty: 3 },
    { word: 'persevere', translation: 'durchhalten', example: 'You must persevere to succeed.', category: 'Verben', difficulty: 4 },
  ];

  for (const w of words) {
    await prisma.word.create({ data: { ...w, setId: set.id } });
  }

  // Create a second set
  const set2 = await prisma.vocabSet.create({
    data: {
      name: 'Spanisch Reise',
      description: 'Wichtige Vokabeln für deine Spanienreise',
      sourceLanguage: 'Spanisch',
      targetLanguage: 'Deutsch',
      color: '#ef4444',
    },
  });

  const spanishWords = [
    { word: 'hola', translation: 'Hallo', example: '¡Hola! ¿Cómo estás?', category: 'Begrüßung', difficulty: 1 },
    { word: 'gracias', translation: 'Danke', example: 'Muchas gracias por tu ayuda.', category: 'Höflichkeit', difficulty: 1 },
    { word: 'por favor', translation: 'Bitte', example: 'Por favor, ayúdame.', category: 'Höflichkeit', difficulty: 1 },
    { word: 'agua', translation: 'Wasser', example: 'Quiero un vaso de agua.', category: 'Lebensmittel', difficulty: 1 },
    { word: 'hotel', translation: 'Hotel', example: 'El hotel está en el centro.', category: 'Reise', difficulty: 1 },
    { word: 'playa', translation: 'Strand', example: 'La playa es muy bonita.', category: 'Natur', difficulty: 2 },
  ];

  for (const w of spanishWords) {
    await prisma.word.create({ data: { ...w, setId: set2.id } });
  }

  console.log(`✅ Created 2 vocab sets with ${words.length + spanishWords.length} words`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
