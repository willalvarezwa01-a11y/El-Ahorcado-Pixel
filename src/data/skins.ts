import { HeroSkin } from '../types/game';

export const HERO_SKINS: {
  id: HeroSkin;
  name: string;
  desc: string;
  hatColor: string;
  bodyColor: string;
  accentColor: string;
}[] = [
  {
    id: 'caballero',
    name: 'Caballero',
    desc: 'Yelmo de acero, capa gris y penacho carmesí.',
    hatColor: '#94a3b8',
    bodyColor: '#64748b',
    accentColor: '#ef4444',
  },
  {
    id: 'mago',
    name: 'Mago Arcano',
    desc: 'Sombrero estelar, túnica azul y cinta dorada.',
    hatColor: '#2563eb',
    bodyColor: '#3b82f6',
    accentColor: '#fde047',
  },
  {
    id: 'pirata',
    name: 'Corsario',
    desc: 'Pañuelo carmesí, casaca de alta mar y garfio.',
    hatColor: '#b91c1c',
    bodyColor: '#dc2626',
    accentColor: '#f8fafc',
  },
  {
    id: 'exploradora',
    name: 'Exploradora',
    desc: 'Capucha esmeralda del bosque antiguo.',
    hatColor: '#10b981',
    bodyColor: '#059669',
    accentColor: '#fcd34d',
  },
  {
    id: 'astronauta',
    name: 'Astronauta',
    desc: 'Casco espacial con visor ámbar y traje lunar.',
    hatColor: '#e2e8f0',
    bodyColor: '#cbd5e1',
    accentColor: '#f59e0b',
  },
  {
    id: 'ninja',
    name: 'Ninja Sombra',
    desc: 'Máscara nocturna con banda roja y katana.',
    hatColor: '#1e293b',
    bodyColor: '#0f172a',
    accentColor: '#f43f5e',
  },
];
