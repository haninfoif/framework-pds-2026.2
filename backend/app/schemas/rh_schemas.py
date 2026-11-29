# Contratos públicos do RH.
#
# Dois schemas de auditoria, um por audiência. A diferença é proposital: o schema
# do candidato NÃO TEM campo de score, severidade eliminatória, sinal de risco ou
# roteiro de entrevista. O que ele não pode ver não existe na resposta — não é
# escondido na tela.

from typing import List

from pydantic import BaseModel, Field

from app.rh.papeis import PapelRH


# --- entrada -----------------------------------------------------------------


class AnaliseRhRequest(BaseModel):
    """Pedido com texto colado (JSON). Para PDF, use os endpoints /upload."""

    papel: PapelRH
    curriculo_texto: str = Field(min_length=1, description="Currículo colado na tela")

    # Vaga cadastrada/selecionada: quando informada, os campos abaixo são ignorados.
    vaga_id: str | None = None
    identificador_solicitante: str | None = None

    # Vaga digitada na tela.
    vaga_titulo: str = ""
    senioridade: str = ""
    requisitos_obrigatorios: str = ""
    diferenciais: str = ""
    valores_culturais: str = ""
    descricao_vaga: str = ""


# --- saída: auditoria de fit -------------------------------------------------


class LinkValidacao(BaseModel):
    titulo: str
    url: str


class GapRecrutador(BaseModel):
    descricao: str
    severidade: str
    eliminatorio: bool
    recomendacao: str


class AuditoriaFitRecrutador(BaseModel):
    papel: str = PapelRH.RECRUTADOR.value
    score_tecnico: int
    score_cultural: int
    pontos_fortes: List[str]
    gaps_identificados: List[GapRecrutador]
    sinais_de_risco: List[str]
    resumo_executivo: str
    links_validacao: List[LinkValidacao] = []
    aviso_ia: str


class OportunidadeDesenvolvimento(BaseModel):
    descricao: str
    sugestao: str


class AuditoriaFitCandidato(BaseModel):
    papel: str = PapelRH.CANDIDATO.value
    resumo_executivo: str
    pontos_fortes: List[str]
    oportunidades_de_desenvolvimento: List[OportunidadeDesenvolvimento]
    links_publicos: List[LinkValidacao] = []
    aviso_ia: str


# --- saída: roteiro de entrevista -------------------------------------------


class PerguntaEntrevista(BaseModel):
    pergunta: str
    tipo: str
    objetivo: str
    o_que_observar: str


class RoteiroEntrevistaRecrutador(BaseModel):
    papel: str = PapelRH.RECRUTADOR.value
    foco_do_roteiro: str
    perguntas: List[PerguntaEntrevista]
    aviso_ia: str


# --- saída auxiliar ----------------------------------------------------------


class VagaResumo(BaseModel):
    id: str
    titulo: str
    senioridade: str = ""
