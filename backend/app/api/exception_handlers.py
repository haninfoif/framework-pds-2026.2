# Escudo e tradutor de erros da API. Sem ele, qualquer erro lançado em um service viraria uma falha genérica interna 500 (Internal Server Error). Ele escuta cada exceção e a converte no código HTTP semântico correspondente.

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse

from app.core.exceptions import (
    MatriculaObrigatoriaError, MatriculaJaCadastradaError, 
    EmailJaEmUsoError, MultiplasContasError, 
    CredenciaisInvalidasError, UsuarioNaoEncontradoError,
    PermissaoNegadaError, VinculoJaExistenteError,
    RecursoNaoEncontradoError, CodigoDisciplinaJaExisteError,
    TurmaNaoEncontradaError, DisciplinaNaoEncontradaError,
    ConteudoInvalidoError, ServicoIAIndisponivelError
)

# Função que acopla todos os interceptadores de erro dentro da aplicação FastAPI.
def registrar_handlers_de_excecao(app: FastAPI):
    
    # Agrupa exceções que resultam em erro 400 (Bad Request)
    @app.exception_handler(MatriculaObrigatoriaError)
    @app.exception_handler(MatriculaJaCadastradaError)
    @app.exception_handler(EmailJaEmUsoError)
    @app.exception_handler(MultiplasContasError)
    @app.exception_handler(VinculoJaExistenteError)
    @app.exception_handler(CodigoDisciplinaJaExisteError)
    @app.exception_handler(ConteudoInvalidoError)
    async def bad_request_handler(request: Request, exc: Exception):
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": str(exc)},
        )

    # Agrupa exceções que resultam em erro 401 (Unauthorized)
    # Obs: PermissaoNegadaError é registrada apenas no grupo 403 abaixo — antes ela estava
    # declarada nos dois grupos e o registro posterior silenciosamente sobrescrevia o primeiro.
    @app.exception_handler(CredenciaisInvalidasError)
    async def unauthorized_handler(request: Request, exc: CredenciaisInvalidasError):
        return JSONResponse(
            status_code=status.HTTP_401_UNAUTHORIZED,
            content={"detail": str(exc)},
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Erro 404 (Not Found)
    @app.exception_handler(UsuarioNaoEncontradoError)
    @app.exception_handler(RecursoNaoEncontradoError)
    @app.exception_handler(TurmaNaoEncontradaError)
    @app.exception_handler(DisciplinaNaoEncontradaError)
    async def not_found_handler(request: Request, exc: UsuarioNaoEncontradoError):
        return JSONResponse(
            status_code=status.HTTP_404_NOT_FOUND,
            content={"detail": str(exc)},
        )

    # Erro 403 (Forbidden)
    @app.exception_handler(PermissaoNegadaError)
    async def forbidden_handler(request: Request, exc: Exception):
            return JSONResponse(
                status_code=status.HTTP_403_FORBIDDEN,
                content={"detail": str(exc)},
                headers={"WWW-Authenticate": "Bearer"},
            )

    # Erro 502 (Bad Gateway): serviço externo de IA indisponível
    @app.exception_handler(ServicoIAIndisponivelError)
    async def bad_gateway_handler(request: Request, exc: ServicoIAIndisponivelError):
        return JSONResponse(
            status_code=status.HTTP_502_BAD_GATEWAY,
            content={"detail": str(exc)},
        )

    # Redes de segurança: erros genéricos de conteúdo (400) e de infraestrutura
    # externa (502) que ainda não têm exceção de domínio própria — ex.: o
    # PDFExtractor lança ValueError quando o arquivo está corrompido. Assim os
    # routers ficam declarativos, sem try/except repetido em cada endpoint.
    @app.exception_handler(ValueError)
    async def value_error_handler(request: Request, exc: ValueError):
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": str(exc)},
        )

    @app.exception_handler(RuntimeError)
    async def runtime_error_handler(request: Request, exc: RuntimeError):
        return JSONResponse(
            status_code=status.HTTP_502_BAD_GATEWAY,
            content={"detail": str(exc)},
        )