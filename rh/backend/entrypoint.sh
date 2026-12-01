#!/bin/bash

# Interrompe o script imediatamente se qualquer comando falhar
set -e

# O RH não tem banco nem migrações: sobe direto o servidor.
echo "🔥 [RH Backend] Iniciando o servidor FastAPI com Hot-Reload..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
