import {
  Component,
  ElementRef,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Book } from '../../../core/models/book.model';
import { BookService } from '../../../core/services/book.service';
import { ShoppingService } from '../../../core/services/shopping.service';
import { MoneyPipe } from '../../pipes/money.pipe';

@Component({
  selector: 'app-book-detail-modal',
  imports: [MoneyPipe],
  template: `
    <dialog
      #dialog
      class="modal"
      aria-labelledby="book-modal-title"
      (cancel)="onCancel($event)"
      (close)="onClose()"
      (click)="onBackdrop($event)"
    >
      @if (book(); as b) {
        <div class="panel">
          <button
            type="button"
            class="close"
            data-autofocus
            aria-label="Cerrar detalles del libro"
            (click)="close()"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
            </svg>
          </button>

          <div class="visual">
            @if (b.cover) {
              <img
                class="cover"
                [src]="b.cover"
                [alt]="'Portada de ' + b.title"
                width="360"
                height="540"
              />
            } @else {
              <div class="cover-placeholder" role="img" [attr.aria-label]="'Portada no disponible: ' + b.title">
                <span aria-hidden="true">✦</span>
                <strong>{{ b.title }}</strong>
                <small>Portada no disponible</small>
              </div>
            }
            <div class="price-card">
              @if (b.price; as price) {
                <span class="price">{{ price.amountCents | money }}</span>
                <span class="price-note">USD · precio de demostración</span>
              } @else {
                <span class="price pending">Precio por consultar</span>
                <span class="price-note">Sin oferta verificable por ahora</span>
              }
            </div>
          </div>

          <div class="content">
            <span class="kicker">{{ categoryLabel(b) }}</span>
            <h2 id="book-modal-title">{{ b.title }}</h2>
            @if (b.subtitle) {
              <p class="subtitle">{{ b.subtitle }}</p>
            }
            <p class="authors">{{ b.authors.join(', ') }}</p>

            <p class="description">{{ b.description }}</p>

            <dl class="meta">
              <div>
                <dt>Editorial</dt>
                <dd>{{ b.publisher }}</dd>
              </div>
              <div>
                <dt>Idioma</dt>
                <dd>{{ b.language }}</dd>
              </div>
              <div>
                <dt>ISBN-13</dt>
                <dd>{{ b.isbn13 || 'No disponible' }}</dd>
              </div>
              <div>
                <dt>Año</dt>
                <dd>{{ b.publishedYear }}</dd>
              </div>
              @if (b.pages) {
                <div>
                  <dt>Páginas</dt>
                  <dd>{{ b.pages }}</dd>
                </div>
              }
            </dl>

            <div class="purchase">
              <div class="purchase-info">
                <p class="availability">
                  <span class="dot" aria-hidden="true"></span>
                  Disponibilidad comercial pendiente de confirmar
                </p>
                <p class="availability-note">
                  No representa inventario propio. El precio es una referencia del comercio indicado.
                </p>
                @if (!b.price && b.priceNote) {
                  <p class="availability-note">{{ b.priceNote }}</p>
                }
              </div>
              <button type="button" class="btn btn-solid" (click)="add(b)">
                Agregar al carrito
              </button>
            </div>

            @if (b.sourceUrl) {
              <p class="source">
                Ficha bibliográfica de la edición:
                <a [href]="b.sourceUrl" target="_blank" rel="noopener noreferrer">Open Library</a>.
              </p>
            }
            @if (b.price; as price) {
              <p class="source">
                Precio de demostración. Ficha de la edición en
                <a [href]="price.url" target="_blank" rel="noopener noreferrer">
                  {{ price.retailer }}</a
                >.
              </p>
            }
          </div>
        </div>
      }
    </dialog>
  `,
  styles: [
    `
      .modal {
        width: min(1040px, calc(100% - 32px));
        max-width: none;
        max-height: calc(100dvh - 32px);
        padding: 0;
        border: 0;
        border-radius: var(--radius-lg);
        background: transparent;
        color: var(--ink);
        overflow: visible;
      }
      .modal::backdrop {
        background: rgba(7, 19, 34, 0.72);
        backdrop-filter: blur(4px);
      }
      .panel {
        position: relative;
        display: grid;
        grid-template-columns: minmax(280px, 0.9fr) 1.25fr;
        max-height: calc(100dvh - 32px);
        overflow: hidden;
        border-radius: var(--radius-lg);
        background: var(--cream-50);
        box-shadow: var(--shadow-lg);
      }
      .close {
        position: absolute;
        top: 14px;
        right: 14px;
        z-index: 2;
        display: grid;
        place-items: center;
        width: 40px;
        height: 40px;
        padding: 0;
        border: 1px solid var(--line);
        border-radius: 50%;
        background: rgba(251, 248, 241, 0.92);
        color: var(--navy-900);
        transition: background 0.2s ease, transform 0.2s ease;
      }
      .close:hover {
        background: var(--cream-100);
        transform: rotate(90deg);
      }
      .close svg {
        width: 18px;
        height: 18px;
      }
      .visual {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 22px;
        padding: 48px 32px 34px;
        background: linear-gradient(165deg, var(--cream-100), var(--cream-200));
      }
      .cover {
        width: min(100%, 300px);
        max-height: 410px;
        object-fit: contain;
        border-radius: 8px 12px 12px 8px;
        box-shadow: 0 24px 44px rgba(11, 27, 51, 0.26);
      }
      .cover-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        width: min(100%, 290px);
        aspect-ratio: 2 / 3;
        padding: 28px;
        border: 1px solid var(--rose-200);
        border-radius: 8px 12px 12px 8px;
        background:
          radial-gradient(circle at 50% 18%, rgba(255, 255, 255, 0.9), transparent 44%),
          linear-gradient(160deg, var(--rose-50), var(--lavender-100));
        color: var(--wine-700);
        text-align: center;
        box-shadow: 0 24px 44px rgba(11, 27, 51, 0.18);
      }
      .cover-placeholder span {
        color: var(--gold-600);
        font-size: 1.6rem;
      }
      .cover-placeholder strong {
        font-family: var(--font-serif);
        font-size: 1.5rem;
        line-height: 1.18;
      }
      .cover-placeholder small {
        color: var(--muted);
        font-size: 0.64rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .price-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
      }
      .price {
        font-family: var(--font-serif);
        font-size: 1.65rem;
        font-weight: 600;
        letter-spacing: -0.02em;
      }
      .price.pending {
        font-size: 1.2rem;
        color: var(--muted);
      }
      .price-note {
        color: var(--muted);
        font-size: 0.68rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .content {
        padding: 46px 44px 36px;
        overflow-y: auto;
      }
      .kicker {
        margin-bottom: 12px;
      }
      h2 {
        padding-right: 34px;
        font-size: clamp(1.85rem, 3vw, 2.6rem);
      }
      .subtitle {
        margin-top: 8px;
        color: var(--muted);
        font-family: var(--font-serif);
        font-size: 1.02rem;
        font-style: italic;
      }
      .authors {
        margin-top: 10px;
        color: var(--wine-600);
        font-size: 0.9rem;
        font-weight: 600;
        letter-spacing: 0.02em;
      }
      .description {
        margin-top: 22px;
        color: #3f4955;
        font-size: 0.94rem;
        line-height: 1.75;
      }
      .meta {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px 24px;
        margin: 26px 0 0;
        padding-top: 22px;
        border-top: 1px solid var(--line);
      }
      dt {
        color: var(--muted);
        font-size: 0.64rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      dd {
        margin: 3px 0 0;
        font-size: 0.86rem;
      }
      .purchase {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        margin-top: 26px;
        padding-top: 22px;
        border-top: 1px solid var(--line);
      }
      .availability {
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 0.78rem;
        font-weight: 600;
      }
      .dot {
        width: 7px;
        height: 7px;
        flex: none;
        border-radius: 50%;
        background: var(--gold-600);
      }
      .availability-note {
        margin-top: 4px;
        color: var(--muted);
        font-size: 0.68rem;
        line-height: 1.4;
      }
      .purchase .btn {
        flex: none;
      }
      .source {
        margin-top: 14px;
        color: var(--muted);
        font-size: 0.68rem;
        line-height: 1.5;
      }
      .source a {
        color: var(--green-700);
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      @media (max-width: 780px) {
        .modal {
          width: calc(100% - 20px);
          max-height: calc(100dvh - 20px);
        }
        .panel {
          grid-template-columns: 1fr;
          max-height: calc(100dvh - 20px);
          overflow-y: auto;
        }
        .visual {
          flex-direction: row;
          justify-content: center;
          gap: 20px;
          padding: 42px 20px 22px;
        }
        .cover {
          width: min(46%, 190px);
          max-height: 270px;
        }
        .content {
          padding: 26px 22px 30px;
          overflow: visible;
        }
        h2 {
          font-size: 1.8rem;
        }
        .purchase {
          flex-direction: column;
          align-items: stretch;
        }
      }
      @media (max-width: 460px) {
        .visual {
          flex-direction: column;
          gap: 14px;
        }
        .cover {
          width: min(62%, 180px);
        }
        .meta {
          grid-template-columns: 1fr;
          gap: 12px;
        }
      }
    `,
  ],
})
export class BookDetailModalComponent {
  private readonly bookService = inject(BookService);
  private readonly shopping = inject(ShoppingService);
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private lastFocused: HTMLElement | null = null;

  readonly book = input<Book | null>(null);
  readonly closed = output<void>();

  constructor() {
    effect(() => {
      const selected = this.book();
      const dialog = this.dialogRef()?.nativeElement;
      if (!dialog) {
        return;
      }

      if (selected && !dialog.open) {
        this.lastFocused =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
        dialog.showModal();
        document.body.classList.add('no-scroll');
        queueMicrotask(() =>
          dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true }),
        );
      } else if (!selected && dialog.open) {
        dialog.close();
      }
    });
  }

  protected categoryLabel(book: Book): string {
    return this.bookService.categoryLabel(book.category);
  }

  protected add(book: Book): void {
    this.shopping.add(book);
  }

  protected close(): void {
    this.dialogRef()?.nativeElement.close();
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  protected onClose(): void {
    document.body.classList.remove('no-scroll');
    this.lastFocused?.focus();
    this.lastFocused = null;
    this.closed.emit();
  }
}
