export interface ContactChannel {
  readonly label: string;
  readonly href: `https://${string}`;
}

export interface SiteConfig {
  readonly name: string;
  readonly tagline: string;
  readonly summary: string;
  readonly city: string | null;
  readonly email: string;
  readonly channels: readonly ContactChannel[];
}

export const SITE: SiteConfig = {
  name: '2 Five Five',
  tagline: 'Desarrollo de software e infraestructura en la nube',
  summary: 'Desarrollo de software e infraestructura en la nube pensado para escalar y ser seguro.',
  city: 'Durango',
  email: 'servicios@2fivefive.com',
  channels: [],
};
