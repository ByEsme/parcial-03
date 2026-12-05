import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { CartLineComponent } from '../../shared/components/cart-line/cart-line.component';
import { SiteFooterComponent } from '../../shared/components/site-footer/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header/site-header.component';
import { MoneyPipe } from '../../shared/pipes/money.pipe';

@Component({
  selector: 'app-cart-page',
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent, CartLineComponent, MoneyPipe],
  template: `
    <app-site-header />

    <main class="cart-page">
      <div class="container">
        <nav class="breadcrumb" aria-label="Ruta de navegación">
          <a routerLink="/tienda">Tienda</a>
          <span aria-hidden="true">/</span>
          <span>Carrito</span>
        </nav>

        <header class="page-head">
          <div>
            <p class="kicker">Tu selección</p>
            <h1>Tu carrito</h1>
            <p class="head-note">
              Los importes se recalculan al cambiar cantidades. Los precios están expresados en USD.
            </p>
          </div>
          <a routerLink="/tienda" class="link-arrow">
            <span aria-hidden="true">←</span> Seguir comprando
          </a>
        </header>

        @if (cart.lines().length === 0) {
          <section class="empty">
            <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path d="M10 16c8-3.5 15-2 22 2v34c-7-4-14-5.5-22-2V16Z" stroke="currentColor" stroke-width="1.6" />
              <path d="M54 16c-8-3.5-15-2-22 2v34c7-4 14-5.5 22-2V16Z" stroke="currentColor" stroke-width="1.6" />
            </svg>
            <h2>Tu carrito está vacío</h2>
            <p>Explora el catálogo y agrega los libros que quieras leer.</p>
            <a routerLink="/tienda" class="btn btn-solid">Explorar libros</a>
          </section>
        } @else {
          <div class="layout">
            <section class="items" aria-label="Libros en el carrito">
              <div class="items-head">
                <p><strong>{{ cart.units() }}</strong> {{ cart.units() === 1 ? 'unidad' : 'unidades' }}</p>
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
              </div>

              <div class="lines">
                @for (line of cart.lines(); track line.book.id) {
                  <app-cart-line [line]="line" />
                }
              </div>
            </section>

            <aside class="summary" aria-label="Resumen de compra">
              <h2>Resumen</h2>
              <div class="row">
                <span>Unidades</span>
                <strong>{{ cart.units() }}</strong>
              </div>
              <div class="row">
                <span>Subtotal</span>
                <strong>{{ cart.totalCents() | money }}</strong>
              </div>
              <div class="row total">
                <span>Total</span>
                <strong>{{ cart.totalCents() | money }}</strong>
              </div>

              <p class="summary-note">
                Precios de referencia en USD. La disponibilidad comercial de cada título está
                pendiente de confirmación y no representa inventario propio.
              </p>

              <button type="button" class="btn btn-solid checkout" (click)="checkout()">
                Continuar con la compra
              </button>

              @if (checkoutNotice()) {
                <div class="notice" role="status">
                  <strong>Pago en línea no habilitado</strong>
                  <p>
                    Esta versión no procesa pagos ni solicita datos bancarios. Tu carrito queda
                    guardado únicamente en este dispositivo.
                  </p>
                </div>
              }

              <ul class="assurances">
                <li>Compra sin registro</li>
                <li>Carrito guardado en este dispositivo</li>
                <li>Puedes ajustar cantidades antes de confirmar</li>
              </ul>
            </aside>
          </div>
        }
      </div>
    </main>

    <app-site-footer />
  `,
  styles: [
    `
      .cart-page {
        min-height: 70vh;
        padding-block: 26px clamp(60px, 8vw, 96px);
        background: var(--cream-50);
      }
      .breadcrumb {
        display: flex;
        gap: 8px;
        color: var(--muted);
        font-size: 0.7rem;
      }
      .breadcrumb a:hover {
        color: var(--green-700);
      }
      .page-head {
        display: flex;
        align-items: end;
        justify-content: space-between;
        gap: 24px;
        margin-top: 22px;
        padding-bottom: 24px;
        border-bottom: 1px solid var(--line);
      }
      h1 {
        margin-top: 8px;
        font-size: clamp(2.3rem, 4vw, 3.2rem);
        font-weight: 500;
      }
      .head-note {
        max-width: 56ch;
        margin-top: 8px;
        color: var(--muted);
        font-size: 0.84rem;
      }
      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1.55fr) minmax(300px, 0.75fr);
        gap: clamp(28px, 5vw, 64px);
        margin-top: 30px;
        align-items: start;
      }
      .items-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--line);
        color: var(--muted);
        font-size: 0.76rem;
      }
      .items-head strong {
        color: var(--ink);
      }
      .clear {
        padding: 2px;
        border: 0;
        background: none;
        color: var(--muted);
        font-size: 0.72rem;
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      .clear:hover {
        color: var(--wine-600);
      }
      .confirm {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 0.7rem;
      }
      .confirm button {
        padding: 2px;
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
      .summary {
        position: sticky;
        top: 96px;
        padding: 24px;
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        background: var(--white);
        box-shadow: var(--shadow-sm);
      }
      .summary h2 {
        margin-bottom: 16px;
        font-size: 1.5rem;
      }
      .row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        padding-block: 7px;
        color: var(--muted);
        font-size: 0.82rem;
      }
      .row strong {
        color: var(--ink);
      }
      .row.total {
        margin-top: 8px;
        padding-top: 14px;
        border-top: 1px solid var(--line);
        color: var(--ink);
        font-size: 0.95rem;
      }
      .row.total strong {
        font-family: var(--font-serif);
        font-size: 1.6rem;
        font-weight: 600;
      }
      .summary-note {
        margin-top: 10px;
        color: var(--muted);
        font-size: 0.7rem;
        line-height: 1.6;
      }
      .checkout {
        width: 100%;
        margin-top: 16px;
      }
      .notice {
        margin-top: 14px;
        padding: 12px 14px;
        border-left: 3px solid var(--gold-600);
        border-radius: 4px;
        background: var(--cream-100);
      }
      .notice strong {
        font-size: 0.76rem;
      }
      .notice p {
        margin-top: 3px;
        color: var(--muted);
        font-size: 0.7rem;
        line-height: 1.55;
      }
      .assurances {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-top: 18px;
        padding-top: 16px;
        border-top: 1px solid var(--line);
        color: var(--muted);
        font-size: 0.68rem;
      }
      .assurances li {
        display: flex;
        gap: 7px;
      }
      .assurances li::before {
        content: '✓';
        color: var(--green-700);
        font-weight: 700;
      }
      .empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        margin-top: 40px;
        padding: 70px 20px;
        border: 1px dashed var(--cream-300);
        border-radius: var(--radius-md);
        background: var(--cream-100);
        text-align: center;
      }
      .empty svg {
        width: 64px;
        height: 64px;
        color: var(--cream-300);
      }
      .empty h2 {
        font-size: 1.7rem;
      }
      .empty p {
        max-width: 40ch;
        color: var(--muted);
        font-size: 0.85rem;
      }
      .empty .btn {
        margin-top: 8px;
      }
      @media (max-width: 880px) {
        .layout {
          grid-template-columns: 1fr;
        }
        .summary {
          position: static;
        }
      }
      @media (max-width: 560px) {
        .page-head {
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
        }
        .items-head {
          align-items: flex-start;
          flex-direction: column;
          gap: 6px;
        }
      }
    `,
  ],
})
export class CartPageComponent {
  protected readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  protected readonly confirmingClear = signal(false);
  protected readonly checkoutNotice = signal(false);

  protected clear(): void {
    this.cart.clear();
    this.confirmingClear.set(false);
    this.checkoutNotice.set(false);
    this.toast.show('El carrito se vació.');
  }

  protected checkout(): void {
    this.checkoutNotice.set(true);
  }
}
