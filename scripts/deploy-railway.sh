#!/bin/bash
# ============================================
# OfertazosMX — Deploy a Railway
# Corre este script para subir tu app a la nube
# ============================================

set -e

echo ""
echo "🚀 OfertazosMX — Deploy a Railway"
echo "=================================="
echo ""

SCRIPT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$SCRIPT_DIR"

# 1. Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado."
    echo "   Descárgalo de: https://nodejs.org/"
    exit 1
fi
echo "✅ Node.js $(node --version)"

# 2. Verificar/Instalar Railway CLI
if ! command -v railway &> /dev/null; then
    echo ""
    echo "📦 Instalando Railway CLI..."

    # Detectar OS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS - intentar con brew primero
        if command -v brew &> /dev/null; then
            brew install railway
        else
            npm install -g @railway/cli
        fi
    else
        npm install -g @railway/cli
    fi

    if ! command -v railway &> /dev/null; then
        echo "❌ No se pudo instalar Railway CLI"
        echo "   Instálalo manualmente: npm install -g @railway/cli"
        echo "   O visita: https://docs.railway.app/guides/cli"
        exit 1
    fi
fi
echo "✅ Railway CLI instalado"

# 3. Login a Railway
echo ""
echo "🔐 Iniciando sesión en Railway..."
echo "   (Se abrirá tu navegador para autenticarte)"
echo ""
railway login

# 4. Verificar login
if ! railway whoami &> /dev/null 2>&1; then
    echo "❌ No se pudo autenticar. Intenta de nuevo."
    exit 1
fi
echo "✅ Autenticado como: $(railway whoami)"

# 5. Verificar que exista .env
if [ ! -f "$SCRIPT_DIR/.env" ]; then
    echo ""
    echo "⚠️  No existe archivo .env"
    echo "   Copia .env.example y llénalo:"
    echo "   cp .env.example .env"
    echo "   nano .env"
    echo ""
    echo "   Variables OBLIGATORIAS:"
    echo "   - SUPABASE_URL"
    echo "   - SUPABASE_ANON_KEY"
    echo "   - SUPABASE_SERVICE_ROLE_KEY"
    echo "   - ANTHROPIC_API_KEY"
    echo "   - TELEGRAM_BOT_TOKEN"
    echo "   - TELEGRAM_ADMIN_CHAT_ID"
    echo ""
    read -p "¿Ya llenaste el .env? (s/n): " CONFIRM
    if [ "$CONFIRM" != "s" ]; then
        echo "Llena el .env y vuelve a correr este script."
        exit 1
    fi
fi

# 6. Crear proyecto en Railway
echo ""
echo "📁 Creando proyecto en Railway..."
railway init

# 7. Configurar variables de entorno desde .env
echo ""
echo "🔧 Subiendo variables de entorno..."
if [ -f "$SCRIPT_DIR/.env" ]; then
    while IFS='=' read -r key value; do
        # Ignorar comentarios y líneas vacías
        [[ "$key" =~ ^#.*$ ]] && continue
        [[ -z "$key" ]] && continue
        # Ignorar si el valor está vacío o es placeholder
        [[ -z "$value" ]] && continue
        [[ "$value" == "..." ]] && continue
        [[ "$value" == "sk-ant-..." ]] && continue
        [[ "$value" =~ ^https://xxxxx ]] && continue

        # Limpiar comillas
        value=$(echo "$value" | sed 's/^"//;s/"$//')

        echo "   📌 $key"
        railway variables set "$key=$value" 2>/dev/null || true
    done < "$SCRIPT_DIR/.env"
    echo "✅ Variables configuradas"
else
    echo "⚠️  Sin .env — configura las variables manualmente en railway.app"
fi

# 8. Deploy
echo ""
echo "🚀 Desplegando..."
echo "   (Esto toma 2-5 minutos)"
echo ""
railway up --detach

echo ""
echo "=================================="
echo "🎉 Deploy iniciado!"
echo ""
echo "📌 Ve el progreso en: https://railway.app"
echo "   O corre: railway logs"
echo ""
echo "📌 Tu URL pública:"
railway domain 2>/dev/null || echo "   Genera una en railway.app → Settings → Domains → Generate"
echo ""
echo "⚡ SIGUIENTE PASO:"
echo "   1. Ve a railway.app y verifica que el deploy fue exitoso"
echo "   2. Genera un dominio público (Settings → Domains)"
echo "   3. Actualiza SHORT_LINK_BASE_URL con tu nuevo dominio"
echo "=================================="
