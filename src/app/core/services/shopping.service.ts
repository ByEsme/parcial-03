import { Injectable, inject } from '@angular/core';
import { Book } from '../models/book.model';
import { CartService } from './cart.service';
import { ToastService } from './toast.service';

/**
 * Punto único para agregar al carrito con retroalimentación visual.
 * Las tarjetas y el modal comparten exactamente esta lógica.
 */
@Injectable({ providedIn: 'root' })
export class ShoppingService {
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  add(book: Book): void {
    if (!book.price) {
      this.toast.show('Este título aún no tiene un precio disponible.');
      return;
    }
    this.cart.add(book);
    this.toast.show(`“${book.title}” se agregó al carrito.`);
  }
}
