#!/bin/bash
# ============================================
# OfertazosMX — Setup n8n + Import Workflows
# Corre este script UNA VEZ para configurar todo
# ============================================

set -e

echo ""
echo "🔥 OfertazosMX — Setup de n8n"
echo "=============================="
echo ""

# 1. Verificar Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker no está instalado."
    echo "   Descárgalo de: https://www.docker.com/products/docker-desktop/"
    echo "   Instálalo, ábrelo, y vuelve a correr este script."
    exit 1
fi

echo "✅ Docker encontrado"

# 2. Verificar que Docker esté corriendo
if ! docker info &> /dev/null 2>&1; then
    echo "❌ Docker no está corriendo. Abre Docker Desktop y espera a que inicie."
    exit 1
fi

echo "✅ Docker está corriendo"

# 3. Ir al directorio del proyecto
SCRIPT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$SCRIPT_DIR"
echo "📁 Directorio: $SCRIPT_DIR"

# 4. Arrancar n8n con docker-compose
echo ""
echo "🚀 Arrancando n8n..."
docker-compose up -d

echo ""
echo "⏳ Esperando a que n8n inicie (30 segundos)..."
sleep 10

# Esperar a que n8n responda
for i in {1..20}; do
    if curl -s --max-time 2 http://localhost:5678/healthz > /dev/null 2>&1; then
        echo "✅ n8n está listo en http://localhost:5678"
        break
    fi
    if [ $i -eq 20 ]; then
        echo "⚠️  n8n está tardando en iniciar. Abre http://localhost:5678 en unos minutos."
    fi
    sleep 2
done

# 5. Importar workflows via n8n API
echo ""
echo "📦 Importando workflows..."

N8N_URL="http://localhost:5678"
WORKFLOWS_DIR="$SCRIPT_DIR/workflows"

# n8n necesita estar configurado primero (owner setup)
# Los workflows se importan via la API REST
# Si n8n no tiene API key configurada, el usuario debe importar manualmente

# Verificar si n8n tiene la API habilitada
API_RESPONSE=$(curl -s --max-time 5 "$N8N_URL/api/v1/workflows" -H "Accept: application/json" 2>&1)

if echo "$API_RESPONSE" | grep -q "credentials"; then
    echo ""
    echo "⚠️  n8n requiere autenticación API."
    echo ""
    echo "📋 IMPORTA LOS WORKFLOWS MANUALMENTE (es fácil, 1 minuto):"
    echo ""
    echo "   1. Abre http://localhost:5678 en tu navegador"
    echo "   2. Si es la primera vez, crea tu cuenta de admin"
    echo "   3. Para CADA workflow:"
    echo "      a. Click en '+ Add Workflow' (botón naranja arriba a la derecha)"
    echo "      b. Click en los '...' (tres puntos) → 'Import from File'"
    echo "      c. Selecciona el archivo JSON de: $WORKFLOWS_DIR/"
    echo "      d. Click 'Save' (Ctrl+S o Cmd+S)"
    echo ""
    echo "   Archivos a importar:"
    echo "      📄 main-pipeline.json      → Corre cada 30 min (scraping + publicación)"
    echo "      📄 daily-report.json        → Reporte diario a las 8am"
    echo "      📄 whatsapp-fallback.json   → Relay manual para WhatsApp"
    echo "      📄 instagram-fallback.json  → Relay manual para Instagram"
    echo ""
    echo "   4. En cada workflow, configura las credenciales de Telegram:"
    echo "      - Click en cualquier nodo de Telegram (el azul)"
    echo "      - Click 'Create New Credential'"
    echo "      - Pega tu TELEGRAM_BOT_TOKEN"
    echo "      - Pon tu TELEGRAM_ADMIN_CHAT_ID donde diga 'Chat ID'"
    echo ""
else
    # Intentar importar automáticamente
    IMPORTED=0
    for FILE in "$WORKFLOWS_DIR"/*.json; do
        if [ -f "$FILE" ]; then
            BASENAME=$(basename "$FILE")
            RESULT=$(curl -s -X POST "$N8N_URL/api/v1/workflows" \
                -H "Content-Type: application/json" \
                -d @"$FILE" 2>&1)

            if echo "$RESULT" | grep -q '"id"'; then
                echo "   ✅ Importado: $BASENAME"
                IMPORTED=$((IMPORTED + 1))
            else
                echo "   ⚠️  No se pudo importar $BASENAME — hazlo manual"
            fi
        fi
    done

    if [ $IMPORTED -gt 0 ]; then
        echo ""
        echo "✅ $IMPORTED workflows importados"
    fi
fi

echo ""
echo "=============================="
echo "🎉 Setup de n8n completado!"
echo ""
echo "📌 n8n:     http://localhost:5678"
echo "📌 API:     http://localhost:3000 (corre 'npm run dev' en otra terminal)"
echo ""
echo "⚡ IMPORTANTE: Configura las credenciales de Telegram en cada workflow"
echo "   antes de activarlos."
echo "=============================="
