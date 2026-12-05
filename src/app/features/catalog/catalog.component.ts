import { Component, computed, inject, output } from '@angular/core';
import { Book, CategoryId } from '../../core/models/book.model';
import { BookService, SortOption } from '../../core/services/book.service';
import { CatalogStateService } from '../../core/services/catalog-state.service';
import { BookCardComponent } from '../../shared/components/book-card/book-card.component';

@Component({
  selector: 'app-catalog',
  imports: [BookCardComponent],
  template: `
    <section id="catalogo" class="section catalog">
      <div class="container">
        <div class="head">
          <div>
            <p class="kicker">Catálogo</p>
            <h2 class="section-title">Encuentra tu próxima lectura</h2>
            <p class="section-note">
              {{ totalBooks() }} títulos reales organizados por género. Busca por título, autor,
              categoría o ISBN y filtra sin recargar la página.
            </p>
          </div>
          <p class="result-count" aria-live="polite">
            <strong>{{ results().length }}</strong> resultados
          </p>
        </div>

        <div class="toolbar">
          <div class="search-field">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.6" />
              <path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
            <label class="sr-only" for="catalog-search">Buscar por título, autor, categoría o ISBN</label>
            <input
              id="catalog-search"
              type="search"
              placeholder="Título, autor, categoría o ISBN…"
              [value]="state.query()"
              (input)="onQuery($event)"
            />
            @if (state.query()) {
              <button type="button" class="clear" aria-label="Limpiar búsqueda" (click)="clearQuery()">
                ×
              </button>
            }
          </div>

          <label class="sort">
            <span>Ordenar por</span>
            <select [value]="state.sort()" (change)="onSort($event)">
              <option value="relevance">Relevancia</option>
              <option value="title">Título A–Z</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
            </select>
          </label>

          <button
            type="button"
            class="price-toggle"
            [class.active]="state.onlyPriced()"
            [attr.aria-pressed]="state.onlyPriced()"
            (click)="state.toggleOnlyPriced()"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h16M7 12h10M10 17h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
            </svg>
            Solo con precio
          </button>
        </div>

        <div class="chips" role="group" aria-label="Filtrar por categoría">
          <button
            type="button"
            class="chip"
            [class.active]="state.category() === 'all'"
            [attr.aria-pressed]="state.category() === 'all'"
            (click)="state.setCategory('all')"
          >
            Todos <span>{{ totalBooks() }}</span>
          </button>
          @for (category of categories; track category.id) {
            <button
              type="button"
              class="chip"
              [class.active]="state.category() === category.id"
              [attr.aria-pressed]="state.category() === category.id"
              (click)="selectCategory(category.id)"
            >
              {{ category.label }} <span>{{ countFor(category.id) }}</span>
            </button>
          }
        </div>

        @if (results().length === 0) {
          <div class="empty">
            <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <circle cx="28" cy="28" r="16" stroke="currentColor" stroke-width="1.6" />
              <path d="M40 40l12 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
            </svg>
            <h3>No encontramos coincidencias</h3>
            <p>Prueba con otro título, autor o ISBN, o limpia los filtros activos.</p>
            <button type="button" class="btn btn-outline btn-sm" (click)="reset()">
              Limpiar filtros
            </button>
          </div>
        } @else {
          <div class="grid">
            @for (book of results(); track book.id) {
              <app-book-card [book]="book" (view)="viewBook.emit($event)" />
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .catalog {
        background: var(--cream-50);
        scroll-margin-top: 90px;
      }
      .head {
        display: flex;
        align-items: end;
        justify-content: space-between;
        gap: 24px;
        margin-bottom: 28px;
      }
      .result-count {
        padding-bottom: 6px;
        color: var(--muted);
        font-size: 0.78rem;
        white-space: nowrap;
      }
      .result-count strong {
        color: var(--ink);
        font-family: var(--font-serif);
        font-size: 1.25rem;
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        background: var(--white);
        box-shadow: var(--shadow-sm);
      }
      .search-field {
        display: flex;
        align-items: center;
        gap: 9px;
        flex: 1;
        min-width: 0;
        padding: 8px 12px;
        border: 1px solid var(--line);
        border-radius: var(--radius-pill);
        color: var(--muted);
        background: var(--cream-50);
      }
      .search-field:focus-within {
        border-color: var(--green-600);
        box-shadow: 0 0 0 3px rgba(47, 101, 72, 0.1);
      }
      .search-field svg {
        width: 18px;
        height: 18px;
        flex: none;
      }
      .search-field input {
        width: 100%;
        min-width: 0;
        padding: 0;
        border: 0;
        outline: 0;
        background: transparent;
        font-size: 0.86rem;
      }
      .clear {
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: var(--cream-200);
        color: var(--ink);
        font-size: 1rem;
        line-height: 1;
      }
      .sort {
        display: flex;
        align-items: center;
        gap: 8px;
        padding-left: 12px;
        border-left: 1px solid var(--line);
        color: var(--muted);
        font-size: 0.7rem;
        white-space: nowrap;
      }
      .sort select {
        padding: 8px 30px 8px 12px;
        border: 1px solid var(--line);
        border-radius: var(--radius-pill);
        background: var(--white);
        font-size: 0.76rem;
        cursor: pointer;
      }
      .price-toggle {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 9px 14px;
        border: 1px solid var(--line);
        border-radius: var(--radius-pill);
        background: transparent;
        color: var(--muted);
        font-size: 0.74rem;
        font-weight: 600;
        white-space: nowrap;
        transition: all 0.2s ease;
      }
      .price-toggle svg {
        width: 15px;
        height: 15px;
      }
      .price-toggle:hover {
        border-color: var(--green-600);
        color: var(--green-700);
      }
      .price-toggle.active {
        border-color: var(--green-800);
        background: var(--green-800);
        color: var(--cream-50);
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 18px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 13px;
        border: 1px solid var(--line);
        border-radius: var(--radius-pill);
        background: var(--white);
        color: var(--ink);
        font-size: 0.74rem;
        font-weight: 500;
        transition: all 0.2s ease;
      }
      .chip span {
        color: var(--muted);
        font-size: 0.64rem;
      }
      .chip:hover {
        border-color: var(--green-600);
        color: var(--green-700);
      }
      .chip.active {
        border-color: var(--green-800);
        background: var(--green-800);
        color: var(--cream-50);
      }
      .chip.active span {
        color: var(--cream-200);
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 20px;
        margin-top: 30px;
      }
      .empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        margin-top: 30px;
        padding: 60px 20px;
        border: 1px dashed var(--cream-300);
        border-radius: var(--radius-md);
        background: var(--cream-100);
        text-align: center;
      }
      .empty svg {
        width: 48px;
        height: 48px;
        color: var(--cream-300);
      }
      .empty h3 {
        font-size: 1.35rem;
      }
      .empty p {
        max-width: 42ch;
        color: var(--muted);
        font-size: 0.84rem;
      }
      .empty .btn {
        margin-top: 6px;
      }
      @media (max-width: 1180px) {
        .grid {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
      }
      @media (max-width: 980px) {
        .grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .toolbar {
          flex-wrap: wrap;
        }
        .search-field {
          flex-basis: 100%;
        }
        .sort {
          border-left: 0;
          padding-left: 0;
        }
      }
      @media (max-width: 720px) {
        .head {
          flex-direction: column;
          align-items: flex-start;
          gap: 6px;
        }
        .grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }
        .toolbar {
          gap: 8px;
          padding: 10px;
        }
        .sort {
          flex: 1;
        }
        .sort select {
          width: 100%;
        }
      }
      @media (max-width: 420px) {
        .sort span {
          display: none;
        }
        .price-toggle {
          padding-inline: 10px;
        }
      }
    `,
  ],
})
export class CatalogComponent {
  private readonly bookService = inject(BookService);
  protected readonly state = inject(CatalogStateService);

  readonly viewBook = output<Book>();

  protected readonly categories = this.bookService.categories;
  protected readonly totalBooks = computed(() => this.bookService.books.length);
  protected readonly results = computed(() =>
    this.bookService.filter({
      query: this.state.query(),
      category: this.state.category(),
      sort: this.state.sort(),
      onlyPriced: this.state.onlyPriced(),
    }),
  );

  protected countFor(id: CategoryId): number {
    return this.bookService.categoryCount(id);
  }

  protected onQuery(event: Event): void {
    this.state.setQuery((event.target as HTMLInputElement).value);
  }

  protected clearQuery(): void {
    this.state.setQuery('');
  }

  protected onSort(event: Event): void {
    this.state.setSort((event.target as HTMLSelectElement).value as SortOption);
  }

  protected selectCategory(id: CategoryId): void {
    this.state.setCategory(this.state.category() === id ? 'all' : id);
  }

  protected reset(): void {
    this.state.reset();
  }
}
