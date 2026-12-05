export type CategoryId =
  | 'literatura-salvadorena'
  | 'cuentos-clasicos'
  | 'fabulas'
  | 'literatura'
  | 'novela'
  | 'ciencia-ficcion'
  | 'romance'
  | 'misterio'
  | 'historia'
  | 'desarrollo-personal'
  | 'tecnologia'
  | 'educacion';

export interface Category {
  id: CategoryId;
  label: string;
  blurb: string;
  tone: 'navy' | 'green' | 'wine' | 'gold' | 'rose' | 'lavender';
}

/**
 * Precio de demostración asociado a una edición concreta.
 * Se guarda en centavos para evitar errores de coma flotante.
 */
export interface PriceInfo {
  amountCents: number;
  retailer: string;
  url: string;
  checkedAt: string;
  checkedLabel: string;
}

export type AvailabilityStatus = 'pending-confirmation';

export interface Book {
  id: string;
  isbn13: string;
  title: string;
  subtitle?: string;
  authors: string[];
  category: CategoryId;
  description: string;
  publisher: string;
  publishedYear: number;
  pages?: number;
  language: 'Inglés' | 'Español';
  cover: string;
  /** `null` significa que no se encontró un precio verificable. */
  price: PriceInfo | null;
  /** Nota visible cuando el precio aún no puede verificarse. */
  priceNote?: string;
  /** Ficha bibliográfica consultada para la edición mostrada. */
  sourceUrl?: string;
  /** Marca las fábulas de autoría salvadoreña dentro de la categoría general. */
  salvadoranFable?: boolean;
  /**
   * No existe inventario propio confirmado. Se mantiene separado del
   * precio y de la existencia bibliográfica.
   */
  availability: AvailabilityStatus;
  featured?: boolean;
  newArrival?: boolean;
}

export interface CartLine {
  book: Book;
  quantity: number;
  lineTotalCents: number;
}
