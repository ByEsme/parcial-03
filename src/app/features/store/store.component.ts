import { Component, computed, inject, signal } from '@angular/core';
import { Book, CategoryId } from '../../core/models/book.model';
import { BookService } from '../../core/services/book.service';
import { CatalogStateService } from '../../core/services/catalog-state.service';
import { BookCardComponent } from '../../shared/components/book-card/book-card.component';
import { BookDetailModalComponent } from '../../shared/components/book-detail-modal/book-detail-modal.component';
import { SiteFooterComponent } from '../../shared/components/site-footer/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header/site-header.component';
import { CatalogComponent } from '../catalog/catalog.component';

@Component({
  selector: 'app-store',
  imports: [
    SiteHeaderComponent,
    SiteFooterComponent,
    BookCardComponent,
    BookDetailModalComponent,
    CatalogComponent,
  ],
  template: `
    <div class="announcement">
      <div class="container announcement-inner">
        <p>Precios de referencia en USD · Catálogo verificado</p>
        <p>Disponibilidad comercial por confirmar</p>
      </div>
    </div>

    <app-site-header />

    <main>
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <p class="kicker">Descubre, lee, crece</p>
            <h1>Libros para cada <em>mente</em> y cada momento.</h1>
            <p class="lead">
              Una selección de títulos reales, con información bibliográfica verificable y precios
              de referencia en dólares. Tu próxima lectura está a un clic.
            </p>
            <div class="hero-actions">
              <button type="button" class="btn btn-solid hero-btn" (click)="scrollTo('catalogo')">
                Ver catálogo
                <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              <button type="button" class="btn btn-outline" (click)="scrollTo('novedades')">
                Novedades
              </button>
            </div>
            <p class="hero-meta">
              <span>{{ totalBooks() }} títulos</span>
              <span>{{ totalCategories() }} categorías</span>
              <span>Precios en USD</span>
            </p>
          </div>

          <div class="hero-art" aria-label="Portadas destacadas">
            <div class="art-bg" aria-hidden="true"></div>
            <div class="stack">
              @for (book of heroBooks(); track book.id; let i = $index) {
                <img
                  class="stack-cover"
                  [class.second]="i === 1"
                  [class.third]="i === 2"
                  [src]="book.cover"
                  [alt]="'Portada de ' + book.title"
                  width="300"
                  height="450"
                />
              }
            </div>
            <div class="new-badge">
              <span>Nuevas</span>
              <strong>lecturas</strong>
            </div>
            <div class="art-caption">
              <span class="line"></span>
              <p>Selección curada para empezar</p>
            </div>
          </div>
        </div>
      </section>

      <section class="trust">
        <div class="container trust-grid">
          <div class="trust-item">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16v10H4zM7 7V5h10v2M8 12h8" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /></svg>
            <div><strong>Precios en USD</strong><span>Precios de demostración</span></div>
          </div>
          <div class="trust-item">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l7 3v5c0 4.4-3 8.2-7 10-4-1.8-7-5.6-7-10V6l7-3Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
            <div><strong>Datos verificados</strong><span>Open Library y fuentes citadas</span></div>
          </div>
          <div class="trust-item">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
            <div><strong>Compra sin registro</strong><span>Agrega y ajusta cuando quieras</span></div>
          </div>
          <div class="trust-item">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7h11l3 4v6H5V7Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M8 17v-4h6v4M16 11h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
            <div><strong>Carrito persistente</strong><span>Tu selección sigue en este dispositivo</span></div>
          </div>
        </div>
      </section>

      <section id="literatura-salvadorena" class="section salvadoran">
        <div class="container">
          <div class="salvadoran-head">
            <div class="salvadoran-title">
              <p class="kicker">Orgullo salvadoreño</p>
              <h2 class="section-title">Literatura de nuestra <em>tierra</em></h2>
              <p class="section-note">
                Una colección dedicada a las voces que han contado El Salvador: Salarrué, Roque
                Dalton, Claribel Alegría, Manlio Argueta y autores contemporáneos. Obras escritas
                por salvadoreños, no solo libros sobre El Salvador.
              </p>
            </div>
            <div class="salvadoran-seal" aria-hidden="true">
              <span class="seal-star">✦</span>
              <strong>{{ salvadoranTotal() }}</strong>
              <small>obras de nuestra tierra</small>
            </div>
          </div>

          <div class="book-grid six">
            @for (book of salvadoranHighlights(); track book.id) {
              <app-book-card [book]="book" (view)="openBook($event)" />
            }
          </div>

          <div class="collection-foot">
            <p>
              <span aria-hidden="true">❀</span>
              Ediciones verificadas en Open Library. Precios por consultar cuando no hay una
              oferta comprobable.
            </p>
            <button type="button" class="btn btn-wine" (click)="selectCategory('literatura-salvadorena')">
              Ver toda la colección
              <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      <section id="categorias" class="section categories">
        <div class="container">
          <div class="section-head">
            <div>
              <p class="kicker">Explora por categoría</p>
              <h2 class="section-title">Encuentra tu próximo género</h2>
            </div>
            <button type="button" class="link-arrow" (click)="scrollTo('catalogo')">
              Ver todo el catálogo
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div class="tiles">
            @for (category of categories; track category.id; let i = $index) {
              <button
                type="button"
                class="tile"
                [class]="'tile tone-' + category.tone"
                (click)="selectCategory(category.id)"
              >
                <span class="tile-index">{{ (i + 1).toString().padStart(2, '0') }}</span>
                <span class="tile-label">{{ category.label }}</span>
                <span class="tile-blurb">{{ category.blurb }}</span>
                <span class="tile-foot">
                  {{ countFor(category.id) }} títulos
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
              </button>
            }
          </div>
        </div>
      </section>

      <section class="section featured">
        <div class="container">
          <div class="section-head">
            <div>
              <p class="kicker">Los favoritos</p>
              <h2 class="section-title">Lecturas que recomiendan</h2>
              <p class="section-note">Una mezcla de clásicos, ensayos y novelas contemporáneas.</p>
            </div>
            <button type="button" class="link-arrow" (click)="scrollTo('catalogo')">
              Ver todos los libros <span aria-hidden="true">→</span>
            </button>
          </div>

          <div class="book-grid five">
            @for (book of featured(); track book.id) {
              <app-book-card [book]="book" (view)="openBook($event)" />
            }
          </div>
        </div>
      </section>

      <section class="editorial">
        <div class="container editorial-inner">
          <div>
            <p class="kicker light">Selección BookNook</p>
            <h2>Cada libro es una puerta.<br /><em>Elige la tuya.</em></h2>
          </div>
          <div class="editorial-copy">
            <p>
              Organizamos el catálogo por género, autor y precio para que encontrar tu próxima
              lectura sea parte del placer. Sin ruido, sin promesas vacías.
            </p>
            <button type="button" class="btn btn-light" (click)="scrollTo('catalogo')">
              Explorar el catálogo
            </button>
          </div>
        </div>
      </section>

      <section id="novedades" class="section novedades">
        <div class="container">
          <div class="section-head">
            <div>
              <p class="kicker">Recién curado</p>
              <h2 class="section-title">Novedades en la tienda</h2>
            </div>
            <button type="button" class="link-arrow" (click)="scrollTo('catalogo')">
              Ver catálogo <span aria-hidden="true">→</span>
            </button>
          </div>

          <div class="book-grid four">
            @for (book of newArrivals(); track book.id) {
              <app-book-card [book]="book" (view)="openBook($event)" />
            }
          </div>
        </div>
      </section>

      <section id="cuentos-clasicos" class="section classics">
        <div class="container">
          <div class="section-head">
            <div>
              <p class="kicker">Mundos de fantasía</p>
              <h2 class="section-title">Cuentos clásicos</h2>
              <p class="section-note">
                Historias que atraviesan generaciones, en ediciones infantiles reales publicadas
                por editoriales reconocidas. Para leer en voz alta, regalar o volver a empezar.
              </p>
            </div>
            <button type="button" class="link-arrow" (click)="selectCategory('cuentos-clasicos')">
              Ver toda la colección <span aria-hidden="true">→</span>
            </button>
          </div>

          <div class="book-grid six">
            @for (book of classicHighlights(); track book.id) {
              <app-book-card [book]="book" (view)="openBook($event)" />
            }
          </div>
        </div>
      </section>

      <section id="fabulas" class="section fables">
        <div class="container">
          <div class="section-head">
            <div>
              <p class="kicker">Pequeñas historias</p>
              <h2 class="section-title">Grandes enseñanzas</h2>
              <p class="section-note">
                Fábulas clásicas y recopilaciones auténticas para conversar sobre honestidad,
                constancia y empatía. Cada historia, una pequeña puerta a una idea grande.
              </p>
            </div>
            <button type="button" class="link-arrow" (click)="selectCategory('fabulas')">
              Ver todas las fábulas <span aria-hidden="true">→</span>
            </button>
          </div>

          <div class="book-grid four">
            @for (book of fableHighlights(); track book.id) {
              <app-book-card [book]="book" (view)="openBook($event)" />
            }
          </div>

          <div class="salvadoran-fables">
            <div class="salvadoran-fables-copy">
              <p class="kicker">Fábulas salvadoreñas</p>
              <h3>La enseñanza también tiene acento nuestro.</h3>
              <p>
                Una subsección con obras de autores salvadoreños. Aquí no presentamos fábulas
                internacionales como si fueran de nuestra tierra: cada ficha indica su autoría y
                su edición.
              </p>
            </div>
            <div class="salvadoran-fable-card">
              @for (book of salvadoranFables(); track book.id) {
                <app-book-card [book]="book" (view)="openBook($event)" />
              }
            </div>
          </div>
        </div>
      </section>

      <section id="autores" class="section authors">
        <div class="container">
          <div class="section-head">
            <div>
              <p class="kicker">Voces del catálogo</p>
              <h2 class="section-title">Autores para seguir</h2>
            </div>
            <p class="section-note author-note">
              Selecciona un autor para ver sus títulos disponibles en BookNook.
            </p>
          </div>

          <div class="author-grid">
            @for (author of topAuthors(); track author.name; let i = $index) {
              <button type="button" class="author" (click)="selectAuthor(author.name)">
                <span class="avatar" [class]="'avatar a' + (i % 4)">{{ initials(author.name) }}</span>
                <span class="author-info">
                  <strong>{{ author.name }}</strong>
                  <small>{{ author.count }} {{ author.count === 1 ? 'título' : 'títulos' }} · {{ categoryLabel(author.category) }}</small>
                </span>
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            }
          </div>
        </div>
      </section>

      <app-catalog (viewBook)="openBook($event)" />

      <section class="newsletter">
        <div class="container newsletter-inner">
          <div>
            <p class="kicker light">Comunidad lectora</p>
            <h2>Ideas, novedades y buenas lecturas.</h2>
            <p class="newsletter-copy">
              Un espacio para recomendar libros y compartir lo que estamos leyendo. Sin spam.
            </p>
          </div>
          <div class="newsletter-form-wrap">
            <form (submit)="subscribe($event)">
              <label class="sr-only" for="newsletter-email">Correo electrónico</label>
              <input
                id="newsletter-email"
                type="email"
                required
                placeholder="tu@correo.com"
                [value]="email()"
                (input)="onEmail($event)"
              />
              <button type="submit" class="btn btn-light">Suscribirme</button>
            </form>
            @if (newsletterMessage()) {
              <p class="form-note" role="status">{{ newsletterMessage() }}</p>
            }
          </div>
        </div>
      </section>
    </main>

    <app-site-footer />
    <app-book-detail-modal [book]="selectedBook()" (closed)="selectedBook.set(null)" />
  `,
  styles: [
    `
      .announcement {
        background: var(--green-900);
        color: var(--cream-200);
      }
      .announcement-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding-block: 7px;
        font-size: 0.66rem;
        letter-spacing: 0.06em;
      }
      .hero {
        position: relative;
        overflow: hidden;
        background:
          radial-gradient(circle at 82% 20%, rgba(201, 162, 74, 0.16), transparent 45%),
          linear-gradient(180deg, var(--cream-100), var(--cream-50));
      }
      .hero-grid {
        display: grid;
        grid-template-columns: 1.05fr 0.95fr;
        align-items: center;
        gap: clamp(30px, 5vw, 70px);
        padding-block: clamp(44px, 6vw, 82px);
      }
      .hero-copy {
        max-width: 620px;
        animation: rise 0.7s var(--ease) both;
      }
      h1 {
        margin-top: 14px;
        font-size: clamp(2.7rem, 5vw, 4.6rem);
        font-weight: 500;
        line-height: 1;
      }
      h1 em {
        color: var(--wine-600);
        font-style: italic;
        font-weight: 400;
      }
      .lead {
        max-width: 46ch;
        margin-top: 22px;
        color: var(--muted);
        font-size: 1rem;
        line-height: 1.75;
      }
      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 30px;
      }
      .hero-btn {
        min-height: 52px;
        padding-inline: 26px;
      }
      .hero-btn .icon {
        width: 17px;
        height: 17px;
      }
      .hero-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 10px 22px;
        margin-top: 34px;
        padding-top: 18px;
        border-top: 1px solid var(--line);
        color: var(--muted);
        font-size: 0.7rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .hero-meta span + span {
        position: relative;
        padding-left: 22px;
      }
      .hero-meta span + span::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 0;
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: var(--gold-600);
      }
      .hero-art {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 430px;
        animation: rise 0.85s 0.1s var(--ease) both;
      }
      .art-bg {
        position: absolute;
        inset: 8% 4% 6%;
        border-radius: 48% 52% 46% 54% / 52% 46% 54% 48%;
        background: linear-gradient(150deg, var(--green-800), var(--green-900));
        box-shadow: var(--shadow-lg);
      }
      .art-bg::after {
        content: '';
        position: absolute;
        inset: 18px;
        border: 1px solid rgba(251, 248, 241, 0.14);
        border-radius: inherit;
      }
      .stack {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: end;
        justify-content: center;
        width: 100%;
        padding: 0 26px;
      }
      .stack-cover {
        width: 42%;
        max-width: 220px;
        aspect-ratio: 2 / 3;
        object-fit: cover;
        border-radius: 4px 8px 8px 4px;
        box-shadow: 0 22px 40px rgba(0, 0, 0, 0.42);
        transform: rotate(-4deg) translateX(5%);
      }
      .stack-cover.second {
        z-index: 2;
        width: 48%;
        max-width: 250px;
        margin-left: -12%;
        transform: translateY(-16px);
      }
      .stack-cover.third {
        margin-left: -12%;
        transform: rotate(4deg) translateX(-8%);
      }
      .new-badge {
        position: absolute;
        top: 4%;
        right: 2%;
        z-index: 3;
        display: grid;
        place-items: center;
        width: 108px;
        height: 108px;
        padding: 12px;
        border-radius: 50%;
        background: var(--wine-600);
        color: var(--white);
        text-align: center;
        line-height: 1.1;
        box-shadow: 0 18px 30px rgba(0, 0, 0, 0.3);
        transform: rotate(8deg);
      }
      .new-badge span {
        font-size: 0.6rem;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }
      .new-badge strong {
        font-family: var(--font-serif);
        font-size: 1.15rem;
        font-style: italic;
        font-weight: 500;
      }
      .art-caption {
        position: absolute;
        bottom: 1%;
        left: 4%;
        z-index: 3;
        display: flex;
        align-items: center;
        gap: 10px;
        color: var(--cream-100);
        font-size: 0.66rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .art-caption .line {
        width: 28px;
        height: 1px;
        background: var(--gold-500);
      }
      .trust {
        border-block: 1px solid var(--line);
        background: var(--white);
      }
      .trust-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 18px;
        padding-block: 20px;
      }
      .trust-item {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .trust-item svg {
        width: 30px;
        height: 30px;
        flex: none;
        color: var(--green-700);
      }
      .trust-item div {
        display: flex;
        flex-direction: column;
        line-height: 1.35;
      }
      .trust-item strong {
        font-size: 0.76rem;
      }
      .trust-item span {
        color: var(--muted);
        font-size: 0.66rem;
      }
      .categories {
        background: var(--cream-100);
      }
      .tiles {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }
      .tile {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        min-height: 170px;
        padding: 22px;
        border: 0;
        border-radius: var(--radius-md);
        color: var(--cream-50);
        text-align: left;
        overflow: hidden;
        transition: transform 0.3s var(--ease), box-shadow 0.3s ease;
      }
      .tile::after {
        content: '';
        position: absolute;
        right: -36px;
        bottom: -46px;
        width: 140px;
        height: 140px;
        border: 1px solid rgba(251, 248, 241, 0.18);
        border-radius: 50%;
      }
      .tone-navy {
        background: linear-gradient(145deg, var(--navy-800), var(--navy-950));
      }
      .tone-green {
        background: linear-gradient(145deg, var(--green-700), var(--green-900));
      }
      .tone-wine {
        background: linear-gradient(145deg, var(--wine-600), #5d1f30);
      }
      .tone-gold {
        background: linear-gradient(145deg, #c39a4b, #8b6524);
      }
      .tone-rose {
        background: linear-gradient(145deg, var(--rose-400), #a34a64);
      }
      .tone-lavender {
        background: linear-gradient(145deg, var(--lavender-300), var(--lavender-600));
      }
      .tile-index {
        color: rgba(251, 248, 241, 0.55);
        font-size: 0.62rem;
        letter-spacing: 0.12em;
      }
      .tile-label {
        margin-top: auto;
        font-family: var(--font-serif);
        font-size: 1.42rem;
        font-weight: 600;
        line-height: 1.1;
      }
      .tile-blurb {
        margin-top: 2px;
        color: rgba(251, 248, 241, 0.72);
        font-size: 0.72rem;
      }
      .tile-foot {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 14px;
        font-size: 0.66rem;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .tile-foot svg {
        width: 14px;
        height: 14px;
        transition: transform 0.25s ease;
      }
      .tile:hover {
        transform: translateY(-4px);
        box-shadow: var(--shadow-md);
      }
      .tile:hover .tile-foot svg {
        transform: translateX(4px);
      }
      .featured {
        background: var(--cream-50);
      }
      .salvadoran {
        position: relative;
        overflow: hidden;
        background:
          radial-gradient(circle at 90% 8%, rgba(201, 162, 74, 0.16), transparent 24rem),
          radial-gradient(circle at 6% 90%, rgba(182, 90, 116, 0.1), transparent 22rem),
          linear-gradient(180deg, var(--rose-50), var(--cream-50) 72%);
      }
      .salvadoran::before,
      .salvadoran::after {
        position: absolute;
        color: var(--rose-300);
        font-size: 1.2rem;
        opacity: 0.55;
        pointer-events: none;
      }
      .salvadoran::before {
        content: '✿';
        top: 42px;
        right: 7%;
      }
      .salvadoran::after {
        content: '✦';
        bottom: 58px;
        left: 5%;
      }
      .salvadoran-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: clamp(24px, 4vw, 56px);
        margin-bottom: clamp(28px, 4vw, 44px);
      }
      .salvadoran-title {
        max-width: 760px;
      }
      .salvadoran-title h2 em {
        color: var(--wine-600);
        font-style: italic;
        font-weight: 400;
      }
      .salvadoran-seal {
        display: flex;
        flex: none;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 150px;
        height: 150px;
        padding: 14px;
        border: 1px solid var(--gold-300);
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.62);
        color: var(--wine-700);
        text-align: center;
        box-shadow: 0 14px 34px rgba(182, 90, 116, 0.12);
      }
      .salvadoran-seal .seal-star {
        color: var(--gold-600);
        font-size: 0.9rem;
      }
      .salvadoran-seal strong {
        font-family: var(--font-serif);
        font-size: 2.4rem;
        line-height: 1;
      }
      .salvadoran-seal small {
        margin-top: 4px;
        color: var(--muted);
        font-size: 0.56rem;
        letter-spacing: 0.08em;
        line-height: 1.35;
        text-transform: uppercase;
      }
      .collection-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        margin-top: 28px;
        padding-top: 22px;
        border-top: 1px solid var(--rose-200);
      }
      .collection-foot p {
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: 58ch;
        color: var(--muted);
        font-size: 0.76rem;
      }
      .collection-foot p span {
        color: var(--rose-400);
      }
      .collection-foot .btn {
        flex: none;
      }
      .classics {
        background:
          radial-gradient(circle at 12% 10%, rgba(227, 216, 240, 0.4), transparent 22rem),
          var(--cream-100);
      }
      .fables {
        background:
          radial-gradient(circle at 88% 90%, rgba(250, 233, 238, 0.55), transparent 26rem),
          var(--cream-50);
      }
      .salvadoran-fables {
        display: grid;
        grid-template-columns: 1fr minmax(240px, 300px);
        align-items: center;
        gap: clamp(24px, 4vw, 56px);
        margin-top: clamp(30px, 4vw, 48px);
        padding: clamp(22px, 3vw, 34px);
        border: 1px solid var(--rose-200);
        border-radius: var(--radius-lg);
        background: linear-gradient(140deg, var(--rose-50), var(--lavender-50));
      }
      .salvadoran-fables-copy h3 {
        margin-top: 10px;
        font-size: clamp(1.45rem, 2.4vw, 2rem);
        font-weight: 500;
      }
      .salvadoran-fables-copy p:last-child {
        max-width: 58ch;
        margin-top: 12px;
        color: var(--muted);
        font-size: 0.86rem;
      }
      .salvadoran-fable-card {
        width: min(100%, 280px);
        justify-self: end;
      }
      .book-grid {
        display: grid;
        gap: 18px;
      }
      .book-grid.five {
        grid-template-columns: repeat(5, minmax(0, 1fr));
      }
      .book-grid.six {
        grid-template-columns: repeat(6, minmax(0, 1fr));
      }
      .book-grid.four {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
      .editorial {
        padding-block: clamp(40px, 5vw, 60px);
        background:
          radial-gradient(circle at 88% 20%, rgba(201, 162, 74, 0.16), transparent 40%),
          var(--navy-900);
        color: var(--cream-50);
      }
      .editorial-inner {
        display: grid;
        grid-template-columns: 1.15fr 0.85fr;
        align-items: center;
        gap: clamp(28px, 5vw, 70px);
      }
      .kicker.light {
        color: var(--gold-500);
      }
      .editorial h2 {
        margin-top: 12px;
        font-size: clamp(2rem, 4vw, 3.2rem);
        font-weight: 500;
      }
      .editorial h2 em {
        color: #e7b2bd;
        font-weight: 400;
      }
      .editorial-copy {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 20px;
      }
      .editorial-copy p {
        max-width: 44ch;
        color: #bcc5d0;
        font-size: 0.92rem;
        line-height: 1.75;
      }
      .novedades {
        background: var(--cream-100);
      }
      .authors {
        background: var(--cream-50);
      }
      .author-note {
        max-width: 34ch;
        text-align: right;
      }
      .author-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
      .author {
        display: flex;
        align-items: center;
        gap: 13px;
        padding: 14px;
        border: 1px solid var(--line);
        border-radius: var(--radius-md);
        background: var(--white);
        text-align: left;
        transition: border-color 0.2s ease, transform 0.25s var(--ease);
      }
      .author:hover {
        border-color: var(--green-600);
        transform: translateY(-3px);
      }
      .avatar {
        display: grid;
        place-items: center;
        width: 46px;
        height: 46px;
        flex: none;
        border-radius: 50%;
        font-family: var(--font-serif);
        font-size: 0.92rem;
        font-weight: 600;
      }
      .a0 {
        background: var(--green-800);
        color: var(--cream-50);
      }
      .a1 {
        background: var(--wine-600);
        color: var(--white);
      }
      .a2 {
        background: var(--navy-800);
        color: var(--cream-50);
      }
      .a3 {
        background: #d9bd82;
        color: var(--navy-900);
      }
      .author-info {
        display: flex;
        flex-direction: column;
        min-width: 0;
        line-height: 1.35;
      }
      .author-info strong {
        overflow: hidden;
        font-size: 0.84rem;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .author-info small {
        color: var(--muted);
        font-size: 0.66rem;
      }
      .author > svg {
        width: 15px;
        height: 15px;
        margin-left: auto;
        flex: none;
        color: var(--muted);
      }
      .newsletter {
        padding-block: clamp(40px, 5vw, 58px);
        background: var(--green-900);
        color: var(--cream-50);
      }
      .newsletter-inner {
        display: grid;
        grid-template-columns: 1fr 1fr;
        align-items: center;
        gap: clamp(24px, 5vw, 70px);
      }
      .newsletter h2 {
        margin-top: 10px;
        font-size: clamp(1.8rem, 3vw, 2.5rem);
        font-weight: 500;
      }
      .newsletter-copy {
        max-width: 42ch;
        margin-top: 10px;
        color: #b9c4bd;
        font-size: 0.84rem;
      }
      .newsletter form {
        display: flex;
        gap: 8px;
        padding: 6px;
        border: 1px solid rgba(251, 248, 241, 0.22);
        border-radius: var(--radius-pill);
        background: rgba(251, 248, 241, 0.08);
      }
      .newsletter input {
        flex: 1;
        min-width: 0;
        padding: 8px 14px;
        border: 0;
        outline: 0;
        background: transparent;
        color: var(--cream-50);
        font-size: 0.82rem;
      }
      .newsletter input::placeholder {
        color: #8fa399;
      }
      .newsletter .btn {
        min-height: 40px;
        padding: 8px 18px;
        font-size: 0.78rem;
      }
      .form-note {
        margin-top: 8px;
        color: #cfd8d1;
        font-size: 0.7rem;
      }
      @keyframes rise {
        from {
          opacity: 0;
          transform: translateY(18px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @media (max-width: 1100px) {
        .book-grid.five,
        .book-grid.six {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        .book-grid.four {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
      @media (max-width: 900px) {
        .hero-grid {
          grid-template-columns: 1fr;
        }
        .hero-art {
          min-height: 380px;
          max-width: 560px;
          width: 100%;
          margin-inline: auto;
        }
        .trust-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .tiles {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .editorial-inner,
        .newsletter-inner {
          grid-template-columns: 1fr;
        }
        .salvadoran-head {
          align-items: flex-start;
        }
        .salvadoran-seal {
          width: 118px;
          height: 118px;
        }
        .salvadoran-fables {
          grid-template-columns: 1fr;
        }
        .salvadoran-fable-card {
          justify-self: start;
        }
        .author-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .author-note {
          text-align: left;
        }
      }
      @media (max-width: 720px) {
        .book-grid.five,
        .book-grid.six,
        .book-grid.four {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }
        .section-head {
          align-items: flex-start;
          flex-direction: column;
          gap: 10px;
        }
        .salvadoran-head {
          flex-direction: column;
        }
        .collection-foot {
          align-items: flex-start;
          flex-direction: column;
        }
      }
      @media (max-width: 560px) {
        .announcement-inner p:last-child {
          display: none;
        }
        .hero-meta {
          gap: 6px 12px;
        }
        .hero-meta span + span {
          padding-left: 12px;
        }
        .tiles {
          grid-template-columns: 1fr;
        }
        .tile {
          min-height: 150px;
        }
        .salvadoran-seal {
          display: none;
        }
        .trust-grid {
          grid-template-columns: 1fr;
        }
        .trust-item span {
          font-size: 0.68rem;
        }
        .author-grid {
          grid-template-columns: 1fr;
        }
        .hero-art {
          min-height: 330px;
        }
        .new-badge {
          width: 86px;
          height: 86px;
        }
        .new-badge strong {
          font-size: 0.95rem;
        }
        .newsletter form {
          flex-direction: column;
          border-radius: var(--radius-md);
        }
        .newsletter .btn {
          width: 100%;
        }
      }
    `,
  ],
})
export class StoreComponent {
  private readonly bookService = inject(BookService);
  private readonly catalogState = inject(CatalogStateService);

