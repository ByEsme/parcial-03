import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Book } from '../models/book.model';
import { BookService } from './book.service';
import { CartService } from './cart.service';

const STORAGE_KEY = 'booknook.cart.v1';

describe('CartService', () => {
  let books: BookService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    books = TestBed.inject(BookService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('adds books, avoids duplicates and calculates totals', () => {
    const cart = TestBed.inject(CartService);
    const nineteenEightyFour = books.getById('1984')!;
    const dune = books.getById('dune')!;

    expect(cart.add(nineteenEightyFour)).toBe(true);
    expect(cart.add(nineteenEightyFour)).toBe(true);
    expect(cart.add(dune)).toBe(true);

    expect(cart.lines().length).toBe(2);
    expect(cart.quantityFor('1984')).toBe(2);
    expect(cart.units()).toBe(3);
    expect(cart.totalCents()).toBe(nineteenEightyFour.price!.amountCents * 2 + dune.price!.amountCents);
    expect(cart.lines()[0].lineTotalCents).toBe(nineteenEightyFour.price!.amountCents * 2);
  });

  it('adds titles from the original catalogue and every special collection', () => {
    const cart = TestBed.inject(CartService);
    const samples = [
      books.getById('1984')!,
      books.getById('cuentos-de-barro')!,
      books.getById('caperucita-roja')!,
      books.getById('la-liebre-y-la-tortuga')!,
    ];

    for (const book of samples) {
      expect(book.price).not.toBeNull();
      expect(cart.add(book)).toBe(true);
    }

    expect(cart.lines().length).toBe(4);
    expect(cart.units()).toBe(4);
    expect(cart.totalCents()).toBe(
      samples.reduce((total, book) => total + book.price!.amountCents, 0),
    );

    expect(cart.add(samples[1])).toBe(true);
    expect(cart.lines().length).toBe(4);
    expect(cart.quantityFor(samples[1].id)).toBe(2);
    expect(cart.units()).toBe(5);
  });

  it('increments, decrements and removes a line without dropping another duplicate', () => {
    const cart = TestBed.inject(CartService);
    const book = books.getById('habitos-atomicos')!;
    cart.add(book);

    cart.increment(book.id);
    expect(cart.quantityFor(book.id)).toBe(2);
    expect(cart.lines().length).toBe(1);

    cart.decrement(book.id);
    expect(cart.quantityFor(book.id)).toBe(1);

    cart.decrement(book.id);
    expect(cart.quantityFor(book.id)).toBe(0);
    expect(cart.lines().length).toBe(0);

    cart.add(book);
    cart.remove(book.id);
    expect(cart.lines().length).toBe(0);
  });

  it('caps each line at 99 units and clears the entire cart', () => {
    const cart = TestBed.inject(CartService);
    const book = books.getById('sapiens')!;

    cart.add(book, 150);
    expect(cart.quantityFor(book.id)).toBe(99);

    cart.setQuantity(book.id, 0);
    expect(cart.quantityFor(book.id)).toBe(0);

    cart.add(books.getById('dune')!);
    cart.clear();
    expect(cart.lines().length).toBe(0);
    expect(cart.units()).toBe(0);
    expect(cart.totalCents()).toBe(0);
  });

  it('refuses to add a book without an available price', () => {
    const cart = TestBed.inject(CartService);
    const priced = books.getById('1984')!;
    const pending: Book = { ...priced, id: 'pending-book', price: null };

    expect(cart.add(pending)).toBe(false);
    expect(cart.lines().length).toBe(0);
  });

  it('restores valid persisted lines and ignores unknown books', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        items: [
          { bookId: '1984', quantity: 2 },
          { bookId: 'unknown-book', quantity: 5 },
          { bookId: 'dune', quantity: 0 },
        ],
      }),
    );

    const cart = TestBed.inject(CartService);

    expect(cart.quantityFor('1984')).toBe(2);
    expect(cart.quantityFor('unknown-book')).toBe(0);
    expect(cart.quantityFor('dune')).toBe(1);
    expect(cart.units()).toBe(3);
  });

  it('persists only book ids and quantities after a change', () => {
    const cart = TestBed.inject(CartService);
    cart.add(books.getById('1984')!, 2);
    TestBed.inject(ApplicationRef).tick();

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as {
      version: number;
      items: { bookId: string; quantity: number }[];
    };

    expect(stored.version).toBe(1);
    expect(stored.items).toEqual([{ bookId: '1984', quantity: 2 }]);
  });
});
