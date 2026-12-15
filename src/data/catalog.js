export const BEAR_COLORS = [
  {
    id: 'miel',
    name: 'Miel clásica',
    body: '#B87A4B',
    shade: '#8F5B34',
    muzzle: '#EAD5BC',
  },
  {
    id: 'polar',
    name: 'Blanco polar',
    body: '#EDE6DA',
    shade: '#C9BFB0',
    muzzle: '#FFFFFF',
  },
  {
    id: 'cacao',
    name: 'Cacao tostado',
    body: '#6B442A',
    shade: '#4A2D1B',
    muzzle: '#D9BEA3',
  },
  {
    id: 'arandano',
    name: 'Rosa invernal',
    body: '#C97B7E',
    shade: '#9E585B',
    muzzle: '#F5E4E2',
  },
  {
    id: 'avellana',
    name: 'Avellana suave',
    body: '#C99E72',
    shade: '#9E774F',
    muzzle: '#F2E5D5',
  },
];

export const BEAR_ACCESSORIES = [
  { id: 'bufanda', name: 'Bufanda tejida' },
  { id: 'gorro', name: 'Gorro navideño' },
  { id: 'mono', name: 'Moño dorado' },
  { id: 'corazon', name: 'Corazón de fieltro' },
];

export const GIFT_BOXES = [
  { id: 'carmesi', name: 'Caja carmesí', box: '#D1493F', ribbon: '#E8CFA0' },
  { id: 'bosque', name: 'Caja abeto', box: '#2B5947', ribbon: '#D1493F' },
  { id: 'crema', name: 'Caja marfil', box: '#EAE0D0', ribbon: '#B53B32' },
  { id: 'oro', name: 'Caja dorada', box: '#C8A464', ribbon: '#182C24' },
];

export const INITIAL_SAMPLE_GIFTS = [
  {
    id: 'sample-1',
    sender: 'Sofía',
    boxId: 'carmesi',
    message: 'Gracias por todas las risas de este año. Que el próximo venga lleno de proyectos increíbles.',
    createdAt: '2026-12-14',
  },
  {
    id: 'sample-2',
    sender: 'Mateo',
    boxId: 'oro',
    message: 'Un abrazo enorme hasta tu ciudad. Nos vemos pronto para celebrar.',
    createdAt: '2026-12-15',
  },
];

export const LEGAL_SECTIONS = {
  privacidad: {
    title: 'Política de privacidad',
    paragraphs: [
      'Saco Mágico funciona bajo el principio de minimización de datos: únicamente solicitamos un nombre o apodo visible y el texto de la dedicatoria navideña. No pedimos correos electrónicos, contraseñas, números telefónicos ni ubicación.',
      'En esta versión visual sin servidor, toda la información del saco y los regalos se guarda exclusivamente en el almacenamiento local de tu navegador (localStorage) y en los parámetros del enlace que decides compartir.',
      'No vendemos, cedemos ni compartimos información personal con terceros ni enviamos correos comerciales.',
    ],
  },
  terminos: {
    title: 'Términos del servicio',
    paragraphs: [
      'Este espacio está diseñado para intercambiar mensajes festivos respetuosos entre amigos y familiares. Queda prohibido publicar contenido ofensivo, acoso o información privada de terceros.',
      'El servicio es completamente gratuito y no incluye suscripciones, compras integradas ni cargos ocultos para desbloquear mensajes.',
      'Uso dirigido a personas mayores de 14 años o menores que cuenten con autorización explícita de su madre, padre o tutor legal.',
    ],
  },
  cookies: {
    title: 'Almacenamiento local y licencias',
    paragraphs: [
      'No utilizamos cookies de rastreo publicitario ni analítica invasiva. Únicamente empleamos almacenamiento técnico local (localStorage) para recordar tu saco, la configuración de tu oso y tus preferencias de privacidad.',
      'Tipografías utilizadas: Fraunces y Plus Jakarta Sans bajo licencia abierta SIL Open Font License (OFL). Iconografía de interfaz: Lucide Icons (licencia ISC). Ilustraciones de escena: diseño vectorial original creado para este proyecto.',
    ],
  },
  responsable: {
    title: 'Datos del responsable',
    paragraphs: [
      'Responsable del proyecto: [Sky Studio]',
      'Contacto para consultas o reportes: [soporte.holowear@gmail.com]',
      'Ubicación: [Guanajuato, México]',
      'Puedes eliminar todos tus datos guardados en cualquier momento desde el botón de borrado inmediato situado abajo.',
    ],
  },
};