import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { CATALOGUE_CATEGORIES, CatalogueBook } from '../models/CatalogueBook.js';

dotenv.config();

async function validateCatalogue() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('Missing MONGODB_URI environment variable.');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  const books = await CatalogueBook.find({}).lean();

  const total = books.length;
  const uniqueTitles = new Set();
  const isbnCounts = new Map();
  const categoryCounts = new Map(CATALOGUE_CATEGORIES.map((c) => [c, 0]));

  let missingTitles = 0;
  let missingAuthors = 0;
  let missingDescriptions = 0;
  let missingCoverImages = 0;
  let invalidYears = 0;
  const currentYear = new Date().getFullYear() + 1;

  for (const book of books) {
    if (!book.title || !book.title.trim()) {
      missingTitles += 1;
    } else {
      uniqueTitles.add(book.title.trim().toLowerCase());
    }

    if (!book.author || !book.author.trim()) {
      missingAuthors += 1;
    }

    if (!book.description || !book.description.trim()) {
      missingDescriptions += 1;
    }

    if (!book.coverImage || !/^https?:\/\//.test(book.coverImage)) {
      missingCoverImages += 1;
    }

    if (
      book.publishedYear !== null &&
      book.publishedYear !== undefined &&
      (!Number.isInteger(book.publishedYear) ||
        book.publishedYear < 1400 ||
        book.publishedYear > currentYear)
    ) {
      invalidYears += 1;
    }

    if (book.isbn && book.isbn.trim()) {
      const normalized = book.isbn.trim().toUpperCase();
      isbnCounts.set(normalized, (isbnCounts.get(normalized) || 0) + 1);
    }

    categoryCounts.set(
      book.category,
      (categoryCounts.get(book.category) || 0) + 1
    );
  }

  let duplicateIsbns = 0;
  for (const count of isbnCounts.values()) {
    if (count > 1) duplicateIsbns += 1;
  }

  console.log('\n=== Catalogue Data Quality Report ===');
  console.log(`Total records in DB:    ${total}`);
  console.log(`Unique titles:          ${uniqueTitles.size}`);
  console.log(`Duplicate ISBNs:        ${duplicateIsbns}`);
  console.log(`Missing titles:         ${missingTitles}`);
  console.log(`Missing authors:        ${missingAuthors}`);
  console.log(`Missing descriptions:   ${missingDescriptions}`);
  console.log(`Missing cover images:   ${missingCoverImages}`);
  console.log(`Invalid publish years:  ${invalidYears}`);
  console.log('\n--- Category Distribution ---');
  for (const [category, count] of categoryCounts.entries()) {
    console.log(`${category}: ${count}`);
  }

  await mongoose.connection.close();
}

validateCatalogue().catch((error) => {
  console.error('Catalogue validation failed:', error.message);
  process.exit(1);
});
