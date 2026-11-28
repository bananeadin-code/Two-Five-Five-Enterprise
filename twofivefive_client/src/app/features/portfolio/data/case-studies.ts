import { type CaseStudy } from '../models/case-study';

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    slug: 'sistema-bom-manufacturera',
    title: 'Sistema BOM y de compras.',
    client: 'Empresa manufacturera en Durango',
    year: 2026,
    category: 'desarrollo',
    domain: null,
    summary: 'Sistema empresarial personalizado.',
    challenge:
      'El cliente perdía registros de datos, se acumulaban y estaban dispersos en archivos de Excel.',
    solution:
      'Construímos un sistema BOM multinivel que automatiza las órdenes de compra para sus proyectos y mantener sus registros en un solo lugar.',
    result: 'El resultado fue un sistema escalable, seguro y fácil de mantener.',
    stack: ['React', 'TypeScript', 'Node.js', 'MongoDB'],
    featured: true,
    cover: null,
  },
  {
    slug: 'kasea-store',
    title: 'Kasea Store',
    client: 'Persona física en España',
    year: 2026,
    category: 'cloud',
    domain: 'kasea.es',
    summary: 'Migración de E-commerce.',
    challenge:
      'La tienda vivía en Shopify, pero el cliente no podía mantener los gastos mensuales.',
    solution:
      'Migramos la tienda desde Shopify a una infraestructura propia del cliente más barata y fácil de monitorear.',
    result: 'La tienda ahora vive bajo monitoreo del cliente, sin depender de otros proveedores.',
    stack: ['Shopify', 'Render', 'GitHub Actions'],
    featured: true,
    cover: null,
  },
  {
    slug: 'empresa-de-bienes-pos',
    title: 'POS y CRM',
    client: 'Empresa de bienes en Durango',
    year: 2025,
    category: 'desarrollo',
    domain: null,
    summary: 'Sistema para Punto de Venta empresarial.',
    challenge:
      'El cliente tenía problemas con su sistema anterior, no se ajustaba a su dinámica y tenían pérdidas económicas',
    solution: 'Auditamos el sistema anterior y definimos un plan para rehacerlo y ajustarlo',
    result: 'Un sistema más completo, escalable y disponible para las tareas y ventas diarias',
    stack: ['React', 'Node.js', 'MySQL'],
    featured: true,
    cover: null,
  },
  {
    slug: 'proyecto-04',
    title: '[Proyecto 04]',
    client: '[Cliente]',
    year: 2025,
    category: 'cloud',
    domain: 'proyecto-04.com',
    summary: '[Qué construimos y para quién, en una o dos frases.]',
    challenge: '[Qué necesitaba el cliente y por qué]',
    solution: '[Qué diseñamos o construimos]',
    result: '[Un resultado real y medible]',
    stack: ['Linux', 'Nginx', 'Grafana'],
    featured: false,
    cover: null,
  },
];
