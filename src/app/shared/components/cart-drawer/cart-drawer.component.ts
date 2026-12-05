import {
  Component,
  ElementRef,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';
import { CartLineComponent } from '../cart-line/cart-line.component';
import { MoneyPipe } from '../../pipes/money.pipe';

@Component({
  selector: 'app-cart-drawer',
  imports: [RouterLink, CartLineComponent, MoneyPipe],
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    @if (cart.isOpen()) {
      <div class="scrim" (click)="close()" aria-hidden="true"></div>

      <aside
        class="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <header class="head">
          <div>
            <p class="kicker">Tu selección</p>
            <h2 id="cart-drawer-title">
              Carrito <span>{{ cart.units() }}</span>
            </h2>
          </div>
          <button
            #closeBtn
            type="button"
            class="close"
            aria-label="Cerrar carrito"
            (click)="close()"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
            </svg>
          </button>
        </header>

        <div class="body">
          @if (cart.lines().length === 0) {
            <div class="empty">
              <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path d="M10 16c8-3.5 15-2 22 2v34c-7-4-14-5.5-22-2V16Z" stroke="currentColor" stroke-width="1.6" />
                <path d="M54 16c-8-3.5-15-2-22 2v34c7-4 14-5.5 22-2V16Z" stroke="currentColor" stroke-width="1.6" />
              </svg>
              <h3>Tu carrito está vacío</h3>
              <p>Explora el catálogo y encuentra tu próxima lectura.</p>
              <a routerLink="/tienda" class="btn btn-solid btn-sm" (click)="close()">
                Explorar libros
              </a>
            </div>
          } @else {
            <ul class="lines">
              @for (line of cart.lines(); track line.book.id) {
                <li><app-cart-line [line]="line" /></li>
              }
            </ul>
          }
        </div>

        @if (cart.lines().length > 0) {
          <footer class="foot">
            <div class="row">
              <span>Unidades</span>
              <strong>{{ cart.units() }}</strong>
            </div>
            <div class="row total">
              <span>Total</span>
              <strong>{{ cart.totalCents() | money }}</strong>
            </div>
            <p class="note">Precios en USD. Disponibilidad por confirmar.</p>

            <a routerLink="/carrito" class="btn btn-solid checkout" (click)="close()">
              Ver carrito
              <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </a>

            @if (confirmingClear()) {
              <div class="confirm">
                <span>¿Vaciar el carrito?</span>
                <button type="button" (click)="clear()">Sí, vaciar</button>
                <button type="button" (click)="confirmingClear.set(false)">Cancelar</button>
              </div>
            } @else {
              <button type="button" class="clear" (click)="confirmingClear.set(true)">
                Vaciar carrito
              </button>
            }
          </footer>
        }
      </aside>
    }
  `,
  styles: [
    `
      .scrim {
        position: fixed;
        inset: 0;
        z-index: 60;
        background: rgba(7, 19, 34, 0.6);
        backdrop-filter: blur(3px);
        animation: fade-in 0.25s ease;
      }
      .drawer {
        position: fixed;
        top: 0;
        right: 0;
        z-index: 61;
        display: flex;
        flex-direction: column;
        width: min(440px, 100%);
        height: 100dvh;
        background: var(--cream-50);
        box-shadow: -24px 0 60px rgba(7, 19, 34, 0.25);
        animation: slide-in 0.35s var(--ease);
      }
      .head {
        display: flex;
        align-items: start;
        justify-content: space-between;
        gap: 16px;
        padding: 24px 22px 18px;
        border-bottom: 1px solid var(--line);
      }
      h2 {
        margin-top: 6px;
        font-size: 1.7rem;
      }
      h2 span {
        display: inline-grid;
        place-items: center;
        min-width: 26px;
        height: 26px;
        margin-left: 4px;
        padding: 0 8px;
        border-radius: var(--radius-pill);
        background: var(--green-800);
        color: var(--cream-50);
        font-family: var(--font-sans);
        font-size: 0.7rem;
        font-weight: 700;
        vertical-align: middle;
      }
      .close {
        display: grid;
        place-items: center;
        width: 38px;
        height: 38px;
        padding: 0;
        border: 1px solid var(--line);
        border-radius: 50%;
        background: transparent;
        color: var(--navy-900);
        transition: background 0.2s ease;
      }
      .close:hover {
        background: var(--cream-100);
      }
      .close svg {
        width: 17px;
        height: 17px;
      }
      .body {
        flex: 1;
        overflow-y: auto;
        padding: 0 22px;
      }
      .empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        height: 100%;
        padding: 40px 10px;
        text-align: center;
      }
      .empty svg {
        width: 64px;
        height: 64px;
        margin-bottom: 4px;
        color: var(--cream-300);
      }
      .empty h3 {
        font-size: 1.35rem;
      }
      .empty p {
        max-width: 28ch;
        color: var(--muted);
        font-size: 0.85rem;
      }
      .empty .btn {
        margin-top: 8px;
      }
      .foot {
        padding: 18px 22px calc(20px + env(safe-area-inset-bottom));
        border-top: 1px solid var(--line);
        background: var(--cream-100);
      }
      .row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        font-size: 0.82rem;
        color: var(--muted);
      }
      .row strong {
        color: var(--ink);
      }
      .row.total {
        margin-top: 6px;
        font-size: 1rem;
        color: var(--ink);
      }
      .row.total strong {
        font-family: var(--font-serif);
        font-size: 1.5rem;
        font-weight: 600;
      }
      .note {
        margin-top: 4px;
        color: var(--muted);
        font-size: 0.66rem;
      }
      .checkout {
        width: 100%;
        margin-top: 14px;
      }
      .checkout .icon {
        width: 17px;
        height: 17px;
      }
      .clear {
        display: block;
        margin: 10px auto 0;
        padding: 4px;
        border: 0;
        background: none;
        color: var(--muted);
        font-size: 0.7rem;
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      .clear:hover {
        color: var(--wine-600);
      }
      .confirm {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        margin-top: 10px;
        font-size: 0.7rem;
      }
      .confirm button {
        padding: 2px 4px;
        border: 0;
        background: none;
        font-size: 0.7rem;
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      .confirm button:first-of-type {
        color: var(--wine-600);
        font-weight: 700;
      }
      @keyframes fade-in {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @keyframes slide-in {
        from {
          transform: translateX(100%);
        }
        to {
          transform: translateX(0);
        }
      }
      @media (max-width: 480px) {
        .drawer {
          width: 100%;
        }
      }
    `,
  ],
})
export class CartDrawerComponent {
  protected readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');
  protected readonly confirmingClear = signal(false);
  private lastFocused: HTMLElement | null = null;

  constructor() {
    effect(() => {
      if (this.cart.isOpen()) {
        this.lastFocused =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
        document.body.classList.add('no-scroll');
        queueMicrotask(() => this.closeBtn()?.nativeElement.focus());
      } else {
        document.body.classList.remove('no-scroll');
        this.lastFocused?.focus();
        this.lastFocused = null;
      }
    });
  }

  protected close(): void {
    this.confirmingClear.set(false);
    this.cart.close();
  }

  protected onEscape(): void {
    if (this.cart.isOpen()) {
      this.close();
    }
  }

  protected clear(): void {
    this.cart.clear();
    this.confirmingClear.set(false);
    this.toast.show('El carrito se vació.');
  }
}
