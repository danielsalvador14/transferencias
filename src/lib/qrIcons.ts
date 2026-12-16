// Íconos prediseñados para el centro del QR (viewBox 0 0 24 24, formas rellenas).
import type { QrPresetId } from './types';

export interface QrPreset {
  id: QrPresetId;
  label: string;
  /** Formas que se pintan con el color del ícono. */
  paths: string[];
  /** Detalles que se pintan con el fondo del recuadro (ej. las rayas del calcetín). */
  cutouts?: string[];
}

export const QR_PRESETS: readonly QrPreset[] = [
  {
    id: 'calcetin',
    label: 'Calcetín',
    paths: ['M7.5 2h8.5v9.6c0 .6.2 1.1.5 1.6l2.4 3.2a3.3 3.3 0 0 1-.7 4.6l-.2.2a3.3 3.3 0 0 1-4.6-.6l-5-5.5A4.5 4.5 0 0 1 7.5 12z'],
    cutouts: ['M7.5 4.4h8.5v1.3H7.5z', 'M7.5 7h8.5v1.3H7.5z'],
  },
  {
    id: 'bolsa',
    label: 'Bolsa de compras',
    paths: ['M5 8h14l-1.1 13H6.1z', 'M8.6 8V6.2a3.4 3.4 0 0 1 6.8 0V8h-1.6V6.2a1.8 1.8 0 0 0-3.6 0V8z'],
  },
  {
    id: 'corazon',
    label: 'Corazón',
    paths: ['M12 21s-8.5-5.3-8.5-11.2A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 8.5 2.8C20.5 15.7 12 21 12 21z'],
  },
  {
    id: 'estrella',
    label: 'Estrella',
    paths: ['M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z'],
  },
  {
    id: 'banco',
    label: 'Banco',
    paths: ['M12 2.5 3 7.2V9h18V7.2z', 'M5 10.2h2.6v6.6H5z', 'M10.7 10.2h2.6v6.6h-2.6z', 'M16.4 10.2H19v6.6h-2.6z', 'M3 18h18v3H3z'],
  },
];

export const QR_PRESET_IDS: readonly QrPresetId[] = QR_PRESETS.map((p) => p.id);

export const getQrPreset = (id: QrPresetId): QrPreset => QR_PRESETS.find((p) => p.id === id) ?? QR_PRESETS[0];
