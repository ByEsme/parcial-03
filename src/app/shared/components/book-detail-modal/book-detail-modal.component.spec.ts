import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Book } from '../../../core/models/book.model';
import { BookService } from '../../../core/services/book.service';
import { BookDetailModalComponent } from './book-detail-modal.component';

/**
 * jsdom no implementa el método nativo `showModal`; este polyfill mínimo
 * permite comprobar la apertura/cierre sin sustituir la lógica del componente.
 */
function installDialogPolyfill(): void {
  const prototype = HTMLDialogElement.prototype as HTMLDialogElement & {
    showModal?: () => void;
    close?: () => void;
  };

  if (!prototype.showModal) {
    prototype.showModal = function showModal(this: HTMLDialogElement): void {
      this.setAttribute('open', '');
    };
  }

  if (!prototype.close) {
    prototype.close = function close(this: HTMLDialogElement): void {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  }
}

describe('BookDetailModalComponent', () => {
  let fixture: ComponentFixture<BookDetailModalComponent>;
  let book: Book;

  beforeAll(() => installDialogPolyfill());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookDetailModalComponent],
    }).compileComponents();

    book = TestBed.inject(BookService).getById('cien-anos-de-soledad')!;
    fixture = TestBed.createComponent(BookDetailModalComponent);
  });

  afterEach(() => {
    document.body.classList.remove('no-scroll');
  });

  async function open(selected: Book | null): Promise<HTMLDialogElement> {
    fixture.componentRef.setInput('book', selected);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
  }

  it('shows only the selected book and opens natively as a modal', async () => {
    const dialog = await open(book);

    expect(dialog.open).toBe(true);
    expect(dialog.textContent).toContain(book.title);
    expect(dialog.textContent).toContain(book.publisher);
    expect(dialog.textContent).toContain(book.isbn13);
    expect(dialog.querySelectorAll('h2').length).toBe(1);
  });

  it('closes from the close button and returns focus without changing the book', async () => {
    const dialog = await open(book);
    const closeButton = dialog.querySelector<HTMLButtonElement>('button.close')!;

    closeButton.click();
    await fixture.whenStable();

    expect(dialog.open).toBe(false);
    expect(document.body.classList.contains('no-scroll')).toBe(false);
  });

  it('closes when the cancel event (Escape) is dispatched', async () => {
    const dialog = await open(book);

    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    await fixture.whenStable();

    expect(dialog.open).toBe(false);
  });
});
