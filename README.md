# 🔥 OfertazosMX

**Plataforma automatizada de agregación y distribución de ofertas para México.**

Scraping de ofertas → Scoring inteligente → Copy con IA → Distribución multicanal → Tracking de conversiones

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_≥18-339933?style=flat&logo=node.js&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

---

## ¿Qué es OfertazosMX?

OfertazosMX es una plataforma que automatiza el ciclo completo de un negocio de ofertas:

1. **Scraping** — Extrae ofertas de Amazon MX, Walmart MX, Mercado Libre y Liverpool
2. **Scoring** — Califica cada oferta de 0-100 usando descuento, categoría, tienda e historial
3. **Copy con IA** — Claude genera copies optimizados para TikTok, WhatsApp, Telegram e Instagram
4. **Distribución** — Publica automáticamente en Telegram, semi-auto en WhatsApp/Instagram, y genera scripts para TikTok
5. **Tracking** — Short links con tracking de clics y conversiones por canal
6. **Reportes** — Reporte diario automático con métricas por canal y retailer

## Arquitectura

```
Scrapers (Amazon, Walmart, ML, Liverpool)
    │
    ▼
Scoring Engine (0-100, 4 factores)
    │
    ▼
Copy Generation (Claude API)
    │
    ├──→ Telegram (100% automático)
    ├──→ WhatsApp (semi-auto / API)
    ├──→ Instagram (semi-auto / Meta API)
    └──→ TikTok (script → grabar manual)
    │
    ▼
Tracking (short links + UTMs + conversiones)
    │
    ▼
Reportes diarios (8am CDMX)
```

## Stack Tecnológico

| Tecnología | Uso |
|-----------|-----|
| TypeScript | Lenguaje principal |
| Express 5 | Servidor HTTP y API |
| Supabase | Base de datos PostgreSQL |
| Claude API | Generación de copies con IA |
| Telegram Bot API | Canal automatizado |
| Cheerio | Scraping HTML (Amazon, Walmart) |
| got-scraping | HTTP client anti-bot |
| Puppeteer | Scraping dinámico (Liverpool) |
| n8n | Orquestación de workflows |
| Vitest | Testing |
| Zod | Validación de env vars |
| Pino | Logging estructurado |
| nanoid | Short links |

## Inicio Rápido

```bash
# Clonar
git clone https://github.com/Arturo0214/OfertazosMX-v2.git
cd OfertazosMX

# Configurar
cp .env.example .env
# → Llenar: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY,
#   ANTHROPIC_API_KEY, TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_CHAT_ID

# Instalar y arrancar
npm install
npm run dev              # Express en :3000

# n8n (opcional, para workflows automatizados)
docker-compose up -d     # n8n en :5678
```

## Variables de Entorno

| Variable | Requerida | Descripción | Ejemplo |
|---------|-----------|------------|---------|
| `PORT` | No | Puerto del servidor | `3000` |
| `NODE_ENV` | No | Entorno | `development` |
| `SUPABASE_URL` | Sí | URL de Supabase | `https://xxx.supabase.co` |
| `SUPABASE_ANON_KEY` | Sí | Clave anónima | `eyJ...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Sí | Clave de servicio | `eyJ...` |
| `ANTHROPIC_API_KEY` | Sí | API key de Claude | `sk-ant-...` |
| `CLAUDE_MODEL` | No | Modelo de Claude | `claude-sonnet-4-20250514` |
| `TELEGRAM_BOT_TOKEN` | Sí | Token del bot | `123:ABC...` |
| `TELEGRAM_ADMIN_CHAT_ID` | Sí | Chat ID del admin | `-1001234` |
| `WHATSAPP_ACCESS_TOKEN` | No | Token de WhatsApp Business API | |
| `WHATSAPP_PHONE_NUMBER_ID` | No | Phone number ID | |
| `META_ACCESS_TOKEN` | No | Token de Meta/Instagram | |
| `INSTAGRAM_BUSINESS_ACCOUNT_ID` | No | ID de cuenta business | |
| `AMAZON_ASSOCIATE_TAG` | No | Tag de Amazon Associates | `ofertazosmx-20` |
| `MERCADOLIBRE_PARTNER_ID` | No | ID de partner ML | |
| `WALMART_AFFILIATE_ID` | No | ID de afiliado Walmart | |
| `SHORT_LINK_BASE_URL` | No | Base URL para short links | `http://localhost:3000` |
| `N8N_WEBHOOK_URL` | No | URL de n8n | `http://localhost:5678` |

