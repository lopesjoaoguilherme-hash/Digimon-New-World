export const CREST_OPTIONS = [
  'Brasão da Coragem',
  'Brasão da Amizade',
  'Brasão do Amor',
  'Brasão do Conhecimento/ Sabedoria',
  'Brasão da Sinceridade / Pureza',
  'Brasão da Confiabilidade / Honestidade',
  'Brasão da Esperança',
  'Brasão da Luz',
] as const;

export const DIGIMON_PARTNER_OPTIONS = [
  'Agumon',
  'Gabumon',
  'Biyomon',
  'Tentomon',
  'Palmon',
  'Gomamon',
  'Patamon',
  'Tailmon',
] as const;

export interface AttachedAvatar {
  id: string;
  fileNumber: number;
  fileName: string;
  title: string;
  characterName: string;
  partnerDigimon: string;
  crest: string;
  badgeColor: string;
  url: string;
  fullUrl: string;
  headUrl: string;
  themeTag: string;
}

export const ATTACHED_AVATARS: AttachedAvatar[] = [
  {
    id: 'personagem-1',
    fileNumber: 1,
    fileName: 'Personagem 1.png',
    title: 'Personagem 1',
    characterName: 'Yamato "Matt" Ishida',
    partnerDigimon: 'Gabumon',
    crest: 'Brasão da Amizade',
    badgeColor: '#00658d',
    url: '/avatars/personagem_1_yamato.png',
    fullUrl: '/avatars/personagem_1_yamato_full.png',
    headUrl: '/avatars/personagem_1_yamato.png',
    themeTag: 'Floresta Digital (Tanemon)',
  },
  {
    id: 'personagem-2',
    fileNumber: 2,
    fileName: 'Personagem 2.png',
    title: 'Personagem 2',
    characterName: 'Sora Takenouchi',
    partnerDigimon: 'Biyomon',
    crest: 'Brasão do Amor',
    badgeColor: '#e11d48',
    url: '/avatars/personagem_2_sora.png',
    fullUrl: '/avatars/personagem_2_sora_full.png',
    headUrl: '/avatars/personagem_2_sora.png',
    themeTag: 'Praia Tropical da Ilha Arquivo',
  },
  {
    id: 'personagem-3',
    fileNumber: 3,
    fileName: 'Personagem 3.png',
    title: 'Personagem 3',
    characterName: 'Mimi Tachikawa',
    partnerDigimon: 'Palmon',
    crest: 'Brasão da Sinceridade / Pureza',
    badgeColor: '#059669',
    url: '/avatars/personagem_3_mimi.png',
    fullUrl: '/avatars/personagem_3_mimi_full.png',
    headUrl: '/avatars/personagem_3_mimi.png',
    themeTag: 'Cruzamento Urbano de Tóquio',
  },
  {
    id: 'personagem-4',
    fileNumber: 4,
    fileName: 'Personagem 4.png',
    title: 'Personagem 4',
    characterName: 'Hikari "Kari" Yagami',
    partnerDigimon: 'Tailmon',
    crest: 'Brasão da Luz',
    badgeColor: '#db2777',
    url: '/avatars/personagem_4_hikari.png',
    fullUrl: '/avatars/personagem_4_hikari_full.png',
    headUrl: '/avatars/personagem_4_hikari.png',
    themeTag: 'Deserto e Ruínas do Continente',
  },
  {
    id: 'personagem-5',
    fileNumber: 5,
    fileName: 'Personagem 5.png',
    title: 'Personagem 5',
    characterName: 'Joe Kido',
    partnerDigimon: 'Gomamon',
    crest: 'Brasão da Confiabilidade / Honestidade',
    badgeColor: '#4f46e5',
    url: '/avatars/personagem_5_joe.png',
    fullUrl: '/avatars/personagem_5_joe_full.png',
    headUrl: '/avatars/personagem_5_joe.png',
    themeTag: 'Quarto de Estudos com Gomamon',
  },
  {
    id: 'personagem-6',
    fileNumber: 6,
    fileName: 'Personagem 6.png',
    title: 'Personagem 6',
    characterName: 'Taichi "Tai" Yagami',
    partnerDigimon: 'Agumon',
    crest: 'Brasão da Coragem',
    badgeColor: '#f33509',
    url: '/avatars/personagem_6_taichi.png',
    fullUrl: '/avatars/personagem_6_taichi_full.png',
    headUrl: '/avatars/personagem_6_taichi.png',
    themeTag: 'Cavernas de Cristais Digitais',
  },
  {
    id: 'personagem-7',
    fileNumber: 7,
    fileName: 'Personagem 7.png',
    title: 'Personagem 7',
    characterName: 'Takeru "T.K." Takaishi',
    partnerDigimon: 'Patamon',
    crest: 'Brasão da Esperança',
    badgeColor: '#d97706',
    url: '/avatars/personagem_7_takeru.png',
    fullUrl: '/avatars/personagem_7_takeru_full.png',
    headUrl: '/avatars/personagem_7_takeru.png',
    themeTag: 'Rancho e Vila Primária',
  },
  {
    id: 'personagem-8',
    fileNumber: 8,
    fileName: 'Personagem 8.png',
    title: 'Personagem 8',
    characterName: 'Koushiro "Izzy" Izumi',
    partnerDigimon: 'Tentomon',
    crest: 'Brasão do Conhecimento/ Sabedoria',
    badgeColor: '#7c3aed',
    url: '/avatars/personagem_8_koushiro.png',
    fullUrl: '/avatars/personagem_8_koushiro_full.png',
    headUrl: '/avatars/personagem_8_koushiro.png',
    themeTag: 'Colina Florida dos Dados',
  },
];

/**
 * Finds if the given URL corresponds to one of the attached avatars
 */
export function findAttachedAvatar(url: string | undefined): AttachedAvatar | undefined {
  if (!url) return undefined;
  return ATTACHED_AVATARS.find(
    (a) => a.url === url || a.fullUrl === url || url.includes(`personagem_${a.fileNumber}_`)
  );
}
