---
orden: 1
titulo: SAS
etiqueta: SAS · Sistema para una academia de baile
meta: Sistema a la medida · 2026
subtitulo: Sistema de gestión para una academia de baile
resumen: Inscripciones, paquetes de horas, clases, asistencia y pagos de una academia de baile en un solo sistema, con un portal para la administración, otro para maestros y otro para alumnos, y una página pública para atraer alumnos nuevos.
contraportada: Una academia de baile llevaba inscripciones, clases y pagos en hojas sueltas. SAS los junta en un solo sistema, con un portal para cada quien.
stack:
  - { area: Sistema, items: [React, TypeScript, Vite] }
  - { area: Página pública, items: [React, Tailwind CSS] }
  - { area: Datos y acceso, items: [Supabase, PostgreSQL, Edge Functions] }
  - { area: Reportes, items: [jsPDF, CSV] }
lomo: { texto: SAS, fondo: '#b3162b', tinta: '#fbe8eb', ancho: 54, alto: 322, grosor: 226 }
portada:
  estilo: proyecto
  titulo: SAS
  lineas: [Sistema de gestión para, una academia de baile]
  pie: Dilan Escobar · 2026
---

#### La problemática

La academia vende paquetes de horas. Inscripciones, clases, asistencia y pagos se llevaban en hojas sueltas, así que saber cuántas horas le quedaban a un alumno o quién tenía un pago pendiente era trabajo de buscar y sumar.

***

#### La solución

Un solo sistema con tres portales. La administración maneja alumnos, paquetes y pagos; los maestros pasan asistencia desde el teléfono; cada alumno ve sus clases y su saldo de horas.

Y una página pública donde quien llega por primera vez conoce las clases y los horarios.

***

#### Qué hace

- Inscripciones y paquetes de horas
- Calendario de clases y eventos
- Asistencia desde el teléfono
- Pagos con tarjeta y transferencia
- 26 reportes exportables a PDF y CSV
- Un video tutorial por módulo

***

![Página pública de la academia](/img/sas-landing.webp)