## Estructura del Proyecto

```
src/
├── index.ts                    # Servidor Express + API endpoints
├── config/
│   ├── env.ts                  # Validación de env vars (Zod)
│   ├── constants.ts            # Constantes (scoring, canales, scraping)
│   └── retailers.ts            # Config por retailer
├── scrapers/
│   ├── index.ts                # Orquestador de scrapers
│   ├── base-scraper.ts         # Clase base con HTTP utilities
│   ├── amazon.ts               # Amazon MX (Cheerio)
│   ├── walmart.ts              # Walmart MX (Cheerio)
│   ├── mercadolibre.ts         # Mercado Libre (REST API)
│   └── liverpool.ts            # Liverpool (Puppeteer)
├── scoring/
│   ├── index.ts                # Orquestación de scoring
│   ├── engine.ts               # Lógica de cálculo
│   └── weights.ts              # Pesos y trust scores
├── copy-generation/
│   ├── index.ts                # Orquestación
│   ├── claude.ts               # Integración Claude API
│   └── prompts/                # Prompts por canal
│       ├── tiktok.ts
│       ├── whatsapp.ts
│       ├── telegram.ts
│       └── instagram.ts
├── channels/
│   ├── index.ts                # Publicación multicanal
│   ├── telegram.ts             # Telegram Bot API (auto)
│   ├── whatsapp.ts             # WhatsApp Business API (semi)
│   ├── instagram.ts            # Meta Graph API (semi)
│   └── tiktok.ts               # Script delivery (manual)
├── tracking/
│   ├── index.ts                # Conversion postback
│   ├── links.ts                # Short links (nanoid)
│   ├── clicks.ts               # Click redirect + logging
│   └── affiliates.ts           # Affiliate tag injection
├── reports/
│   ├── index.ts                # Orquestación
│   ├── generator.ts            # Agregación de métricas
│   └── formatter.ts            # Formato Telegram/WhatsApp
├── db/
│   ├── client.ts               # Supabase client singleton
│   └── queries/                # Query functions por tabla
└── shared/
    ├── logger.ts               # Pino logger
    ├── utils.ts                # Utilidades (formatPrice, slugify, etc)
    ├── errors.ts               # Custom error classes
    └── retry.ts                # Exponential backoff
```

## API Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/r/:shortCode` | Redirect de short link (tracking de clics) |
| `GET` | `/api/deals/:id/copy` | Obtener copies de un deal por canal |
| `POST` | `/api/scrape` | Ejecutar todos los scrapers |
| `POST` | `/api/score` | Calificar deals |
| `POST` | `/api/generate-copy` | Generar copies con Claude |
| `POST` | `/api/publish` | Publicar en todos los canales |
| `POST` | `/api/conversions/postback` | Webhook de conversiones |
| `POST` | `/api/reports/daily` | Generar reporte diario |

## Sistema de Scoring

Cada oferta se califica de 0 a 100 con 4 factores:

| Factor | Máximo | Descripción |
|--------|--------|-------------|
| Descuento | 40 pts | Min 10% para puntuar. Full a 70%. Fórmula: `(desc% / 70) × 40` |
| Categoría | 25 pts | Por popularidad: tech=95, hogar=80, moda=75... |
| Tienda | 20 pts | Liverpool=20, Amazon=18, ML=16, Walmart=15 |
| Historial | 15 pts | Promedio de clics últimos 30 días. Default: 8 |

