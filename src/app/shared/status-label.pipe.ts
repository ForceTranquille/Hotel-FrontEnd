import { Pipe, PipeTransform } from '@angular/core';

/** Traduit les statuts renvoyés par l'API (anglais) en libellés français. */
const LABELS: Record<string, string> = {
  // Réservations
  Booked: 'Réservée',
  CheckedIn: 'Arrivé',
  CheckedOut: 'Parti',
  Cancelled: 'Annulée',
  // Chambres
  Available: 'Disponible',
  Reserved: 'Réservée',
  Occupied: 'Occupée',
  Maintenance: 'Maintenance',
};

@Pipe({ name: 'statusLabel', standalone: true })
export class StatusLabelPipe implements PipeTransform {
  transform(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') return '—';
    return LABELS[String(value)] ?? String(value);
  }
}
