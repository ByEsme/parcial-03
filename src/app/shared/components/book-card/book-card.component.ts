import { Component, inject, input, output } from '@angular/core';
import { Book } from '../../../core/models/book.model';
import { BookService } from '../../../core/services/book.service';
import { ShoppingService } from '../../../core/services/shopping.service';
import { MoneyPipe } from '../../pipes/money.pipe';

@Component({
  selector: 'app-book-card',
  imports: [MoneyPipe],
  template: `
    <article class="card">
      <button
        type="button"
        class="cover-wrap"
        (click)="view.emit(book())"
        [attr.aria-label]="'Ver detalles de ' + book().title"
      >
        @if (book().cover; as cover) {
          <img
            class="cover"
            [src]="cover"
            [alt]="'Portada de ' + book().title"
            width="300"
            height="450"
            loading="lazy"
          />
        } @else {
          <span class="cover-placeholder" role="img" [attr.aria-label]="'Portada no disponible: ' + book().title">
            <span class="placeholder-mark" aria-hidden="true">✦</span>
            <strong>{{ book().title }}</strong>
            <small>Portada no disponible</small>
          </span>
        }
        @if (book().newArrival) {
          <span class="flag">Novedad</span>
        }
      </button>

      <div class="body">
        <span class="category">{{ categoryLabel() }}</span>

        <h3 class="title">
          <button type="button" (click)="view.emit(book())">{{ book().title }}</button>
        </h3>
        <p class="author">{{ book().authors.join(', ') }}</p>

        <div class="price-row">
          @if (book().price; as price) {
            <span class="price">{{ price.amountCents | money }}</span>
            <span class="verified" [title]="'Precio de demostración · ficha en ' + price.retailer">Precio demo</span>
          } @else {
            <span class="price pending" [title]="book().priceNote ?? 'Precio por consultar'">Precio por consultar</span>
          }
        </div>

        <p class="availability">
          <span class="dot" aria-hidden="true"></span>
          Disponibilidad por confirmar
        </p>

        <div class="actions">
          <button type="button" class="btn btn-ghost btn-sm" (click)="view.emit(book())">
            Ver detalles
          </button>
          <button
            type="button"
            class="btn btn-solid btn-sm add"
            title="Agregar al carrito"
            (click)="add()"
          >
            <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            </svg>
            Agregar al carrito
          </button>
        </div>
      </div>
    </article>
  `,
  styles: [
    `
      .card {
        display: flex;
        flex-direction: column;
        height: 100%;
        overflow: hidden;
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        background: var(--white);
        box-shadow: var(--shadow-sm);
        transition: transform 0.3s var(--ease), box-shadow 0.3s ease, border-color 0.3s ease;
      }
      .cover-wrap {
        position: relative;
        display: block;
        width: 100%;
        padding: 12px 12px 0;
        border: 0;
        background: linear-gradient(160deg, var(--cream-100), var(--cream-50));
      }
      .cover {
        width: 100%;
        aspect-ratio: 2 / 3;
        object-fit: contain;
        border-radius: 6px 10px 10px 6px;
        box-shadow: 0 14px 28px rgba(11, 27, 51, 0.18);
        transition: transform 0.35s var(--ease);
      }
      .cover-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        width: 100%;
        aspect-ratio: 2 / 3;
        padding: 22px;
        border: 1px solid var(--rose-200);
        border-radius: 6px 10px 10px 6px;
        background:
          radial-gradient(circle at 50% 18%, rgba(255, 255, 255, 0.85), transparent 42%),
          linear-gradient(160deg, var(--rose-50), var(--lavender-100));
        color: var(--wine-700);
        text-align: center;
        box-shadow: 0 14px 28px rgba(11, 27, 51, 0.12);
      }
      .placeholder-mark {
        color: var(--gold-600);
        font-size: 1.4rem;
      }
      .cover-placeholder strong {
        max-width: 16ch;
        font-family: var(--font-serif);
        font-size: clamp(1rem, 2vw, 1.35rem);
        line-height: 1.15;
      }
      .cover-placeholder small {
        color: var(--muted);
        font-size: 0.62rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .flag {
        position: absolute;
        top: 20px;
        left: 20px;
        padding: 5px 10px;
        border-radius: var(--radius-pill);
        background: var(--wine-600);
        color: var(--white);
        font-size: 0.63rem;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
      }
      .body {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 5px;
        padding: 16px 16px 18px;
      }
      .category {
        color: var(--wine-600);
        font-size: 0.64rem;
        font-weight: 700;
        letter-spacing: 0.13em;
        text-transform: uppercase;
      }
      .title {
        min-height: 2.5em;
        font-size: 1.02rem;
        line-height: 1.25;
        letter-spacing: -0.015em;
      }
      .title button {
        display: -webkit-box;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: left;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .title button:hover {
        color: var(--green-700);
      }
      .author {
        color: var(--muted);
        font-size: 0.8rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .price-row {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 8px;
      }
      .price {
        font-family: var(--font-serif);
        font-size: 1.2rem;
        font-weight: 600;
        letter-spacing: -0.02em;
      }
      .price.pending {
        color: var(--muted);
        font-size: 0.98rem;
      }
      .verified {
        color: var(--green-700);
        font-size: 0.62rem;
        font-weight: 700;
        letter-spacing: 0.07em;
        text-transform: uppercase;
      }
      .availability {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--muted);
        font-size: 0.7rem;
      }
      .dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--gold-600);
      }
      .actions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-top: 14px;
      }
      .actions .btn {
        min-width: 0;
        padding-inline: 6px;
        font-size: 0.7rem;
        line-height: 1.2;
        white-space: normal;
        text-align: center;
      }
      .add {
        gap: 4px;
      }
      .add .icon {
        width: 15px;
        height: 15px;
      }
      @media (hover: hover) {
        .card:hover {
          transform: translateY(-6px);
          border-color: var(--cream-300);
          box-shadow: var(--shadow-md);
        }
        .card:hover .cover {
          transform: scale(1.025);
        }
        .cover-wrap:hover .cover {
          transform: scale(1.03);
        }
      }
      @media (max-width: 520px) {
        .actions {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class BookCardComponent {
  private readonly bookService = inject(BookService);
  private readonly shopping = inject(ShoppingService);

  readonly book = input.required<Book>();
  readonly view = output<Book>();

  protected categoryLabel(): string {
    return this.bookService.categoryLabel(this.book().category);
  }

  protected add(): void {
    this.shopping.add(this.book());
  }
}
