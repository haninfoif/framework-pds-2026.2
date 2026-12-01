# Contexto de build: a raiz do repositório, porque o núcleo vive em `framework/`,
# fora desta pasta. Veja o serviço saei_backend em docker-compose.yml.
FROM python:3.11-slim

# Define o diretório de trabalho dentro do container
WORKDIR /app

# Copia apenas o requirements.txt primeiro (otimização de cache do Docker)
COPY saei/backend/requirements.txt ./requirements.txt

# Instala as dependências
RUN pip install --no-cache-dir -r requirements.txt

# Copia o núcleo genérico para fora da aplicação: /framework é irmão de /app
COPY framework /framework

# Copia o resto do código do SAEI
COPY saei/backend /app

# O comando padrão será executado pelo entrypoint.sh
CMD ["bash", "entrypoint.sh"]
