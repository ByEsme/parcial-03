import { Component, input } from '@angular/core';

@Component({
  selector: 'app-brand-logo',
  template: `
    <span class="brand" [class.light]="variant() === 'light'">
      <svg class="mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M4.5 7.8c4-1.7 7.8-1.1 11.5 1.1v16.4c-3.7-2.2-7.5-2.8-11.5-1.1V7.8Z"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linejoin="round"
        />
        <path
          d="M27.5 7.8c-4-1.7-7.8-1.1-11.5 1.1v16.4c3.7-2.2 7.5-2.8 11.5-1.1V7.8Z"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linejoin="round"
        />
        <path d="M8 11.6c2-.4 3.8-.2 5.5.6M8 15.4c2-.4 3.8-.2 5.5.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
        <path d="M24 11.6c-2-.4-3.8-.2-5.5.6M24 15.4c-2-.4-3.8-.2-5.5.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
      </svg>
      <span class="word">Book<em>Nook</em></span>
    </span>
  `,
  styles: [
    `
      .brand {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        color: var(--navy-900);
        line-height: 1;
      }
      .mark {
        width: 30px;
        height: 30px;
        flex: none;
        color: var(--green-800);
      }
      .word {
        font-family: var(--font-serif);
        font-size: 1.45rem;
        font-weight: 600;
        letter-spacing: -0.03em;
      }
      .word em {
        font-style: italic;
        font-weight: 500;
      }
      .light {
        color: var(--cream-50);
      }
      .light .mark {
        color: var(--gold-500);
      }
      @media (max-width: 420px) {
        .word {
          font-size: 1.28rem;
        }
        .mark {
          width: 26px;
          height: 26px;
        }
      }
    `,
  ],
})
export class BrandLogoComponent {
  readonly variant = input<'dark' | 'light'>('dark');
}
