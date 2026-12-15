export const BEAR_COLORS = [
  { id: 'miel', name: 'Miel', body: '#C68B59', muzzle: '#F2DEC4' },
  { id: 'cacao', name: 'Cacao', body: '#6E4730', muzzle: '#D9BC9A' },
  { id: 'polar', name: 'Polar', body: '#F4EFE6', muzzle: '#E2D4C0' },
  { id: 'canela', name: 'Canela', body: '#9E5B3A', muzzle: '#E8C9A8' },
  { id: 'gris', name: 'Invierno', body: '#8C8881', muzzle: '#E5DFD5' },
];

export const BEAR_ACCESSORIES = [
  { id: 'bufanda', name: 'Bufanda roja' },
  { id: 'gorro', name: 'Gorro navideño' },
  { id: 'mono', name: 'Moño dorado' },
  { id: 'corazon', name: 'Corazón de fieltro' },
];

export const GIFT_BOXES = [
  { id: 'carmesi', name: 'Carmesí', box: '#C83E34', ribbon: '#E7C88B' },
  { id: 'pino', name: 'Pino', box: '#2D5A44', ribbon: '#F2ECE1' },
  { id: 'oro', name: 'Dorado', box: '#C49A45', ribbon: '#FFFDF9' },
  { id: 'noche', name: 'Noche', box: '#263849', ribbon: '#E7C88B' },
  { id: 'crema', name: 'Marfil', box: '#EFE7D6', ribbon: '#C83E34' },
  { id: 'ciruela', name: 'Ciruela', box: '#6B3646', ribbon: '#E7C88B' },
];

export const GIFT_FONTS = [
  {
    id: 'editorial',
    name: 'Editorial',
    className: 'font-display',
    sample: 'Querido amigo...',
  },
  {
    id: 'sans',
    name: 'Moderna',
    className: 'font-sans',
    sample: 'Querido amigo...',
  },
  {
    id: 'handwriting',
    name: 'Manuscrita',
    className: 'font-handwriting text-lg sm:text-xl',
    sample: 'Querido amigo...',
  },
];

export const GIFT_TAGS = [
  { id: 'carino', label: 'Con cariño' },
  { id: 'navidad', label: '¡Feliz Navidad!' },
  { id: 'abrazo', label: 'Un abrazo grande' },
  { id: 'deseo', label: 'Mis mejores deseos' },
];

export const INITIAL_SAMPLE_GIFTS = [
  {
    id: 'sample-1',
    sender: 'Sofía',
    boxId: 'carmesi',
    fontId: 'editorial',
    tagId: 'carino',
    message: 'Gracias por todas las risas de este año. Que el próximo venga lleno de proyectos increíbles.',
    createdAt: '2026-12-10',
  },
  {
    id: 'sample-2',
    sender: 'Mateo',
    boxId: 'pino',
    fontId: 'handwriting',
    tagId: 'navidad',
    message: 'Un abrazo enorme hasta donde estés. ¡Feliz Navidad y próspero año nuevo!',
    createdAt: '2026-12-12',
  },
  {
    id: 'sample-3',
    sender: 'Valeria',
    boxId: 'oro',
    fontId: 'sans',
    tagId: 'abrazo',
    message: 'Que nunca falten buenos momentos, café caliente y metas cumplidas.',
    createdAt: '2026-12-14',
  },
];

export const LEGAL_SECTIONS = [
  {
    id: 'privacidad',
    title: 'Política de privacidad',
    paragraphs: [
      'Lazo almacena únicamente el nombre o apodo elegido para tu saco, la configuración visual de tu oso y los mensajes que tus amigos decidan dejar.',
      'No solicitamos correo electrónico, contraseñas ni datos bancarios. Puedes eliminar tus datos locales en cualquier momento desde el pie de página.',
    ],
  },
  {
    id: 'terminos',
    title: 'Términos del servicio',
    paragraphs: [
      'El servicio está pensado para intercambiar dedicatorias navideñas de forma respetuosa entre amigos y familiares.',
      'Queda prohibido publicar mensajes ofensivos, spam o contenido que vulnere derechos de terceros.',
    ],
  },
  {
    id: 'cookies',
    title: 'Cookies y licencias',
    paragraphs: [
      'Utilizamos almacenamiento local del navegador (localStorage) exclusivamente para recordar tu saco activo y tus preferencias de visualización.',
      'Interfaz desarrollada con React, Three.js y Lucide Icons bajo sus respectivas licencias abiertas.',
    ],
  },
  {
    id: 'responsable',
    title: 'Responsable y contacto',
    paragraphs: [
      'Lazo es un proyecto independiente creado para celebrar las fiestas decembrinas con postales digitales interactivas.',
      'Para dudas o solicitudes relacionadas con tus datos, puedes utilizar la opción de borrado directo disponible en esta aplicación.',
    ],
  },
];

export function getDaysUntilChristmas() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const today = new Date(currentYear, now.getMonth(), now.getDate());
  let christmas = new Date(currentYear, 11, 25);

  if (today > christmas) {
    christmas = new Date(currentYear + 1, 11, 25);
  }

  const diffMs = christmas.getTime() - today.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}