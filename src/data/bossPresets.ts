import { BossEncounter } from '../types';

export interface BossPreset {
  id: string;
  name: string;
  digimonName: string;
  stage: string;
  defaultPv: number;
  badgeColor: string;
  description: string;
  avatarUrl: string;
}

export const BOSS_PRESETS: BossPreset[] = [
  {
    id: 'boss-alphamon',
    name: 'Alphamon',
    digimonName: 'Alphamon',
    stage: 'Mega (Cavaleiro Real)',
    defaultPv: 150,
    badgeColor: '#1e293b',
    description: 'Lendário Cavaleiro Real supremo, líder misterioso com armadura negra e dourada, portador da espada divina Ouryuken e do poder Alpha InForce.',
    avatarUrl: '/alphamon.jpg',
  },
  {
    id: 'boss-apocalymon',
    name: 'Apocalymon',
    digimonName: 'Apocalymon',
    stage: 'Supremo (Desconhecido)',
    defaultPv: 250,
    badgeColor: '#1e1b4b',
    description: 'Entidade primordial das trevas profundas nascida dos dados excluídos e de todo rancor do Mundo Digital.',
    avatarUrl: '/apocalymon.jpg',
  },
  {
    id: 'boss-etemon',
    name: 'Etemon',
    digimonName: 'Etemon',
    stage: 'Ultimate (Perfeito)',
    defaultPv: 60,
    badgeColor: '#ca8a04',
    description: 'O rei autoproclamado dos Digimons com óculos escuros, chaveiro do Monzaemon, Redes das Trevas e Concertos Desafinados.',
    avatarUrl: '/etemon.jpg',
  },
  {
    id: 'boss-imperador-digimon',
    name: 'Imperador Digimon',
    digimonName: 'Imperador Digimon',
    stage: 'Vilão Tirano',
    defaultPv: 250,
    badgeColor: '#581c87',
    description: 'Ken Ichijouji como o Imperador Digimon com óculos digitais, capa dourada e Wormmon, comandando a metrópole cibernética.',
    avatarUrl: '/imperador_digimon.jpg',
  },
  {
    id: 'boss-kimeramon',
    name: 'Kimeramon',
    digimonName: 'Kimeramon',
    stage: 'Ultimate (Quimera Composta)',
    defaultPv: 70,
    badgeColor: '#991b1b',
    description: 'Besta quimérica sintética gerada pelo Imperador Digimon fundindo dados e membros dos Digimons mais temíveis.',
    avatarUrl: '/kimeramon.jpg',
  },
  {
    id: 'boss-lady-devimon',
    name: 'Lady Devimon',
    digimonName: 'Lady Devimon',
    stage: 'Ultimate (Trevas Nobres)',
    defaultPv: 80,
    badgeColor: '#4a044e',
    description: 'Nobre guerreira corrompida das trevas com foice acorrentada em vórtice sombrio, garras carmesim e asas de morcego.',
    avatarUrl: '/ladydevimon.jpg',
  },
  {
    id: 'boss-metalsedramon',
    name: 'MetalSeadramon',
    digimonName: 'MetalSeadramon',
    stage: 'Mega (Dark Master)',
    defaultPv: 130,
    badgeColor: '#0284c7',
    description: 'Dark Master soberano dos mares com couraça cromada e dourada de Chrome Digizoid, emergindo nas ruínas submersas com o Canhão Fluvial Ultimate Stream.',
    avatarUrl: '/metalseadramon.jpg',
  },
  {
    id: 'boss-piedmon',
    name: 'Piedmon',
    digimonName: 'Piedmon',
    stage: 'Mega (Dark Master)',
    defaultPv: 100,
    badgeColor: '#be185d',
    description: 'Líder sádico dos Dark Masters nas ruínas góticas, empunhando as Espadas Mágicas Trump Sword e transformando seus rivais em chaveiros.',
    avatarUrl: '/piedmon.jpg',
  },
  {
    id: 'boss-pinocchimon',
    name: 'Pinocchimon',
    digimonName: 'Pinocchimon',
    stage: 'Mega (Dark Master)',
    defaultPv: 150,
    badgeColor: '#854d0e',
    description: 'Dark Master marionete cruel da floresta, manipulando alvos com sua cruz de marionete e o Martelo Revólver Bullet Hammer.',
    avatarUrl: '/pinocchimon.jpg',
  },
  {
    id: 'boss-vamdemon',
    name: 'Vamdemon',
    digimonName: 'Vamdemon',
    stage: 'Ultimate (Perfeito)',
    defaultPv: 95,
    badgeColor: '#881337',
    description: 'Lorde vampiro aristocrata das trevas no castelo gótico, senhor do Chicote Sangrento e da revoada mortal de morcegos.',
    avatarUrl: '/vamdemon.jpg',
  },
];

export const INITIAL_BOSS: BossEncounter = {
  id: BOSS_PRESETS[0].id,
  name: BOSS_PRESETS[0].name,
  digimonName: BOSS_PRESETS[0].digimonName,
  stage: BOSS_PRESETS[0].stage,
  currentPv: BOSS_PRESETS[0].defaultPv,
  maxPv: BOSS_PRESETS[0].defaultPv,
  badgeColor: BOSS_PRESETS[0].badgeColor,
  description: BOSS_PRESETS[0].description,
  avatarUrl: BOSS_PRESETS[0].avatarUrl,
  isDefeated: false,
};