**Umbrales:**
- **≥ 80** → `published` (se publica inmediatamente)
- **40-79** → `saved` (se guarda para después)
- **< 40** → `discarded`

## Canales de Distribución

| Canal | Automatización | Método |
|-------|---------------|--------|
| Telegram | 100% auto | Bot API → canales temáticos |
| WhatsApp | Semi-auto | Business API o fallback manual via Telegram |
| Instagram | Semi-auto | Meta Graph API o fallback manual |
| TikTok | Manual | Script generado por Claude → tú grabas el video |

## Workflows de n8n

4 workflows importables desde `workflows/`:

| Workflow | Frecuencia | Descripción |
|----------|-----------|-------------|
| `main-pipeline.json` | Cada 30 min | Scrape → Score → Copy → Publish |
| `daily-report.json` | 8:00 AM CDMX | Genera y envía reporte diario |
| `whatsapp-fallback.json` | Webhook | Relay manual para WhatsApp |
| `instagram-fallback.json` | Webhook | Relay manual para Instagram |

**Importar:** n8n → Settings → Import from File → seleccionar JSON

## Base de Datos

6 tablas en Supabase PostgreSQL:

| Tabla | Descripción |
|-------|-------------|
| `deals` | Ofertas con precios, scores, status |
| `publications` | Registro de publicaciones por canal |
| `click_events` | Clics en short links |
| `conversions` | Conversiones (compras) |
| `daily_reports` | Reportes diarios agregados |
| `category_config` | Categorías y mapeo a canales |

```bash
npm run db:migrate    # Aplicar migraciones
npm run db:seed       # Seed de categorías
```

## Tests

```bash
npm test                # Todos los tests (Vitest)
npm run test:scraper    # Solo scrapers
npm run test:scoring    # Solo scoring
npm run test:copy       # Solo copy generation
```

Tests unitarios en `tests/` cubren: scoring engine, short links, affiliate tags, utilidades, prompts y constantes.

## Deploy

Archivos de configuración incluidos:

| Archivo | Plataforma |
|---------|-----------|
| `Dockerfile` | Cualquiera (con Puppeteer/Chromium) |
| `railway.toml` | Railway |
| `fly.toml` | Fly.io |
| `docker-compose.yml` | Local / Self-hosted (incluye n8n) |

```bash
# Railway
railway up

# Fly.io
fly launch
fly deploy

# Docker local
docker build -t ofertazosmx .
docker run -p 3000:3000 --env-file .env ofertazosmx
```

## Presupuesto Mensual Estimado

| Concepto | Costo MXN/mes |
|----------|--------------|
| n8n (self-hosted) | $0 - $200 |
| Claude API | $200 - $500 |
| Supabase | $0 (tier gratuito) |
| WhatsApp Business API | $0 - $1,000 |
| Telegram Bot | $0 |
| TikTok Ads (opcional) | $500 - $2,000 |
| Hosting (Railway/Fly) | $100 - $300 |
| **Total** | **$800 - $4,000** |

## Roadmap

- [x] Servidor Express con 8 endpoints
- [x] Scrapers: Amazon MX, Walmart MX, Mercado Libre, Liverpool
- [x] Scoring engine (4 factores, 0-100)
- [x] Copy generation con Claude API
- [x] Canales: Telegram (auto), WhatsApp (semi), Instagram (semi), TikTok (manual)
- [x] Tracking: short links, clics, conversiones, UTMs
- [x] Reportes diarios automáticos
- [x] Workflows de n8n (4 workflows)
- [x] Landing page
- [x] Tests unitarios (Vitest)
- [x] Deploy config (Dockerfile, Railway, Fly.io)
- [ ] WhatsApp Business API producción
- [ ] Instagram Meta Graph API aprobación
- [ ] Dashboard web de métricas
- [ ] Canal premium (membresía)

## Licencia

MIT © 2026 Arturo Suárez

---

**Repo:** [github.com/Arturo0214/OfertazosMX-v2](https://github.com/Arturo0214/OfertazosMX-v2)
**Contacto:** @OfertazosMX en todas las plataformas
