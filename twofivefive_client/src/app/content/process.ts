export interface ProcessStep {
  readonly title: string;
  readonly summary: string;
  readonly deliverables: readonly string[];
}

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    title: 'Conversamos',
    summary:
      'Una llamada sin costo para entender tu negocio, lo que necesitas resolver y el presupuesto con el que cuentas.',
    deliverables: ['Diagnóstico inicial de tu necesidad', 'Respuestas a tus dudas técnicas'],
  },
  {
    title: 'Proponemos',
    summary:
      'Antes de empezar recibes por escrito el alcance, los tiempos y el costo, para que decidas con toda la información.',
    deliverables: [
      'Propuesta con alcance y entregables',
      'Cronograma por etapas',
      'Cotización detallada',
    ],
  },
  {
    title: 'Construimos',
    summary:
      'Desarrollamos por etapas y te mostramos avances que puedes revisar y comentar antes de seguir.',
    deliverables: ['Entregas parciales revisables', 'Entorno de pruebas', 'Seguimiento constante'],
  },
  {
    title: 'Entregamos',
    summary: 'Publicamos tu proyecto, lo documentamos y te acompañamos después del lanzamiento.',
    deliverables: [
      'Despliegue en producción',
      'Documentación técnica',
      'Soporte después del lanzamiento',
    ],
  },
];
