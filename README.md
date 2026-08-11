# C-Sessiones — Cronograma Estratégico

Herramienta visual de cronograma de comunicaciones, convocatoria y venta de entradas para C-Sessiones (8–9 octubre 2026, Metropolitan Santiago, Vitacura).

## Funcionalidades

- **4 vistas**: Línea de tiempo semanal · Calendario mensual · Kanban por estado · Inventario de piezas
- **Filtros**: Por fase / público / estado / tipo de acción / solo hitos
- **Búsqueda** libre por texto
- **Modal de detalle** con toda la información de cada acción
- **Cambio de estado** rápido en vista Kanban

## Deploy en Vercel

### Opción A — Vercel CLI (más rápido)
```bash
npm install -g vercel
cd csessiones-cronograma
vercel --prod
```

### Opción B — GitHub + Vercel (recomendado para trabajo en equipo)
1. Subir esta carpeta a un repositorio en GitHub
2. Ir a [vercel.com](https://vercel.com) → New Project
3. Importar el repositorio
4. Framework preset: **Vite**
5. Build command: `npm run build`
6. Output directory: `dist`
7. Deploy

## Desarrollo local
```bash
npm install
npm run dev
```
Abre `http://localhost:5173`

## Actualizar datos

Todos los datos del cronograma están en `src/data.js`. Para agregar o modificar acciones, edita el arreglo `ACCIONES`. Cada acción tiene esta estructura:

```js
{
  id: 'identificador-unico',
  fecha_inicio: 'YYYY-MM-DD',
  fecha_fin: 'YYYY-MM-DD',
  fase: 'F1',             // F1-F8, P27
  publico: ['CLevel'],    // CLevel, Ecosistema, Prensa, Sponsors2027, Interno, Ogawa, Todos
  objetivo: '...',
  accion: '...',
  pieza: '...',           // '—' si no aplica
  canal: ['WhatsApp'],
  cta: '...',
  responsable: ['DE CRTIC'],
  dependencias: [],       // IDs de acciones previas
  estado: 'pendiente',   // pendiente · en_produccion · en_aprobacion · aprobado · publicado · completado
  es_hito: false,
  tipo: 'produccion_pieza', // produccion_pieza · envio_mailing · publicacion_rrss · reunion · contacto_directo · gestion_prensa · gestion_externa · logistica · evento
  notas: '...',
}
```
