import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Book, CartLine } from '../models/book.model';
import { BookService } from './book.service';

const STORAGE_KEY = 'booknook.cart.v1';
const MAX_PER_LINE = 99;

interface PersistedCart {
  version: 1;
  items: { bookId: string; quantity: number }[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly bookService = inject(BookService);
  private readonly quantities = signal<ReadonlyMap<string, number>>(this.restore());

  readonly isOpen = signal(false);

  readonly lines = computed<CartLine[]>(() => {
    const result: CartLine[] = [];
    for (const [bookId, quantity] of this.quantities()) {
      const book = this.bookService.getById(bookId);
      if (!book?.price) {
        continue;
      }
      result.push({
        book,
        quantity,
        lineTotalCents: book.price.amountCents * quantity,
      });
    }
    return result;
  });

  readonly units = computed(() => this.lines().reduce((total, line) => total + line.quantity, 0));

  readonly totalCents = computed(() =>
    this.lines().reduce((total, line) => total + line.lineTotalCents, 0),
  );

  readonly itemCount = computed(() => this.lines().length);

  constructor() {
    effect(() => this.persist(this.quantities()));
  }

  quantityFor(bookId: string): number {
    return this.quantities().get(bookId) ?? 0;
  }

  add(book: Book, quantity = 1): boolean {
    if (!book.price || quantity <= 0) {
      return false;
    }
    this.mutate((draft) => {
      const next = Math.min((draft.get(book.id) ?? 0) + Math.floor(quantity), MAX_PER_LINE);
      draft.set(book.id, next);
    });
    return true;
  }

  increment(bookId: string): void {
    this.mutate((draft) => {
      const current = draft.get(bookId);
      if (current === undefined) {
        return;
      }
      draft.set(bookId, Math.min(current + 1, MAX_PER_LINE));
    });
  }

  decrement(bookId: string): void {
    this.mutate((draft) => {
      const current = draft.get(bookId);
      if (current === undefined) {
        return;
      }
      if (current <= 1) {
        draft.delete(bookId);
      } else {
        draft.set(bookId, current - 1);
      }
    });
  }

  setQuantity(bookId: string, quantity: number): void {
    this.mutate((draft) => {
      if (!draft.has(bookId)) {
        return;
      }
      const next = Math.floor(quantity);
      if (!Number.isFinite(next) || next <= 0) {
        draft.delete(bookId);
        return;
      }
      draft.set(bookId, Math.min(next, MAX_PER_LINE));
    });
  }

  remove(bookId: string): void {
    this.mutate((draft) => draft.delete(bookId));
  }

  clear(): void {
    this.quantities.set(new Map());
  }

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    this.isOpen.update((open) => !open);
  }

  private mutate(change: (draft: Map<string, number>) => void): void {
    const draft = new Map(this.quantities());
    change(draft);
    this.quantities.set(draft);
  }

  private persist(map: ReadonlyMap<string, number>): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    const payload: PersistedCart = {
      version: 1,
      items: [...map].map(([bookId, quantity]) => ({ bookId, quantity })),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Almacenamiento no disponible (modo privado, cuota): el carrito sigue en memoria.
    }
  }

  private restore(): ReadonlyMap<string, number> {
    const empty = new Map<string, number>();
    if (typeof localStorage === 'undefined') {
      return empty;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return empty;
      }
      const data: unknown = JSON.parse(raw);
      if (!isRecord(data) || data['version'] !== 1 || !Array.isArray(data['items'])) {
        return empty;
      }
      const map = new Map<string, number>();
      for (const item of data['items']) {
        if (!isRecord(item)) {
          continue;
        }
        const bookId = item['bookId'];
        const quantity = item['quantity'];
        if (typeof bookId !== 'string' || typeof quantity !== 'number') {
          continue;
        }
        const book = this.bookService.getById(bookId);
        if (!book?.price) {
          continue;
        }
        const safeQuantity = Math.min(Math.max(Math.floor(quantity), 1), MAX_PER_LINE);
        map.set(bookId, safeQuantity);
      }
      return map;
    } catch {
      return empty;
    }
  }
}
