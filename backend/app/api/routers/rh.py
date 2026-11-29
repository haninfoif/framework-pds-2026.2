# Rotas de auditoria de currículos (RH).
#
# A rota só traduz HTTP em contrato: contexto (vaga), documento (currículo em PDF
# ou texto colado), análise e destinatário. Permissão, prompt, IA, âncora,
# evidência e projeção são do núcleo — os erros sobem para os handlers globais já
# registrados em `api/exception_handlers.py`.

from __future__ import annotations

import shutil
import tempfile
import uuid
from contextlib import contextmanager
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, UploadFile, status
from pydantic import BaseModel

from app.framework import (
    ContextoRef,
    DocumentoRef,
    EntradaInvalidaError,
    NucleoAnalise,
    PapelAcesso,
    TipoAnalise,
)
from app.rh.analises import (
    ANALISE_AUDITORIA_FIT,
    ANALISE_ROTEIRO_ENTREVISTA,
    TIPO_DOCUMENTO_CURRICULO,
)
from app.rh.composicao import montar_nucleo_rh
from app.rh.contexto import TIPO_CONTEXTO_LIVRE, TIPO_CONTEXTO_VAGA
from app.rh.papeis import PapelRH, papel_do_solicitante, solicitante_rh
from app.rh.vagas import listar_vagas
from app.schemas.rh_schemas import AnaliseRhRequest, VagaResumo

router = APIRouter(prefix="/rh", tags=["Auditoria de Currículos"])


def get_nucleo_rh() -> NucleoAnalise:
    """Uma instância por requisição, com a verificação de boot do núcleo."""
    return montar_nucleo_rh()


# --- apoio -------------------------------------------------------------------


def _contexto_e_destinatario(
    *,
    papel: PapelRH,
    vaga_id: str | None,
    vaga_titulo: str,
    senioridade: str,
    requisitos: str,
    diferenciais: str,
    cultura: str,
    descricao: str,
    identificador_solicitante: str | None,
) -> tuple[ContextoRef, PapelAcesso]:
    solicitante = solicitante_rh(papel, identificador_solicitante)

    if vaga_id and vaga_id.strip():
        return (
            ContextoRef(
                tipo=TIPO_CONTEXTO_VAGA,
                identificador=vaga_id.strip(),
                solicitante=solicitante,
            ),
            solicitante.papel,
        )

    if not (vaga_titulo.strip() or requisitos.strip() or descricao.strip()):
        raise EntradaInvalidaError(
            "Selecione uma vaga cadastrada ou informe o título, os requisitos ou a "
            "descrição da vaga."
        )

    return (
        ContextoRef(
            tipo=TIPO_CONTEXTO_LIVRE,
            identificador=f"rh:{solicitante.identificador}",
            solicitante=solicitante,
            metadados={
                "vaga_titulo": vaga_titulo,
                "senioridade": senioridade,
                "requisitos_obrigatorios": requisitos,
                "diferenciais": diferenciais,
                "valores_culturais": cultura,
                "descricao_vaga": descricao,
            },
        ),
        solicitante.papel,
    )


def _documento_texto(texto: str) -> DocumentoRef:
    limpo = (texto or "").strip()
    if not limpo:
        raise EntradaInvalidaError(
            "Envie o currículo em PDF ou cole o texto do currículo para analisar."
        )
    return DocumentoRef(
        identificador=f"curriculo:{uuid.uuid4().hex[:12]}",
        tipo_documento=TIPO_DOCUMENTO_CURRICULO,
        rotulo="Currículo do candidato",
        conteudo=limpo,
    )


@contextmanager
def _documento_pdf(arquivo: UploadFile):
    """
    Grava o PDF em arquivo temporário e o remove ao fim da análise.

    Currículo é dado pessoal: nada é persistido no projeto. O extrator F1 lê o
    caminho e devolve texto por página para a ancoragem (PF3).
    """
    sufixo = Path(arquivo.filename or "").suffix.lower()
    if sufixo != ".pdf":
        raise EntradaInvalidaError(
            "O upload do currículo deve ser um arquivo PDF (.pdf). "
            "Para outros formatos, cole o texto no campo correspondente."
        )

    destino = Path(tempfile.gettempdir()) / f"curriculo-rh-{uuid.uuid4().hex}.pdf"
    try:
        with open(destino, "wb") as buffer:
            shutil.copyfileobj(arquivo.file, buffer)
    finally:
        arquivo.file.close()

    try:
        yield DocumentoRef(
            identificador=f"curriculo:{destino.stem}",
            tipo_documento=TIPO_DOCUMENTO_CURRICULO,
            rotulo="Currículo do candidato",
            origem=str(destino),
        )
    finally:
        destino.unlink(missing_ok=True)


def _executar(
    nucleo: NucleoAnalise,
    contexto: ContextoRef,
    documento: DocumentoRef,
    analise: TipoAnalise,
) -> BaseModel:
    resultado = nucleo.executar(
        contexto=contexto,
        documentos=[documento],
        analise=analise,
        destinatario=papel_do_solicitante(contexto.solicitante),
    )
    return resultado.dados


# --- catálogo de vagas --------------------------------------------------------


