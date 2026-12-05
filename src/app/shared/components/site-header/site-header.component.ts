import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { CatalogStateService } from '../../../core/services/catalog-state.service';
import { BrandLogoComponent } from '../brand-logo/brand-logo.component';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, BrandLogoComponent],
  template: `
    <header class="header">
      <div class="container bar">
        <a routerLink="/tienda" class="logo" aria-label="BookNook, ir a la tienda">
          <app-brand-logo />
        </a>

        <nav class="nav" aria-label="Navegación principal">
          <button type="button" (click)="goTo()">Inicio</button>
          <button type="button" (click)="goTo('catalogo')">Catálogo</button>
          <button type="button" (click)="goTo('literatura-salvadorena')">Salvadoreña</button>
          <button type="button" (click)="goTo('cuentos-clasicos')">Clásicos</button>
          <button type="button" (click)="goTo('categorias')">Categorías</button>
          <button type="button" (click)="goTo('autores')">Autores</button>
        </nav>

        <form class="search" role="search" (submit)="submitSearch($event)">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.6" />
            <path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          <label class="sr-only" for="header-search">Buscar por título, autor, categoría o ISBN</label>
          <input
            id="header-search"
            type="search"
            placeholder="Buscar libros, autores, categorías…"
            [value]="term()"
            (input)="onSearchInput($event)"
          />
        </form>

        <button
          type="button"
          class="cart-button"
          [attr.aria-label]="'Abrir carrito, ' + cart.units() + ' unidades'"
          (click)="cart.open()"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 8h14l-1.1 11H6.1L5 8Z"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linejoin="round"
            />
            <path d="M9 9V6.5a3 3 0 0 1 6 0V9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          @if (cart.units() > 0) {
            <span class="badge">{{ cart.units() > 99 ? '99+' : cart.units() }}</span>
          }
        </button>

        <button
          type="button"
          class="menu-button"
          [attr.aria-expanded]="mobileOpen()"
          aria-controls="mobile-nav"
          aria-label="Abrir menú"
          (click)="mobileOpen.set(!mobileOpen())"
        >
          <span></span><span></span><span></span>
        </button>
      </div>

      @if (mobileOpen()) {
        <div id="mobile-nav" class="mobile">
          <div class="container mobile-inner">
            <form class="mobile-search" role="search" (submit)="submitSearch($event)">
              <label class="sr-only" for="mobile-search">Buscar por título, autor, categoría o ISBN</label>
              <input
                id="mobile-search"
                type="search"
                placeholder="Título, autor o categoría"
                [value]="term()"
                (input)="onSearchInput($event)"
              />
              <button type="submit" class="btn btn-solid btn-sm">Buscar</button>
            </form>
            <nav aria-label="Navegación móvil">
              <button type="button" (click)="goTo(null, 'mobile')">Inicio</button>
              <button type="button" (click)="goTo('catalogo', 'mobile')">Catálogo</button>
              <button type="button" (click)="goTo('literatura-salvadorena', 'mobile')">Salvadoreña</button>
              <button type="button" (click)="goTo('cuentos-clasicos', 'mobile')">Clásicos</button>
              <button type="button" (click)="goTo('categorias', 'mobile')">Categorías</button>
              <button type="button" (click)="goTo('autores', 'mobile')">Autores</button>
            </nav>
          </div>
        </div>
      }
    </header>
  `,
  styles: [
    `
      .header {
        position: sticky;
        top: 0;
        z-index: 40;
        border-bottom: 1px solid rgba(243, 211, 221, 0.75);
        background: rgba(253, 250, 247, 0.94);
        backdrop-filter: blur(14px);
      }
      .bar {
        display: flex;
        align-items: center;
        gap: 22px;
        min-height: 74px;
      }
      .logo {
        flex: none;
      }
      .nav {
        display: flex;
        align-items: center;
        gap: 22px;
        margin-left: 8px;
      }
      .nav button,
      .mobile nav button {
        padding: 4px 0;
        border: 0;
        background: none;
        font-size: 0.78rem;
        font-weight: 600;
        letter-spacing: 0.02em;
        color: var(--ink);
        white-space: nowrap;
        transition: color 0.2s ease;
      }
      .nav button:hover,
      .mobile nav button:hover {
        color: var(--wine-600);
      }
      .search {
        display: flex;
        align-items: center;
        gap: 8px;
        flex: 1;
        max-width: 320px;
        margin-left: auto;
        padding: 8px 14px;
        border: 1px solid var(--line);
        border-radius: var(--radius-pill);
        background: var(--white);
        color: var(--muted);
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .search:focus-within {
        border-color: var(--green-600);
        box-shadow: 0 0 0 3px rgba(47, 101, 72, 0.1);
      }
      .search svg {
        width: 17px;
        height: 17px;
        flex: none;
      }
      .search input {
        width: 100%;
        min-width: 0;
        padding: 0;
        border: 0;
        outline: 0;
        background: transparent;
        font-size: 0.76rem;
      }
      .search input::placeholder {
        color: var(--muted);
      }
      .cart-button {
        position: relative;
        display: grid;
        place-items: center;
        width: 42px;
        height: 42px;
        flex: none;
        padding: 0;
        border: 1px solid var(--line);
        border-radius: 50%;
        background: var(--white);
        color: var(--navy-900);
        transition: background 0.2s ease, transform 0.2s ease;
      }
      .cart-button:hover {
        background: var(--cream-100);
        transform: translateY(-1px);
      }
      .cart-button svg {
        width: 20px;
        height: 20px;
      }
      .badge {
        position: absolute;
        top: -5px;
        right: -5px;
        display: grid;
        place-items: center;
        min-width: 19px;
        height: 19px;
        padding: 0 5px;
        border: 2px solid var(--cream-50);
        border-radius: var(--radius-pill);
        background: var(--wine-600);
        color: var(--white);
        font-size: 0.6rem;
        font-weight: 700;
      }
      .menu-button {
        display: none;
        flex-direction: column;
        justify-content: center;
        gap: 4px;
        width: 42px;
        height: 42px;
        flex: none;
        padding: 0 10px;
        border: 1px solid var(--line);
        border-radius: 50%;
        background: var(--white);
      }
      .menu-button span {
        display: block;
        height: 1.5px;
        background: var(--navy-900);
      }
      .mobile {
        border-top: 1px solid var(--line);
        background: var(--cream-50);
        padding-block: 16px 20px;
      }
      .mobile-inner {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .mobile-search {
        display: flex;
        gap: 8px;
      }
      .mobile-search input {
        flex: 1;
        min-width: 0;
        padding: 10px 14px;
        border: 1px solid var(--line);
        border-radius: var(--radius-pill);
        background: var(--white);
        font-size: 0.82rem;
      }
      .mobile nav {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px 16px;
      }
      .mobile nav button {
        padding: 10px 0;
        border-bottom: 1px solid var(--line);
        text-align: left;
        font-size: 0.85rem;
      }
      @media (max-width: 1080px) {
        .nav {
          gap: 16px;
        }
        .search {
          max-width: 230px;
        }
      }
      @media (max-width: 900px) {
        .nav,
        .search {
          display: none;
        }
        .menu-button {
          display: flex;
        }
        .cart-button {
          margin-left: auto;
        }
        .bar {
          min-height: 66px;
          gap: 12px;
        }
      }
    `,
  ],
})
export class SiteHeaderComponent {
  protected readonly cart = inject(CartService);
  private readonly catalogState = inject(CatalogStateService);
  private readonly router = inject(Router);

  protected readonly mobileOpen = signal(false);
  protected readonly term = signal('');

  protected onSearchInput(event: Event): void {
    this.term.set((event.target as HTMLInputElement).value);
  }

  protected submitSearch(event: Event): void {
    event.preventDefault();
    const query = this.term().trim();
    this.catalogState.setQuery(query);
    this.catalogState.setCategory('all');
    this.mobileOpen.set(false);
    void this.router.navigate(['/tienda']).then(() => this.scrollTo('catalogo'));
  }

  protected goTo(section?: string | null, source?: string): void {
    if (source === 'mobile') {
      this.mobileOpen.set(false);
    }
    void this.router.navigate(['/tienda']).then(() => {
      if (section) {
        this.scrollTo(section);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  private scrollTo(id: string): void {
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }
}
