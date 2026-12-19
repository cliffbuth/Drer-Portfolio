// Datos generales del sitio. Cambia estos valores por los tuyos.
export const sitio = {
  nombre: 'Dilan Escobar',
  nombreCompleto: 'Dilan René Escobar Rodríguez',
  iniciales: 'DE',
  rol: 'Desarrollador web',
  email: 'cliffbuth@gmail.com',
  disponible: true,
  url: 'https://cliffbuth.github.io/portafolio/',
  titulo: 'Dilan Escobar: webs y sistemas a la medida para pymes',
  descripcion:
    'Desarrollador web independiente. Hago sitios para empresas y sistemas internos de pagos, citas, inventario y reportes.',
  redes: [
    { nombre: 'Instagram', url: 'https://www.instagram.com/_drer_/' },
    { nombre: 'GitHub', url: 'https://github.com/cliffbuth' },
  ],
};

// La acción principal: el mismo texto en el nav, el hero y el cierre.
export const accion = {
  texto: 'Pedir cotización',
  href: `mailto:${sitio.email}?subject=${encodeURIComponent('Cotización de proyecto')}`,
};

export const servicios = [
  {
    titulo: 'Sitios web para empresas',
    texto: 'Páginas que cargan rápido en el teléfono, con tus servicios, WhatsApp y formularios de contacto.',
  },
  {
    titulo: 'Sistemas a la medida',
    texto: 'Inventario, ventas, citas o reportes que hoy viven en hojas de cálculo, en un sistema con usuarios y permisos.',
  },
  {
    titulo: 'Integraciones con pagos y correo',
    texto: 'Conecto tu sistema con pagos con tarjeta, transferencias, correo o facturación para quitar trabajo repetido.',
  },
  {
    titulo: 'Mantenimiento y soporte',
    texto: 'Respaldos, actualizaciones y cambios después del lanzamiento, para que tu sitio o sistema siga funcionando.',
  },
];

export const proceso = [
  {
    paso: 'Descubrir',
    texto: 'Entiendo tu negocio antes de escribir código. En SAS empecé por los paquetes de horas, precios y vigencias de la academia.',
    imagen: 'img/sas-paquetes.webp',
    alt: 'Pantalla de SAS con los paquetes de horas de la academia y sus precios en quetzales',
  },
  {
    paso: 'Diseñar',
    texto: 'Propongo las pantallas para computadora y teléfono. El calendario de SAS se usa igual en los dos.',
    imagen: 'img/sas-movil-calendario.webp',
    alt: 'Calendario mensual de SAS en un teléfono, con las clases de cada día',
    telefono: true,
  },
  {
    paso: 'Desarrollar',
    texto: 'Construyo por etapas y te muestro avances que puedes probar, como el registro de pagos por tarjeta y transferencia.',
    imagen: 'img/sas-pagos.webp',
    alt: 'Historial de pagos de un alumno en SAS, con método de pago y estado de cada uno',
  },
  {
    paso: 'Lanzar',
    texto: 'Publico el sistema y enseño a tu equipo a usarlo. Para SAS grabé un video tutorial de cada módulo.',
    imagen: 'img/sas-tutorial.webp',
    alt: 'Cuadro de un video tutorial de SAS que explica cómo crear un paquete',
  },
];

export const herramientas = [
  { id: 'react', nombre: 'React' },
  { id: 'typescript', nombre: 'TypeScript' },
  { id: 'astro', nombre: 'Astro' },
  { id: 'vitejs', nombre: 'Vite' },
  { id: 'nodejs', nombre: 'Node.js' },
  { id: 'express', nombre: 'Express', ancho: true },
  { id: 'postgres', nombre: 'PostgreSQL' },
  { id: 'supabase', nombre: 'Supabase' },
  { id: 'git', nombre: 'Git' },
  { id: 'github', nombre: 'GitHub' },
];
