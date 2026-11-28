import { SITE } from './site';

export interface PrivacySection {
  readonly title: string;
  readonly paragraphs: readonly string[];
  readonly items?: readonly string[];
}

export const PRIVACY_CONTROLLER = {
  name: '[Nombre completo o razón social del responsable]',
  tradeName: SITE.name,
  address: '[Calle, número, colonia, C.P.], Durango, Durango, México',
  email: SITE.email,
} as const;

export const PRIVACY_META = {
  title: 'Aviso de privacidad',
  intro:
    'Cómo tratamos los datos personales que nos compartes, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.',
  updatedAt: '28 de noviembre de 2026',
} as const;

export const PRIVACY_SUMMARY = {
  text: `${PRIVACY_CONTROLLER.name} (${PRIVACY_CONTROLLER.tradeName}), con domicilio en ${PRIVACY_CONTROLLER.address}, usará tu nombre, correo, empresa y lo que escribas en este formulario solo para responder a tu solicitud y prepararte una propuesta. Para limitar el uso de tus datos o ejercer tus derechos ARCO escríbenos a ${PRIVACY_CONTROLLER.email}.`,
  linkLabel: 'Consulta el aviso de privacidad integral',
} as const;

export const PRIVACY_SECTIONS: readonly PrivacySection[] = [
  {
    title: 'Identidad y domicilio del responsable',
    paragraphs: [
      `${PRIVACY_CONTROLLER.name}, quien opera bajo el nombre comercial ${PRIVACY_CONTROLLER.tradeName}, con domicilio en ${PRIVACY_CONTROLLER.address}, es responsable del tratamiento de tus datos personales.`,
      `Para cualquier asunto relacionado con tus datos personales puedes escribirnos a ${PRIVACY_CONTROLLER.email}.`,
    ],
  },
  {
    title: 'Datos personales que tratamos',
    paragraphs: [
      'Cuando nos escribes a través del formulario de contacto o por correo electrónico, tratamos los siguientes datos:',
    ],
    items: [
      'Nombre.',
      'Correo electrónico.',
      'Empresa u organización, si decides compartirla.',
      'Servicios que te interesan y presupuesto aproximado, si decides compartirlos.',
      'El contenido de tu mensaje.',
      'Datos técnicos que registra el servidor al visitar el sitio, como la dirección IP, la fecha y la hora, con fines de seguridad.',
    ],
  },
  {
    title: 'Datos personales sensibles',
    paragraphs: [
      'No solicitamos datos personales sensibles, como los relativos a tu salud, origen étnico, creencias religiosas, opiniones políticas o preferencia sexual. Te pedimos no incluirlos en tus mensajes.',
    ],
  },
  {
    title: 'Finalidades del tratamiento',
    paragraphs: [
      'Usamos tus datos personales para las siguientes finalidades, que son necesarias para atender tu solicitud y la relación que tengas con nosotros:',
    ],
    items: [
      'Responder tus mensajes y solicitudes de información.',
      'Preparar y enviarte propuestas y cotizaciones.',
      'Dar seguimiento a los proyectos que contrates con nosotros.',
      'Mantener la seguridad del sitio y prevenir usos indebidos.',
    ],
  },
  {
    title: 'Finalidades que requieren tu consentimiento',
    paragraphs: [
      'Actualmente no usamos tus datos para finalidades adicionales, como enviarte publicidad o boletines. Si en el futuro quisiéramos hacerlo, te pediremos tu consentimiento antes y podrás negarlo sin que eso afecte la atención que te damos.',
    ],
  },
  {
    title: 'Transferencias y encargados',
    paragraphs: [
      'No vendemos ni transferimos tus datos personales a terceros. Para operar el sitio y el correo electrónico nos apoyamos en proveedores de alojamiento y correo, que tratan los datos únicamente por cuenta nuestra y bajo nuestras instrucciones.',
      'Solo compartiríamos tus datos con una autoridad cuando una ley o una orden judicial nos lo exija.',
    ],
  },
  {
    title: 'Cómo limitar el uso de tus datos y ejercer tus derechos ARCO',
    paragraphs: [
      'Tienes derecho a conocer qué datos tenemos y cómo los usamos (acceso), a pedir que los corrijamos (rectificación), a que los eliminemos (cancelación) y a oponerte a su uso para fines específicos (oposición). También puedes revocar tu consentimiento o pedirnos que limitemos el uso o la divulgación de tus datos.',
      `Para hacerlo, envía una solicitud a ${PRIVACY_CONTROLLER.email} que incluya:`,
    ],
    items: [
      'Tu nombre y un medio para comunicarte la respuesta.',
      'Un documento que acredite tu identidad o, en su caso, la de tu representante.',
      'La descripción clara de los datos y del derecho que quieres ejercer.',
      'Cualquier otro elemento que nos ayude a localizar tus datos.',
    ],
  },
  {
    title: 'Plazos de respuesta',
    paragraphs: [
      'Te comunicaremos nuestra respuesta en un plazo máximo de 20 días hábiles a partir de que recibamos tu solicitud. Si es procedente, la haremos efectiva dentro de los 15 días hábiles siguientes a que te enviemos la respuesta. Estos plazos podrán ampliarse una sola vez por un periodo igual cuando las circunstancias lo justifiquen.',
    ],
  },
  {
    title: 'Cookies y tecnologías de rastreo',
    paragraphs: [
      'Este sitio no usa cookies de rastreo, herramientas de analítica ni publicidad de terceros. Las fuentes y demás recursos se sirven desde el propio sitio.',
    ],
  },
  {
    title: 'Cambios a este aviso',
    paragraphs: [
      'Podemos actualizar este aviso de privacidad por cambios en la ley o en la forma en que trabajamos. Publicaremos cualquier cambio en esta misma página e indicaremos la fecha de la última actualización.',
    ],
  },
  {
    title: 'Autoridad',
    paragraphs: [
      'Si consideras que tu derecho a la protección de datos personales ha sido vulnerado, puedes acudir ante la Secretaría Anticorrupción y Buen Gobierno, autoridad encargada de vigilar el cumplimiento de la ley.',
    ],
  },
];
