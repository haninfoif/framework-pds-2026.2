# Ponto de entrada da instância de RH (Auditoria de Currículos).
#
# Aplicação independente: o núcleo vem de `framework/` (raiz do repositório) e o
# domínio de `app/rh/`. Nada do SAEI entra aqui — não há banco, usuários, JWT nem
# matrícula para auditar um currículo.

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.exception_handlers import registrar_handlers_de_excecao
from app.api.routers import rh

app = FastAPI(
    title="RH - Auditoria de Currículos",
    description="Auditoria de aderência de currículos a vagas, com âncoras verificáveis",
    version="1.0.0",
)

# O front do RH roda em outra porta (5174 em desenvolvimento). Como no SAEI,
# aceitamos qualquer porta em hosts locais e IPs privados via regex, mantendo o
# bloqueio de domínios externos.
DEV_ORIGIN_REGEX = (
    r"https?://(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0"
    r"|10\.\d{1,3}\.\d{1,3}\.\d{1,3}"
    r"|192\.168\.\d{1,3}\.\d{1,3}"
    r"|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})"
    r"(?::\d+)?"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_origin_regex=DEV_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

registrar_handlers_de_excecao(app)
app.include_router(rh.router)


# Health check para provar que o servidor está vivo.
@app.get("/")
def read_root():
    return {"message": "RH Backend está rodando com sucesso."}
