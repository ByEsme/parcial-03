import { Component, inject, input } from '@angular/core';
import { CartLine } from '../../../core/models/book.model';
import { CartService } from '../../../core/services/cart.service';
import { MoneyPipe } from '../../pipes/money.pipe';

@Component({
  selector: 'app-cart-line',
  imports: [MoneyPipe],
  template: `
    <article class="line">
      <img
        class="cover"
        [src]="line().book.cover"
        [alt]="'Portada de ' + line().book.title"
        width="120"
        height="180"
        loading="lazy"
      />

      <div class="info">
        <h3>{{ line().book.title }}</h3>
        <p class="author">{{ line().book.authors.join(', ') }}</p>
        <p class="unit">{{ line().book.price?.amountCents | money }} c/u</p>

        <div class="controls">
          <div class="stepper" role="group" [attr.aria-label]="'Cantidad de ' + line().book.title">
            <button
              type="button"
              (click)="decrement()"
              [attr.aria-label]="'Disminuir cantidad de ' + line().book.title"
            >
              −
            </button>
            <span aria-live="polite">{{ line().quantity }}</span>
            <button
              type="button"
              (click)="increment()"
              [disabled]="line().quantity >= 99"
              [attr.aria-label]="'Aumentar cantidad de ' + line().book.title"
            >
              +
            </button>
          </div>
          <button type="button" class="remove" (click)="remove()">Eliminar</button>
        </div>
      </div>

      <div class="totals">
        <span class="line-total">{{ line().lineTotalCents | money }}</span>
        <button
          type="button"
          class="remove-icon"
          (click)="remove()"
          [attr.aria-label]="'Eliminar ' + line().book.title + ' del carrito'"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
    </article>
  `,
  styles: [
    `
      .line {
        display: grid;
        grid-template-columns: 64px minmax(0, 1fr) auto;
        gap: 14px;
        padding: 16px 0;
        border-bottom: 1px solid var(--line);
      }
      .cover {
        width: 64px;
        height: 96px;
        object-fit: cover;
        border-radius: 4px 7px 7px 4px;
        box-shadow: 0 6px 14px rgba(11, 27, 51, 0.16);
      }
      .info {
        min-width: 0;
      }
      h3 {
        font-size: 0.98rem;
        line-height: 1.3;
      }
      .author {
        margin-top: 2px;
        color: var(--muted);
        font-size: 0.72rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .unit {
        margin-top: 3px;
        color: var(--muted);
        font-size: 0.72rem;
      }
      .controls {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-top: 10px;
      }
      .stepper {
        display: inline-flex;
        align-items: center;
        border: 1px solid var(--line);
        border-radius: var(--radius-pill);
        background: var(--white);
        overflow: hidden;
      }
      .stepper button {
        width: 30px;
        height: 30px;
        border: 0;
        background: transparent;
        font-size: 1rem;
        line-height: 1;
        transition: background 0.2s ease;
      }
      .stepper button:hover:not(:disabled) {
        background: var(--cream-100);
      }
      .stepper button:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }
      .stepper span {
        min-width: 26px;
        font-size: 0.8rem;
        font-weight: 600;
        text-align: center;
      }
      .remove {
        padding: 0;
        border: 0;
        background: none;
        color: var(--muted);
        font-size: 0.7rem;
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      .remove:hover {
        color: var(--wine-600);
      }
      .totals {
        display: flex;
        flex-direction: column;
        align-items: end;
        justify-content: space-between;
        gap: 8px;
      }
      .line-total {
        font-family: var(--font-serif);
        font-size: 1rem;
        font-weight: 600;
        white-space: nowrap;
      }
      .remove-icon {
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: var(--muted);
        transition: background 0.2s ease, color 0.2s ease;
      }
      .remove-icon:hover {
        background: var(--cream-100);
        color: var(--wine-600);
      }
      .remove-icon svg {
        width: 16px;
        height: 16px;
      }
      @media (max-width: 420px) {
        .line {
          grid-template-columns: 54px minmax(0, 1fr) auto;
          gap: 10px;
        }
        .cover {
          width: 54px;
          height: 81px;
        }
        .remove {
          display: none;
        }
      }
    `,
  ],
})
export class CartLineComponent {
  private readonly cart = inject(CartService);
  readonly line = input.required<CartLine>();

  protected increment(): void {
    this.cart.increment(this.line().book.id);
  }

  protected decrement(): void {
    this.cart.decrement(this.line().book.id);
  }

  protected remove(): void {
    this.cart.remove(this.line().book.id);
  }
}
