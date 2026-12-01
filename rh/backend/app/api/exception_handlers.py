# Tradutor de erros da API de RH.
#
# Diferente do SAEI, esta aplicação não tem usuário, matrícula nem banco: o que
# pode falhar é o pedido (400), o portão de papéis (403), a vaga inexistente no
# catálogo (404) e a fronteira de IA (502 — o núcleo rodou, a resposta não é
# entregável). Erro de instanciação continua sendo 500 (configuração do servidor).

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse

from app.core.exceptions import RecursoNaoEncontradoError
from framework import (
    AcessoNegadoError,
    AncoragemInvalidaError,
    DocumentoIlegivelError,
    EntradaInvalidaError,
    FalhaProvedorError,
    GuardrailVioladoError,
    InstanciacaoIncompletaError,
    SaidaForaDeContratoError,
)


def registrar_handlers_de_excecao(app: FastAPI) -> None:
    # Entrada inválida do núcleo: documento sem texto, texto vazio, referência
    # de contexto inválida. É erro do pedido, não do servidor.
    @app.exception_handler(EntradaInvalidaError)
    @app.exception_handler(DocumentoIlegivelError)
    async def entrada_invalida_handler(request: Request, exc: Exception):
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": str(exc)},
        )

    # Vaga pedida por identificador que não existe no catálogo.
    @app.exception_handler(RecursoNaoEncontradoError)
    async def nao_encontrado_handler(request: Request, exc: Exception):
        return JSONResponse(
            status_code=status.HTTP_404_NOT_FOUND,
            content={"detail": str(exc)},
        )

    # O portão do PF2 recusou: o papel do solicitante não alcança a análise.
    @app.exception_handler(AcessoNegadoError)
    async def acesso_negado_handler(request: Request, exc: Exception):
        return JSONResponse(
            status_code=status.HTTP_403_FORBIDDEN,
            content={"detail": str(exc)},
            headers={"WWW-Authenticate": "Bearer"},
        )

    # O núcleo executou, mas o modelo devolveu saída fora do contrato, âncora
    # inexistente, guardrail violado ou o provedor falhou: 502.
    @app.exception_handler(AncoragemInvalidaError)
    @app.exception_handler(SaidaForaDeContratoError)
    @app.exception_handler(GuardrailVioladoError)
    @app.exception_handler(FalhaProvedorError)
    async def resposta_ia_invalida_handler(request: Request, exc: Exception):
        return JSONResponse(
            status_code=status.HTTP_502_BAD_GATEWAY,
            content={"detail": str(exc)},
        )

    # Instanciação incompleta é erro de configuração do servidor, não do usuário.
    @app.exception_handler(InstanciacaoIncompletaError)
    async def instanciacao_handler(request: Request, exc: Exception):
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": str(exc)},
        )
