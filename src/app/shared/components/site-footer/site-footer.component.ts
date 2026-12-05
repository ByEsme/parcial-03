import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BrandLogoComponent } from '../brand-logo/brand-logo.component';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, BrandLogoComponent],
  template: `
    <footer class="footer">
      <div class="container top">
        <div class="brand-col">
          <app-brand-logo variant="light" />
          <p class="claim">
            Una librería digital para descubrir historias, autores y libros reales. Precios en USD
            para lectores de El Salvador.
          </p>
          <p class="locale">San Salvador · El Salvador</p>
        </div>

        <div class="col">
          <h3>Explorar</h3>
          <a routerLink="/tienda" fragment="catalogo">Catálogo completo</a>
          <a routerLink="/tienda" fragment="categorias">Categorías</a>
          <a routerLink="/tienda" fragment="autores">Autores</a>
          <a routerLink="/carrito">Mi carrito</a>
        </div>

        <div class="col">
          <h3>Transparencia</h3>
          <a href="https://openlibrary.org" target="_blank" rel="noopener noreferrer">
            Metadatos: Open Library
          </a>
          <a href="https://openlibrary.org" target="_blank" rel="noopener noreferrer">
            Precios: demostración
          </a>
          <span class="note">Precios de demostración · 30/11/2026</span>
          <span class="note">Disponibilidad comercial por confirmar</span>
        </div>

        <div class="col">
          <h3>BookNook</h3>
          <p class="note">
            Catálogo curado de obras publicadas. No se declara inventario físico propio ni se
            procesan pagos en esta versión.
          </p>
          <a routerLink="/" class="back">Volver a la bienvenida</a>
        </div>
      </div>

      <div class="container bottom">
        <p>© 2026 BookNook. Proyecto académico de tienda de libros.</p>
        <p>Hecho con Angular · Precios de referencia en USD</p>
      </div>
    </footer>
  `,
  styles: [
    `
      .footer {
        padding-top: clamp(48px, 6vw, 72px);
        background: var(--navy-950);
        color: var(--cream-200);
      }
      .top {
        display: grid;
        grid-template-columns: 1.5fr 1fr 1.15fr 1.25fr;
        gap: 40px;
        padding-bottom: 44px;
      }
      .brand-col {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 14px;
      }
      .claim {
        max-width: 34ch;
        color: #c8cfd8;
        font-size: 0.84rem;
        line-height: 1.7;
      }
      .locale {
        color: var(--gold-500);
        font-size: 0.68rem;
        font-weight: 600;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .col {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 9px;
      }
      h3 {
        margin-bottom: 4px;
        color: var(--cream-50);
        font-family: var(--font-sans);
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.16em;
        text-transform: uppercase;
      }
      .col a,
      .note {
        color: #b9c2cd;
        font-size: 0.8rem;
        line-height: 1.5;
      }
      .col a {
        transition: color 0.2s ease;
      }
      .col a:hover {
        color: var(--cream-50);
      }
      .note {
        max-width: 32ch;
      }
      .back {
        margin-top: 6px;
        color: var(--gold-500) !important;
        text-decoration: underline;
        text-underline-offset: 3px;
      }
      .bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding-block: 20px;
        border-top: 1px solid rgba(251, 248, 241, 0.12);
        color: #8e9aa8;
        font-size: 0.68rem;
      }
      @media (max-width: 900px) {
        .top {
          grid-template-columns: 1fr 1fr;
          gap: 32px;
        }
      }
      @media (max-width: 560px) {
        .top {
          grid-template-columns: 1fr;
          gap: 28px;
        }
        .bottom {
          flex-direction: column;
          align-items: flex-start;
          gap: 6px;
        }
      }
    `,
  ],
})
export class SiteFooterComponent {}
