import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookService } from '../../core/services/book.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo/brand-logo.component';

@Component({
  selector: 'app-welcome',
  imports: [RouterLink, BrandLogoComponent],
  template: `
    <main class="welcome">
      <div class="glow glow-one" aria-hidden="true"></div>
      <div class="glow glow-two" aria-hidden="true"></div>
      <div class="grain" aria-hidden="true"></div>

      <header class="top container">
        <a routerLink="/" aria-label="BookNook, inicio">
          <app-brand-logo variant="light" />
        </a>
        <nav aria-label="Navegación de bienvenida">
          <a routerLink="/tienda">Tienda</a>
          <a routerLink="/tienda" fragment="catalogo">Catálogo</a>
        </nav>
      </header>

      <div class="container hero">
        <div class="copy">
          <p class="kicker">Librería digital · El Salvador</p>
          <h1>Tu próxima gran <em>historia</em> empieza aquí.</h1>
          <p class="lead">
            Descubre libros reales, conoce a sus autores y arma tu selección en un carrito que
            calcula todo por ti. Una librería pensada para leer sin prisa, con literatura
            internacional, voces salvadoreñas, cuentos clásicos y fábulas.
          </p>

          <div class="actions">
            <a routerLink="/tienda" class="btn btn-wine hero-btn">
              Explorar libros
              <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </a>
            <a routerLink="/tienda" fragment="categorias" class="btn ghost-light">Ver categorías</a>
          </div>

          <dl class="stats">
            <div>
              <dt>{{ totalBooks() }}</dt>
              <dd>títulos reales</dd>
            </div>
            <div>
              <dt>{{ totalCategories() }}</dt>
              <dd>categorías</dd>
            </div>
            <div>
              <dt>USD</dt>
              <dd>precios demo</dd>
            </div>
          </dl>
        </div>

        <div class="shelf" aria-label="Selección de portadas BookNook">
          <div class="shelf-frame">
            <div class="shelf-head">
              <span>Selección de la casa</span>
              <span class="shelf-tag">Curada</span>
            </div>

            <div class="books top-row">
              @for (book of shelfTop(); track book.id; let i = $index) {
                <a [routerLink]="['/tienda']" fragment="catalogo" class="book" [style.--i]="i">
                  <img [src]="book.cover" [alt]="'Portada de ' + book.title" width="240" height="360" />
                </a>
              }
            </div>

            <div class="ledge" aria-hidden="true"></div>

            <div class="books bottom-row">
              @for (book of shelfBottom(); track book.id; let i = $index) {
                <a [routerLink]="['/tienda']" fragment="catalogo" class="book" [style.--i]="i">
                  <img [src]="book.cover" [alt]="'Portada de ' + book.title" width="240" height="360" />
                </a>
              }
              <div class="shelf-note">
                <span>{{ totalBooks() }}</span>
                <small>libros para<br />empezar</small>
              </div>
            </div>

            <div class="ledge second" aria-hidden="true"></div>
          </div>
        </div>
      </div>

      <footer class="bottom container">
        <p>Libros reales · Metadatos de Open Library · Precios en USD</p>
        <p class="scroll-hint">
          Desliza para descubrir
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 4v16M6 14l6 6 6-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </p>
      </footer>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .welcome {
        position: relative;
        display: flex;
        flex-direction: column;
        min-height: 100dvh;
        overflow: hidden;
        background:
          radial-gradient(circle at 78% 24%, rgba(36, 80, 58, 0.45), transparent 42%),
          radial-gradient(circle at 12% 88%, rgba(162, 59, 85, 0.18), transparent 40%),
          var(--navy-950);
        color: var(--cream-50);
      }
      .glow {
        position: absolute;
        border-radius: 50%;
        filter: blur(90px);
        pointer-events: none;
      }
      .glow-one {
        top: -180px;
        right: -120px;
        width: 520px;
        height: 520px;
        background: rgba(201, 162, 74, 0.1);
      }
      .glow-two {
        bottom: -220px;
        left: -160px;
        width: 480px;
        height: 480px;
        background: rgba(162, 59, 85, 0.14);
      }
      .grain {
        position: absolute;
        inset: 0;
        opacity: 0.05;
        pointer-events: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E");
      }
      .top {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        padding-block: 22px;
        border-bottom: 1px solid rgba(251, 248, 241, 0.12);
      }
      .top nav {
        display: flex;
        gap: 26px;
      }
      .top nav a {
        color: #c9d1da;
        font-size: 0.76rem;
        font-weight: 600;
        letter-spacing: 0.03em;
        transition: color 0.2s ease;
      }
      .top nav a:hover {
        color: var(--cream-50);
      }
      .hero {
        position: relative;
        z-index: 1;
        display: grid;
        grid-template-columns: 1.02fr 0.98fr;
        align-items: center;
        gap: clamp(32px, 5vw, 72px);
        flex: 1;
        padding-block: clamp(40px, 6vw, 72px);
      }
      .copy {
        max-width: 620px;
        animation: rise 0.8s var(--ease) both;
      }
      .kicker {
        color: #d4b06a;
      }
      h1 {
        margin-top: 18px;
        max-width: 13ch;
        font-size: clamp(2.9rem, 5.6vw, 5.1rem);
        font-weight: 500;
        line-height: 0.99;
        letter-spacing: -0.035em;
      }
      h1 em {
        color: #e7b2bd;
        font-style: italic;
        font-weight: 400;
      }
      .lead {
        max-width: 46ch;
        margin-top: 24px;
        color: #bcc5d0;
        font-size: clamp(0.95rem, 1.2vw, 1.06rem);
        line-height: 1.75;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
        margin-top: 32px;
      }
      .hero-btn {
        min-height: 54px;
        padding-inline: 28px;
        font-size: 0.94rem;
      }
      .hero-btn .icon {
        width: 18px;
        height: 18px;
      }
      .ghost-light {
        min-height: 54px;
        border-color: rgba(251, 248, 241, 0.28);
        color: var(--cream-50);
      }
      .ghost-light:hover {
        background: rgba(251, 248, 241, 0.1);
        border-color: rgba(251, 248, 241, 0.5);
      }
      .stats {
        display: flex;
        gap: 30px;
        margin: 40px 0 0;
        padding-top: 22px;
        border-top: 1px solid rgba(251, 248, 241, 0.14);
      }
      .stats div {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      dt {
        font-family: var(--font-serif);
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--cream-50);
      }
      dd {
        margin: 0;
        color: #93a0af;
        font-size: 0.66rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
      }
      .shelf {
        position: relative;
        animation: rise 0.9s 0.12s var(--ease) both;
      }
      .shelf-frame {
        position: relative;
        padding: 20px 22px 30px;
        border: 1px solid rgba(251, 248, 241, 0.16);
        border-radius: 20px;
        background: linear-gradient(160deg, rgba(17, 38, 67, 0.9), rgba(7, 19, 34, 0.92));
        box-shadow: 0 40px 90px rgba(0, 0, 0, 0.4);
      }
      .shelf-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 20px;
        color: #9fabb9;
        font-size: 0.64rem;
        font-weight: 600;
        letter-spacing: 0.16em;
        text-transform: uppercase;
      }
      .shelf-tag {
        padding: 3px 9px;
        border: 1px solid rgba(201, 162, 74, 0.45);
        border-radius: var(--radius-pill);
        color: #d4b06a;
        font-size: 0.56rem;
      }
      .books {
        display: flex;
        align-items: end;
        justify-content: center;
        gap: 12px;
      }
      .book {
        display: block;
        width: 30%;
        transform: rotate(calc((var(--i) - 1) * 2.4deg)) translateY(calc(var(--i) * 2px));
        transition: transform 0.35s var(--ease);
      }
      .book img {
        width: 100%;
        aspect-ratio: 2 / 3;
        object-fit: cover;
        border-radius: 3px 6px 6px 3px;
        box-shadow: 0 16px 28px rgba(0, 0, 0, 0.42);
      }
      .book:hover {
        transform: translateY(-8px) rotate(0);
      }
      .top-row .book:nth-child(2) {
        width: 33%;
        z-index: 2;
      }
      .bottom-row {
        justify-content: flex-start;
        margin-top: 8px;
        padding-left: 16px;
      }
      .bottom-row .book {
        width: 27%;
      }
      .shelf-note {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-left: auto;
        padding: 10px 12px;
        border: 1px solid rgba(251, 248, 241, 0.14);
        border-radius: 12px;
        color: #aab5c2;
      }
      .shelf-note span {
        font-family: var(--font-serif);
        font-size: 1.6rem;
        color: var(--cream-50);
        line-height: 1;
      }
      .shelf-note small {
        font-size: 0.58rem;
        line-height: 1.35;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }
      .ledge {
        height: 8px;
        margin: -4px -6px 0;
        border-radius: 3px;
        background: linear-gradient(180deg, #8a6a3d, #4b3820);
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.35);
      }
      .ledge.second {
        margin-top: 12px;
      }
      .bottom {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding-block: 20px;
        border-top: 1px solid rgba(251, 248, 241, 0.12);
        color: #7f8d9d;
        font-size: 0.64rem;
        letter-spacing: 0.04em;
      }
      .scroll-hint {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .scroll-hint svg {
        width: 14px;
        height: 14px;
        animation: nudge 2.4s ease-in-out infinite;
      }
      @keyframes rise {
        from {
          opacity: 0;
          transform: translateY(22px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes nudge {
        0%,
        100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(4px);
        }
      }
      @media (max-width: 960px) {
        .hero {
          grid-template-columns: 1fr;
          gap: 40px;
          padding-block: 44px;
        }
        h1 {
          max-width: 15ch;
        }
        .copy {
          max-width: none;
        }
        .shelf {
          max-width: 520px;
          width: 100%;
          margin-inline: auto;
        }
        .bottom {
          flex-wrap: wrap;
        }
      }
      @media (max-width: 560px) {
        .top nav {
          display: none;
        }
        h1 {
          font-size: clamp(2.6rem, 12vw, 3.6rem);
        }
        .stats {
          gap: 18px;
        }
        dt {
          font-size: 1.2rem;
        }
        .shelf-frame {
          padding: 16px 14px 24px;
        }
        .bottom p:first-child {
          display: none;
        }
        .bottom {
          justify-content: center;
        }
      }
    `,
  ],
})
export class WelcomeComponent {
  private readonly bookService = inject(BookService);
  protected readonly totalBooks = computed(() => this.bookService.books.length);
  protected readonly totalCategories = computed(() => this.bookService.categories.length);

  private readonly shelfIds = [
    'cien-anos-de-soledad',
    'habitos-atomicos',
    'sapiens',
    'dune',
    'orgullo-y-prejuicio',
  ];

  private readonly shelfBooks = computed(() =>
    this.shelfIds
      .map((id) => this.bookService.getById(id))
      .filter((book): book is NonNullable<typeof book> => Boolean(book)),
  );

  protected readonly shelfTop = computed(() => this.shelfBooks().slice(0, 3));
  protected readonly shelfBottom = computed(() => this.shelfBooks().slice(3, 5));
}
