import { Injectable, computed } from '@angular/core';
import { CATALOG, CATEGORIES } from '../data/catalog.data';
import { Book, Category, CategoryId } from '../models/book.model';

export type SortOption = 'relevance' | 'title' | 'price-asc' | 'price-desc';

export interface CatalogFilters {
  query: string;
  category: CategoryId | 'all';
  sort: SortOption;
  onlyPriced: boolean;
}

export interface AuthorSummary {
  name: string;
  count: number;
  category: CategoryId;
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

@Injectable({ providedIn: 'root' })
export class BookService {
  readonly books: readonly Book[] = CATALOG;
  readonly categories: readonly Category[] = CATEGORIES;

  readonly featured = computed(() => this.books.filter((book) => book.featured));
  readonly newArrivals = computed(() => this.books.filter((book) => book.newArrival));

  readonly salvadoranBooks = computed(() =>
    this.books.filter((book) => book.category === 'literatura-salvadorena'),
  );
  readonly classicTales = computed(() =>
    this.books.filter((book) => book.category === 'cuentos-clasicos'),
  );
  readonly fables = computed(() => this.books.filter((book) => book.category === 'fabulas'));
  readonly internationalFables = computed(() =>
    this.fables().filter((book) => !book.salvadoranFable),
  );
  readonly salvadoranFables = computed(() =>
    this.fables().filter((book) => book.salvadoranFable),
  );

  readonly authors = computed<AuthorSummary[]>(() => {
    const map = new Map<string, AuthorSummary>();
    for (const book of this.books) {
      for (const name of book.authors) {
        const current = map.get(name);
        if (current) {
          current.count += 1;
        } else {
          map.set(name, { name, count: 1, category: book.category });
        }
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  });

  getById(id: string): Book | undefined {
    return this.books.find((book) => book.id === id);
  }

  categoryLabel(id: CategoryId): string {
    return this.categories.find((category) => category.id === id)?.label ?? id;
  }

  categoryCount(id: CategoryId): number {
    return this.books.filter((book) => book.category === id).length;
  }

  filter(filters: CatalogFilters): Book[] {
    const query = normalize(filters.query);
    const terms = query.split(/\s+/).filter(Boolean);

    const result = this.books.filter((book) => {
      if (filters.category !== 'all' && book.category !== filters.category) {
        return false;
      }
      if (filters.onlyPriced && !book.price) {
        return false;
      }
      if (terms.length === 0) {
        return true;
      }
      const haystack = normalize(
        [
          book.title,
          book.subtitle ?? '',
          book.authors.join(' '),
          book.isbn13,
          book.publisher,
          this.categoryLabel(book.category),
        ].join(' '),
      );
      return terms.every((term) => haystack.includes(term));
    });

    switch (filters.sort) {
      case 'title':
        return result.sort((a, b) => a.title.localeCompare(b.title, 'es', { sensitivity: 'base' }));
      case 'price-asc':
        return result.sort((a, b) => (a.price?.amountCents ?? Infinity) - (b.price?.amountCents ?? Infinity));
      case 'price-desc':
        return result.sort((a, b) => (b.price?.amountCents ?? -Infinity) - (a.price?.amountCents ?? -Infinity));
      default:
        return result;
    }
  }
}
