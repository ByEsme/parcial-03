import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  template: `
    @if (toast.message(); as message) {
      <div class="toast" role="status" aria-live="polite">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <span>{{ message }}</span>
        <button type="button" aria-label="Cerrar aviso" (click)="toast.dismiss()">×</button>
      </div>
    }
  `,
  styles: [
    `
      .toast {
        position: fixed;
        right: max(18px, env(safe-area-inset-right));
        bottom: max(18px, env(safe-area-inset-bottom));
        z-index: 80;
        display: flex;
        align-items: center;
        gap: 10px;
        max-width: min(420px, calc(100vw - 36px));
        padding: 12px 14px;
        border: 1px solid rgba(251, 248, 241, 0.16);
        border-radius: 12px;
        background: var(--navy-900);
        color: var(--cream-50);
        box-shadow: var(--shadow-lg);
        font-size: 0.82rem;
        animation: toast-in 0.35s var(--ease);
      }
      svg {
        width: 18px;
        height: 18px;
        flex: none;
        color: var(--gold-500);
      }
      span {
        flex: 1;
      }
      button {
        padding: 0 2px;
        border: 0;
        background: none;
        color: var(--cream-200);
        font-size: 1.1rem;
        line-height: 1;
      }
      @keyframes toast-in {
        from {
          opacity: 0;
          transform: translateY(14px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class ToastComponent {
  protected readonly toast = inject(ToastService);
}
