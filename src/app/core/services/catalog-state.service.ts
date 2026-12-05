import { Injectable, signal } from '@angular/core';
import { CategoryId } from '../models/book.model';
import { SortOption } from './book.service';

/**
 * Estado compartido del catálogo: permite que el buscador del encabezado,
 * las categorías y los autores controlen la misma vista sin recargar.
 */
@Injectable({ providedIn: 'root' })
export class CatalogStateService {
  readonly query = signal('');
  readonly category = signal<CategoryId | 'all'>('all');
  readonly sort = signal<SortOption>('relevance');
  readonly onlyPriced = signal(false);

  setQuery(query: string): void {
    this.query.set(query);
  }

  setCategory(category: CategoryId | 'all'): void {
    this.category.set(category);
  }

  setSort(sort: SortOption): void {
    this.sort.set(sort);
  }

  toggleOnlyPriced(): void {
    this.onlyPriced.update((value) => !value);
  }

  reset(): void {
    this.query.set('');
    this.category.set('all');
    this.sort.set('relevance');
    this.onlyPriced.set(false);
  }
}
