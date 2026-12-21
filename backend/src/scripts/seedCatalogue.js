import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { CatalogueBook } from '../models/CatalogueBook.js';

dotenv.config();

const TARGET_PER_CATEGORY = 65;

const CATEGORY_SUBJECTS = [
  {
    category: 'Programming and Software Development',
    subjects: ['programming', 'software_engineering', 'computer_science'],
  },
  {
    category: 'Artificial Intelligence and Machine Learning',
    subjects: ['artificial_intelligence', 'machine_learning', 'neural_networks'],
  },
  {
    category: 'Data Science',
    subjects: ['data_science', 'statistics', 'data_mining'],
  },
  {
    category: 'Cybersecurity',
    subjects: ['computer_security', 'cryptography', 'cybersecurity'],
  },
  {
    category: 'Engineering and Technology',
    subjects: ['engineering', 'technology', 'electrical_engineering'],
  },
  {
    category: 'Business and Management',
    subjects: ['business', 'management', 'entrepreneurship'],
  },
  {
    category: 'Personal Development',
    subjects: ['self_help', 'personal_development', 'productivity'],
  },
  {
    category: 'Science and Mathematics',
    subjects: ['science', 'mathematics', 'physics'],
  },
  {
    category: 'History and Biography',
    subjects: ['history', 'biography', 'world_history'],
  },
  {
    category: 'Fiction and Literature',
    subjects: ['fiction', 'classic_literature', 'science_fiction'],
  },
];

function normalizeKey(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function buildDescription(work, category) {
  const rawSubjects = Array.isArray(work.subject)
    ? work.subject
        .filter((item) => typeof item === 'string' && item.length <= 40)
        .slice(0, 4)
    : [];

  if (rawSubjects.length > 0) {
    return `${category} title exploring ${rawSubjects.join(', ')}.`;
  }

  return `Curated ${category.toLowerCase()} book sourced from Open Library.`;
}

function extractIsbn(work) {
  const list = Array.isArray(work.isbn) ? work.isbn : [];
  for (const candidate of list) {
    if (typeof candidate !== 'string') continue;
    const cleaned = candidate.replace(/[^0-9Xx]/g, '');
    if (cleaned.length === 10 || cleaned.length === 13) {
      return cleaned.toUpperCase();
    }
  }
  return null;
}

function extractYear(work) {
  const year = Number(work.first_publish_year);
  if (Number.isInteger(year) && year >= 1400 && year <= new Date().getFullYear() + 1) {
    return year;
  }
  return null;
}

function extractCoverUrl(work) {
  const coverId = Number(work.cover_i || work.cover_id);
  if (Number.isInteger(coverId) && coverId > 0) {
    return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
  }
  return null;
}

async function fetchSubjectWorks(subject, limit = 80) {
  const query = subject.replace(/_/g, ' ');
  const url = `https://openlibrary.org/search.json?q=subject:${encodeURIComponent(query)}&limit=${limit}&fields=title,author_name,first_publish_year,cover_i,isbn,subject`;
  const response = await fetch(url, {
    headers: { 'User-Agent': 'PersonalBookManager/1.0 (Educational Assignment)' },
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    throw new Error(`Open Library returned ${response.status} for subject "${subject}"`);
  }

  const data = await response.json();
  return Array.isArray(data.docs) ? data.docs : [];
}

async function collectBooks() {
  const seenSourceKeys = new Set();
  const seenIsbns = new Set();
  const books = [];
  let invalid = 0;
  let skipped = 0;

  for (const { category, subjects } of CATEGORY_SUBJECTS) {
    let categoryCount = 0;

    for (const subject of subjects) {
      if (categoryCount >= TARGET_PER_CATEGORY) break;

      let works = [];
      try {
        works = await fetchSubjectWorks(subject, 100);
      } catch (error) {
        console.warn(`Warning: ${error.message}`);
        continue;
      }

      for (const work of works) {
        if (categoryCount >= TARGET_PER_CATEGORY) break;

        const title = typeof work.title === 'string' ? work.title.trim() : '';
        const author =
          Array.isArray(work.author_name) &&
          typeof work.author_name[0] === 'string'
            ? work.author_name[0].trim()
            : '';

        if (!title || !author || title.length > 200 || author.length > 150) {
          invalid += 1;
          continue;
        }

        const sourceKey = `${normalizeKey(title)}::${normalizeKey(author)}`;
        if (!sourceKey || sourceKey === '::' || seenSourceKeys.has(sourceKey)) {
          skipped += 1;
          continue;
        }

        const isbn = extractIsbn(work);
        if (isbn && seenIsbns.has(isbn)) {
          skipped += 1;
          continue;
        }

        seenSourceKeys.add(sourceKey);
        if (isbn) seenIsbns.add(isbn);

        books.push({
          title,
          author,
          category,
          description: buildDescription(work, category),
          isbn,
          publishedYear: extractYear(work),
          coverImage: extractCoverUrl(work),
          sourceKey,
        });

        categoryCount += 1;
      }
    }

    console.log(`Collected ${categoryCount} books for "${category}"`);
  }

  return { books, invalid, skipped };
}

export async function seedCatalogueData() {
  console.log('Fetching genuine book metadata from Open Library...');
  const { books, invalid, skipped } = await collectBooks();
  console.log(
    `Fetched ${books.length} unique validated books (${skipped} skipped duplicates, ${invalid} invalid).`
  );

  await CatalogueBook.syncIndexes();

  let imported = 0;
  let updated = 0;
  let writeSkipped = 0;

  for (const book of books) {
    try {
      const result = await CatalogueBook.updateOne(
        { sourceKey: book.sourceKey },
        {
          $set: {
            title: book.title,
            author: book.author,
            category: book.category,
            description: book.description,
            isbn: book.isbn,
            publishedYear: book.publishedYear,
            coverImage: book.coverImage,
          },
          $setOnInsert: {
            sourceKey: book.sourceKey,
            isArchived: false,
          },
        },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        imported += 1;
      } else if (result.modifiedCount > 0) {
        updated += 1;
      } else {
        writeSkipped += 1;
      }
    } catch (error) {
      if (error.code === 11000) {
        writeSkipped += 1;
      } else {
        console.warn(`Failed to upsert "${book.title}": ${error.message}`);
      }
    }
  }

  const totalInDb = await CatalogueBook.countDocuments();

  console.log('\n--- Catalogue Seed Summary ---');
  console.log(`Imported (new):   ${imported}`);
  console.log(`Updated:          ${updated}`);
  console.log(`Skipped (dupes):  ${skipped + writeSkipped}`);
  console.log(`Invalid records:  ${invalid}`);
  console.log(`Total in DB:      ${totalInDb}`);

  return { imported, updated, skipped: skipped + writeSkipped, invalid, totalInDb };
}

export async function seedCatalogueIfEmpty() {
  try {
    const existingCount = await CatalogueBook.countDocuments();
    if (existingCount > 0) {
      return;
    }
    console.log('Catalogue is empty. Running automatic initial seed from Open Library...');
    await seedCatalogueData();
  } catch (error) {
    console.error('Automatic catalogue seed failed:', error.message);
  }
}

async function runCli() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('Missing MONGODB_URI environment variable.');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB.');
  await seedCatalogueData();
  await mongoose.connection.close();
}

const isDirectExecution =
  process.argv[1] && process.argv[1].endsWith('seedCatalogue.js');

if (isDirectExecution) {
  runCli().catch((error) => {
    console.error('Catalogue seed failed:', error.message);
    process.exit(1);
  });
}
