import { SERVICE_CATEGORIES } from './services';

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
}

export const SERVICE_OPTIONS: readonly ChoiceOption[] = [
  ...SERVICE_CATEGORIES.flatMap((category) =>
    category.services.map((service) => ({ id: service.id, label: service.title })),
  ),
  { id: 'otro', label: 'Otro' },
];

export const BUDGET_OPTIONS: readonly ChoiceOption[] = [
  { id: 'menos-10k', label: 'Menos de $10,000 MXN' },
  { id: '10k-40k', label: '$10,000 a $40,000 MXN' },
  { id: '40k-90k', label: '$40,000 a $90,000 MXN' },
  { id: 'mas-90k', label: 'Más de $90,000 MXN' },
  { id: 'sin-definir', label: 'Aún no lo sé' },
];

export const CONTACT_COPY = {
  responseTime: '24 horas hábiles',
} as const;
