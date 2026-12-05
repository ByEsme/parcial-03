import { TestBed } from '@angular/core/testing';
import { BookService, CatalogFilters } from './book.service';

describe('BookService', () => {
  let service: BookService;

  const filters = (overrides: Partial<CatalogFilters> = {}): CatalogFilters => ({
    query: '',
    category: 'all',
    sort: 'relevance',
    onlyPriced: false,
    ...overrides,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookService);
  });

  it('contains the original catalogue plus the three verified special collections', () => {
    expect(service.books.length).toBe(70);
    expect(service.categories.length).toBe(12);
    expect(service.categoryCount('literatura-salvadorena')).toBe(13);
    expect(service.categoryCount('cuentos-clasicos')).toBe(12);
    expect(service.categoryCount('fabulas')).toBe(9);

    for (const category of service.categories) {
      expect(service.categoryCount(category.id)).toBeGreaterThan(0);
    }
  });

  it('keeps at least ten verified Salvadoran works and separates Salvadoran fables', () => {
    expect(service.salvadoranBooks().length).toBeGreaterThanOrEqual(10);
    expect(service.salvadoranBooks().every((book) => book.category === 'literatura-salvadorena')).toBe(
      true,
    );
    expect(service.salvadoranBooks().map((book) => book.authors).flat()).toContain('Salarrué');

    expect(service.salvadoranFables().length).toBeGreaterThan(0);
    expect(service.salvadoranFables().every((book) => book.salvadoranFable === true)).toBe(true);
    expect(service.internationalFables().some((book) => book.salvadoranFable)).toBe(false);
  });

  it('searches by title, author, category and ISBN, ignoring accents and case', () => {
    expect(service.filter(filters({ query: '1984' })).map((book) => book.id)).toContain('1984');
    expect(service.filter(filters({ query: 'garcia marquez' })).map((book) => book.id)).toEqual([
      'cien-anos-de-soledad',
    ]);
    expect(service.filter(filters({ query: '9788418933011' })).map((book) => book.id)).toEqual([
      '1984',
    ]);
    expect(service.filter(filters({ query: 'caperucita' })).map((book) => book.id)).toContain(
      'caperucita-roja',
    );
    expect(
      service.filter(filters({ query: 'horacio castellanos moya' })).map((book) => book.id),
    ).toEqual(
      expect.arrayContaining(['el-asco', 'la-diabla-en-el-espejo', 'el-arma-en-el-hombre']),
    );
    expect(
      service.filter(filters({ query: 'literatura salvadorena' })).every(
        (book) => book.category === 'literatura-salvadorena',
      ),
    ).toBe(true);
    expect(
      service.filter(filters({ query: 'fabulas' })).every((book) => book.category === 'fabulas'),
    ).toBe(true);
  });

  it('filters by category and combines it with search terms', () => {
    const technology = service.filter(filters({ category: 'tecnologia' }));
    expect(technology.length).toBe(4);
    expect(technology.every((book) => book.category === 'tecnologia')).toBe(true);

    const result = service.filter(filters({ category: 'tecnologia', query: 'codigo' }));
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((book) => book.category === 'tecnologia')).toBe(true);
  });

  it('sorts priced books by title and price in both directions', () => {
    const byTitle = service.filter(filters({ sort: 'title' }));
    const titles = byTitle.map((book) => book.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })));

    const ascending = service.filter(filters({ sort: 'price-asc', onlyPriced: true }));
    for (let index = 1; index < ascending.length; index += 1) {
      expect(ascending[index - 1].price!.amountCents).toBeLessThanOrEqual(
        ascending[index].price!.amountCents,
      );
    }

    const descending = service.filter(filters({ sort: 'price-desc', onlyPriced: true }));
    for (let index = 1; index < descending.length; index += 1) {
      expect(descending[index - 1].price!.amountCents).toBeGreaterThanOrEqual(
        descending[index].price!.amountCents,
      );
    }
  });

  it('keeps identifiers unique and every special title traceable to a bibliographic source', () => {
    const ids = service.books.map((book) => book.id);
    expect(new Set(ids).size).toBe(ids.length);

    const isbns = service.books.map((book) => book.isbn13).filter(Boolean);
    expect(new Set(isbns).size).toBe(isbns.length);

    const special = service.books.filter((book) =>
      ['literatura-salvadorena', 'cuentos-clasicos', 'fabulas'].includes(book.category),
    );
    expect(special.length).toBe(34);
    expect(special.every((book) => Boolean(book.sourceUrl))).toBe(true);
    expect(special.every((book) => book.price !== null && book.price.amountCents > 0)).toBe(true);
    expect(special.every((book) => book.cover === '' || book.cover.startsWith('/covers/'))).toBe(
      true,
    );
    expect(special.every((book) => book.authors.length > 0)).toBe(true);
  });

  it('returns an empty list when no book matches and keeps every title purchasable', () => {
    expect(service.filter(filters({ query: 'libro que no existe' }))).toEqual([]);
    expect(service.books.every((book) => book.availability === 'pending-confirmation')).toBe(true);
    expect(service.books.every((book) => book.price !== null && book.price.amountCents > 0)).toBe(
      true,
    );
  });
});
