# Bot de Turismo SMT 🏛️

Asistente virtual de San Miguel de Tucumán migrado de n8n a Node.js nativo. Integra WhatsApp (vía ManyChat), Inteligencia Artificial (OpenRouter/Gemini), Memoria Conversacional Dinámica y la Agenda Cultural Municipal.

## 🚀 Inicio Rápido

### Requisitos
- Node.js v18+
- PostgreSQL (en desarrollo, la base `turismo_dev` de la VPS por un túnel SSH; ver `db/README.md`)
- API Key de OpenRouter
- API Key de ManyChat

### Configuración
1. Clonar el repositorio.
2. Ir a la carpeta `backend/`.
3. Crear un archivo `.env` (guíate por `.env.example`).
4. Instalar dependencias: `npm install`.

### Ejecución (Desarrollo)
Para probar localmente con ManyChat:
1. En una terminal: `npm run dev` (Inicia el server en el puerto 3000).
2. En otra terminal: `npm run tunnel` (Crea un túnel público y te da la URL para ManyChat).

## 📂 Estructura del Proyecto

- `backend/`: Servidor Express, lógica de IA y servicios de integración.
- `dashboard/`: (Opcional) Interfaz de administración de FAQs e interacciones.
- `db/`: base de datos en la VPS. Migración desde Supabase, alta de admins y descarga de archivos (ver `db/README.md`).
- `supabase_*.sql`: historia del esquema de cuando la base estaba en Supabase. Siguen sirviendo para armar una base de desarrollo desde cero (en orden, más `db/001_fuera_de_supabase.sql`).

## 🚌 Sitio público (Next.js)

- `/`: Landing selectora — elegí entre Bus Turístico y Bus Educativo.
- `/turistico`: Circuitos para turistas y vecinos. Salidas programadas con cupos en tiempo real, reserva auto-confirmada y contenido en español e inglés (toggle ES/EN).
- `/educativo`: Solicitud de turnos institucionales para escuelas (Circuito Histórico Cultural).
- `/admin/turistico`: Panel para crear salidas (individuales o recurrentes por semana), ver inscriptos, cancelar salidas con aviso por mail, exportar a Excel, y administrar el catálogo de circuitos (pestaña Circuitos: crear/editar/desactivar, cupo por defecto, traducción automática al inglés).
- `/admin/solicitudes` (Bus Educativo): solicitudes + botón **Circuitos** (catálogo educativo propio, separado del turístico, con días y turnos por circuito) + botón **Configuración** (bloqueo temporal de reservas, mínimo/máximo de alumnos).

### 💬 Chat de Migue en el sitio

En las páginas públicas aparece Migue, el mismo asistente de WhatsApp y Telegram (texto, notas de voz y fotos de lugares). El widget habla con el backend del bot (`POST /api/chat/web`); se activa con la URL de ese endpoint en el `.env.local` (y en el `.env` de la VPS; se lee al compilar). Deploy completo en `backend/DEPLOY.md`.

```
# backend/.env (local): PORT=3005, porque Next.js usa el 3000, que es el origen permitido por defecto
NEXT_PUBLIC_MIGUE_CHAT_URL=http://localhost:3005/api/chat/web   # en producción, la URL del VPS
```

Si Next.js corre en otro puerto, agregá ese origen en `WEB_CHAT_ALLOWED_ORIGINS` del backend.

### 🌐 Traducción automática de circuitos (opcional)

Al crear o editar un circuito turístico desde el panel, el contenido se traduce al inglés con IA (OpenRouter, mismo proveedor que el bot). Requiere `OPENROUTER_API_KEY` en el `.env`. Sin la clave, los circuitos nuevos se muestran en español también en la versión en inglés.

```
OPENROUTER_API_KEY=sk-or-...
OPENROUTER_TRANSLATE_MODEL=google/gemini-3.8-flash   # opcional: se prueba antes que los de src/lib/ia-openrouter.ts
```

### 📧 Mail de confirmación de reservas (opcional)

Al confirmarse una reserva del bus turístico se envía un correo al turista (en su idioma, ES o EN). Requiere configurar SMTP en el `.env`; si falta, la reserva funciona igual y solo se omite el correo.

```
SMTP_HOST=smtp.ejemplo.com
SMTP_PORT=587
SMTP_USER=usuario@smt.gob.ar
SMTP_PASS=xxxxxxxx
SMTP_FROM="Bus Turístico SMT <turismo@smt.gob.ar>"   # opcional, default: SMTP_USER
SMTP_SECURE=false                                     # opcional, "true" para puerto 465
SMTP_REPLY_TO=turismo@smt.gob.ar                      # opcional
```

## 🛠️ Tecnologías
- **Backend:** Node.js, Express.
- **IA:** LangChain, OpenRouter (Gemini Flash & Pro).
- **Base de Datos:** PostgreSQL 16 en la VPS (antes Supabase), con postgres.js. Fotos y adjuntos en disco.
- **Integración:** ManyChat API (WhatsApp).
