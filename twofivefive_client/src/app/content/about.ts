export interface Principle {
  readonly title: string;
  readonly description: string;
}

export interface TeamMember {
  readonly name: string;
  readonly role: string;
  readonly focus: readonly string[];
}

export interface StackGroup {
  readonly area: string;
  readonly tools: readonly string[];
}

export const ABOUT_STORY: readonly string[] = [
  'Somos un equipo de estudiantes de ciberseguridad en Durango que ya desarrolla y opera proyectos.',
  'Nos juntamos porque entre todos cubrimos el camino completo, el cual es escribir el software, levantar la infraestructura en la nube, mantenerla monitoreada y cuidar su seguridad.',
  'Trabajamos de forma freelance, con trato directo y sin intermediarios, para que siempre sepas quién está construyendo tu proyecto y cómo va.',
];

export const PRINCIPLES: readonly Principle[] = [
  {
    title: 'Seguridad desde el inicio',
    description:
      'Venimos de la ciberseguridad, así que validamos datos, cuidamos accesos y endurecemos servidores desde el primer día.',
  },
  {
    title: 'Comunicación directa',
    description:
      'Hablas con quien construye tu proyecto. Te explicamos cada decisión en lenguaje claro y te mostramos avances reales.',
  },
  {
    title: 'Pensado para crecer',
    description:
      'Construimos con código ordenado, pruebas e infraestructura documentada para que tu sistema aguante cuando tu negocio crezca.',
  },
];

export const TEAM: readonly TeamMember[] = [
  {
    name: 'Damián Carrasco',
    role: 'Desarrollo full stack & DevOps',
    focus: ['React', 'Node.js', 'Spring boot', 'TypeScript', 'Bases de datos', 'AWS', 'Golang'],
  },
  {
    name: 'Rodolfo Reyes',
    role: 'Cloud & Redes',
    focus: ['AWS', 'Docker', 'Linux', 'IoT', 'Redes'],
  },
  {
    name: 'Néstor Moreno',
    role: 'Redes & seguridad',
    focus: ['Seguridad en redes', 'Hardening', 'Pentesting'],
  },
  {
    name: 'Iván Cambero',
    role: 'SO & Redes',
    focus: ['Ciencia de datos', 'Sistemas operativos', 'Redes'],
  },
  {
    name: 'Erick Perea',
    role: 'Infraestructura en la nube & Pentest',
    focus: ['AWS', 'Docker', 'Linux', 'Pentesting'],
  },
  {
    name: 'Alonso Ruiz',
    role: 'Secretario de 2 Five Five',
    focus: ['Atención al cliente', 'Administrador de proyectos'],
  },
];

export const STACK: readonly StackGroup[] = [
  { area: 'Lenguajes', tools: ['TypeScript', 'Java', 'Python', 'Golang', 'PHP', 'Rust'] },
  { area: 'Frontend', tools: ['Angular', 'React', 'Tailwind CSS', 'JWT'] },
  {
    area: 'Backend y datos',
    tools: ['Spring Boot', 'Node.js', 'Python', 'PostgreSQL', 'MySQL', 'SQLite', 'MongoDB'],
  },
  { area: 'Nube y DevOps', tools: ['AWS', 'Docker', 'GitHub Actions'] },
  { area: 'Redes y sistemas', tools: ['Linux', 'Windows Server', 'TCP/IP', 'VPN', 'VPS'] },
  { area: 'IoT', tools: ['ESP32', 'MQTT', 'Raspberry Pi'] },
];
