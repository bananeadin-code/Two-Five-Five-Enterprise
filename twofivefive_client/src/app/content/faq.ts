export interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: '¿Cuánto tarda un proyecto?',
    answer:
      'Depende del alcance. Un sitio sencillo puede estar listo en pocas semanas y un sistema a medida puede tomar algunos meses. Antes de empezar recibes un cronograma por etapas para que sepas qué esperar y cuándo.',
  },
  {
    question: '¿Cuánto cuesta?',
    answer:
      'Cotizamos cada proyecto según lo que necesitas. Después de la primera llamada te enviamos una propuesta por escrito con el alcance, los tiempos y el costo detallado, sin compromiso.',
  },
  {
    question: '¿El código y la infraestructura son míos?',
    answer:
      'Sí. Al terminar te entregamos el código, los accesos a tu infraestructura y la documentación, para que tengas el control total de tu proyecto.',
  },
  {
    question: '¿Dan mantenimiento después del lanzamiento?',
    answer:
      'Sí. Podemos acordar un plan de soporte para corregir errores, actualizar dependencias, vigilar que tu sistema siga en línea y hacer mejoras con el tiempo.',
  },
  {
    question: '¿Pueden mejorar un sistema que ya tengo?',
    answer:
      'Sí. Primero lo revisamos para entender cómo funciona y qué está fallando, y después te proponemos un plan para mejorarlo o, si conviene, rehacerlo.',
  },
  {
    question: '¿Trabajan con clientes fuera de Durango?',
    answer:
      'Sí. Trabajamos en remoto con llamadas y avances en línea, así que podemos colaborar contigo estés donde estés.',
  },
];
