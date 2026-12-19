---
orden: 2
titulo: SIPAC
etiqueta: SIPAC · Planificación académica
subtitulo: Planificación académica y carga docente
resumen: 'Un sistema para planificar los cursos, los salones y la carga de los docentes de cada semestre, con revisión y aprobación por roles.'
contraportada: Planificar un semestre pasaba por correos y hojas de cálculo. SIPAC lo vuelve un flujo con revisión, aprobación e historial.
stack:
  - { area: Frontend, items: [React, TypeScript, Vite] }
  - { area: Backend, items: [Node.js, Express, TypeScript, JWT] }
  - { area: Datos, items: [PostgreSQL, Supabase] }
  - { area: Equipo, items: [Monorepo con pnpm, Git y GitHub] }
lomo: { texto: SIPAC, fondo: '#14306b', tinta: '#e9eefa', ancho: 54, alto: 322, grosor: 226 }
portada:
  estilo: proyecto
  titulo: SIPAC
  lineas: [Planificación académica, y carga docente]
---

#### La problemática

Planificar un semestre pasaba por correos y hojas de cálculo: cada coordinación armaba su propuesta por su lado y la revisión dependía de reenviar archivos hasta dar con la versión correcta.

***

#### La solución

Un sistema donde cada coordinación arma su planificación y la envía a revisión. Quien autoriza la aprueba o la devuelve con observaciones, y todo queda en un historial.

Cada persona entra con su rol: docente, coordinación, autorización o administración.

***

#### Qué hace

- Bandeja de planificaciones por revisar
- Periodos, secciones y carga docente
- Catálogos de salones, ciclos, cursos y horarios
- Reportes de planificaciones aprobadas, docentes y uso de salones
- Historial de cada autorización

***

![Inicio de sesión de SIPAC](/img/sipac-login.webp)