@router.get(
    "/vagas",
    response_model=list[VagaResumo],
    status_code=status.HTTP_200_OK,
    summary="Lista as vagas cadastradas para seleção",
)
def listar_vagas_cadastradas():
    return [VagaResumo(**vaga.para_resumo()) for vaga in listar_vagas()]


# --- AUDITORIA_FIT: texto colado ---------------------------------------------


@router.post(
    "/auditoria-fit",
    status_code=status.HTTP_200_OK,
    summary="Auditoria de fit técnico e cultural (currículo em texto)",
)
def auditoria_fit_texto(
    dados: AnaliseRhRequest,
    nucleo: NucleoAnalise = Depends(get_nucleo_rh),
):
    contexto, _ = _contexto_e_destinatario(
        papel=dados.papel,
        vaga_id=dados.vaga_id,
        vaga_titulo=dados.vaga_titulo,
        senioridade=dados.senioridade,
        requisitos=dados.requisitos_obrigatorios,
        diferenciais=dados.diferenciais,
        cultura=dados.valores_culturais,
        descricao=dados.descricao_vaga,
        identificador_solicitante=dados.identificador_solicitante,
    )
    return _executar(nucleo, contexto, _documento_texto(dados.curriculo_texto), ANALISE_AUDITORIA_FIT)


# --- AUDITORIA_FIT: PDF -------------------------------------------------------


@router.post(
    "/auditoria-fit/upload",
    status_code=status.HTTP_200_OK,
    summary="Auditoria de fit técnico e cultural (currículo em PDF)",
)
def auditoria_fit_pdf(
    arquivo: UploadFile = File(..., description="Currículo em PDF"),
    papel: PapelRH = Form(..., description="RECRUTADOR ou CANDIDATO"),
    vaga_id: str = Form(""),
    vaga_titulo: str = Form(""),
    senioridade: str = Form(""),
    requisitos_obrigatorios: str = Form(""),
    diferenciais: str = Form(""),
    valores_culturais: str = Form(""),
    descricao_vaga: str = Form(""),
    identificador_solicitante: str = Form(""),
    nucleo: NucleoAnalise = Depends(get_nucleo_rh),
):
    contexto, _ = _contexto_e_destinatario(
        papel=papel,
        vaga_id=vaga_id,
        vaga_titulo=vaga_titulo,
        senioridade=senioridade,
        requisitos=requisitos_obrigatorios,
        diferenciais=diferenciais,
        cultura=valores_culturais,
        descricao=descricao_vaga,
        identificador_solicitante=identificador_solicitante or None,
    )
    with _documento_pdf(arquivo) as documento:
        return _executar(nucleo, contexto, documento, ANALISE_AUDITORIA_FIT)


# --- ROTEIRO_ENTREVISTA: texto colado ----------------------------------------


@router.post(
    "/roteiro-entrevista",
    status_code=status.HTTP_200_OK,
    summary="Roteiro de entrevista focado nos gaps (currículo em texto)",
)
def roteiro_entrevista_texto(
    dados: AnaliseRhRequest,
    nucleo: NucleoAnalise = Depends(get_nucleo_rh),
):
    contexto, _ = _contexto_e_destinatario(
        papel=dados.papel,
        vaga_id=dados.vaga_id,
        vaga_titulo=dados.vaga_titulo,
        senioridade=dados.senioridade,
        requisitos=dados.requisitos_obrigatorios,
        diferenciais=dados.diferenciais,
        cultura=dados.valores_culturais,
        descricao=dados.descricao_vaga,
        identificador_solicitante=dados.identificador_solicitante,
    )
    return _executar(
        nucleo, contexto, _documento_texto(dados.curriculo_texto), ANALISE_ROTEIRO_ENTREVISTA
    )


# --- ROTEIRO_ENTREVISTA: PDF --------------------------------------------------


@router.post(
    "/roteiro-entrevista/upload",
    status_code=status.HTTP_200_OK,
    summary="Roteiro de entrevista focado nos gaps (currículo em PDF)",
)
def roteiro_entrevista_pdf(
    arquivo: UploadFile = File(..., description="Currículo em PDF"),
    papel: PapelRH = Form(..., description="RECRUTADOR ou CANDIDATO"),
    vaga_id: str = Form(""),
    vaga_titulo: str = Form(""),
    senioridade: str = Form(""),
    requisitos_obrigatorios: str = Form(""),
    diferenciais: str = Form(""),
    valores_culturais: str = Form(""),
    descricao_vaga: str = Form(""),
    identificador_solicitante: str = Form(""),
    nucleo: NucleoAnalise = Depends(get_nucleo_rh),
):
    contexto, _ = _contexto_e_destinatario(
        papel=papel,
        vaga_id=vaga_id,
        vaga_titulo=vaga_titulo,
        senioridade=senioridade,
        requisitos=requisitos_obrigatorios,
        diferenciais=diferenciais,
        cultura=valores_culturais,
        descricao=descricao_vaga,
        identificador_solicitante=identificador_solicitante or None,
    )
    with _documento_pdf(arquivo) as documento:
        return _executar(nucleo, contexto, documento, ANALISE_ROTEIRO_ENTREVISTA)