  protected readonly selectedBook = signal<Book | null>(null);
  protected readonly email = signal('');
  protected readonly newsletterMessage = signal('');

  protected readonly categories = this.bookService.categories;
  protected readonly totalBooks = computed(() => this.bookService.books.length);
  protected readonly totalCategories = computed(() => this.bookService.categories.length);
  protected readonly featured = computed(() => this.bookService.featured().slice(0, 5));
  protected readonly newArrivals = computed(() => this.bookService.newArrivals().slice(0, 4));
  protected readonly topAuthors = computed(() => this.bookService.authors().slice(0, 6));

  protected readonly salvadoranTotal = computed(() => this.bookService.salvadoranBooks().length);
  protected readonly salvadoranHighlights = computed(() => this.bookService.salvadoranBooks().slice(0, 6));
  protected readonly classicHighlights = computed(() => this.bookService.classicTales().slice(0, 6));
  protected readonly fableHighlights = computed(() => this.bookService.internationalFables().slice(0, 4));
  protected readonly salvadoranFables = this.bookService.salvadoranFables;

  private readonly heroIds = ['cuentos-de-barro', 'un-dia-en-la-vida', 'cien-anos-de-soledad'];
  protected readonly heroBooks = computed(() =>
    this.heroIds
      .map((id) => this.bookService.getById(id))
      .filter((book): book is NonNullable<typeof book> => Boolean(book)),
  );

  protected countFor(id: CategoryId): number {
    return this.bookService.categoryCount(id);
  }

  protected categoryLabel(id: CategoryId): string {
    return this.bookService.categoryLabel(id);
  }

  protected initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase();
  }

  protected openBook(book: Book): void {
    this.selectedBook.set(book);
  }

  protected selectCategory(id: CategoryId): void {
    this.catalogState.setCategory(id);
    this.catalogState.setQuery('');
    this.scrollTo('catalogo');
  }

  protected selectAuthor(name: string): void {
    this.catalogState.setCategory('all');
    this.catalogState.setQuery(name);
    this.scrollTo('catalogo');
  }

  protected scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected onEmail(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value);
  }

  protected subscribe(event: Event): void {
    event.preventDefault();
    const value = this.email().trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    this.newsletterMessage.set(
      valid
        ? 'Formulario de demostración: no se envió ningún correo ni se guardó tu dirección.'
        : 'Ingresa un correo electrónico válido.',
    );
  }
}
