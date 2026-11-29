# V4 no RH: uma projeção por audiência.
#
# As projeções recortam o schema interno já validado e ancorado. O candidato
# recebe `AuditoriaFitCandidato`, que não possui score, severidade, sinal de risco
# nem perguntas de entrevista; o recrutador recebe a leitura completa.

from __future__ import annotations

from pydantic import BaseModel

from app.framework import (
    BaseProjecao,
    PapelAcesso,
    RegistroProjecoes,
    ResultadoNucleo,
    SaidaForaDeContratoError,
)
from app.rh.analises import ANALISE_AUDITORIA_FIT, ANALISE_ROTEIRO_ENTREVISTA
from app.rh.esquemas import AuditoriaFitInterna, RoteiroEntrevistaInterna, Severidade
from app.rh.papeis import PAPEL_CANDIDATO, PAPEL_RECRUTADOR
from app.schemas.rh_schemas import (
    AuditoriaFitCandidato,
    AuditoriaFitRecrutador,
    GapRecrutador,
    LinkValidacao,
    OportunidadeDesenvolvimento,
    PerguntaEntrevista,
    RoteiroEntrevistaRecrutador,
)


def _exigir(dados: BaseModel, tipo: type, projecao: BaseProjecao):
    if not isinstance(dados, tipo):
        raise SaidaForaDeContratoError(
            f"A projeção '{type(projecao).__name__}' recebeu um resultado que não é "
            f"'{tipo.__name__}'."
        )
    return dados


def _links(entrada: ResultadoNucleo) -> list[LinkValidacao]:
    return [
        LinkValidacao(titulo=evidencia.titulo, url=evidencia.url)
        for evidencia in entrada.evidencias
    ]


class ProjecaoAuditoriaFitRecrutador(BaseProjecao):
    papel: PapelAcesso = PAPEL_RECRUTADOR
    analises = (ANALISE_AUDITORIA_FIT.chave,)

    def projetar(self, entrada: ResultadoNucleo) -> AuditoriaFitRecrutador:
        dados = _exigir(entrada.dados, AuditoriaFitInterna, self)
        return AuditoriaFitRecrutador(
            score_tecnico=dados.score_tecnico,
            score_cultural=dados.score_cultural,
            pontos_fortes=[item.texto for item in dados.pontos_fortes],
            gaps_identificados=[
                GapRecrutador(
                    descricao=gap.descricao,
                    severidade=gap.severidade.value,
                    eliminatorio=gap.severidade is Severidade.ELIMINATORIO,
                    recomendacao=gap.recomendacao,
                )
                for gap in dados.gaps_identificados
            ],
            sinais_de_risco=[item.texto for item in dados.sinais_de_risco],
            resumo_executivo=dados.resumo_executivo.texto,
            links_validacao=_links(entrada),
            aviso_ia=entrada.limite_uso,
        )


class ProjecaoAuditoriaFitCandidato(BaseProjecao):
    """Visão formativa: sem score, sem risco confidencial, sem roteiro."""

    papel: PapelAcesso = PAPEL_CANDIDATO
    analises = (ANALISE_AUDITORIA_FIT.chave,)

    def projetar(self, entrada: ResultadoNucleo) -> AuditoriaFitCandidato:
        dados = _exigir(entrada.dados, AuditoriaFitInterna, self)
        return AuditoriaFitCandidato(
            resumo_executivo=dados.resumo_executivo.texto,
            pontos_fortes=[item.texto for item in dados.pontos_fortes],
            oportunidades_de_desenvolvimento=[
                OportunidadeDesenvolvimento(
                    descricao=gap.descricao, sugestao=gap.recomendacao
                )
                for gap in dados.gaps_identificados
            ],
            links_publicos=_links(entrada),
            aviso_ia=entrada.limite_uso,
        )


class ProjecaoRoteiroRecrutador(BaseProjecao):
    papel: PapelAcesso = PAPEL_RECRUTADOR
    analises = (ANALISE_ROTEIRO_ENTREVISTA.chave,)

    def projetar(self, entrada: ResultadoNucleo) -> RoteiroEntrevistaRecrutador:
        dados = _exigir(entrada.dados, RoteiroEntrevistaInterna, self)
        return RoteiroEntrevistaRecrutador(
            foco_do_roteiro=dados.foco_do_roteiro.texto,
            perguntas=[
                PerguntaEntrevista(
                    pergunta=pergunta.pergunta,
                    tipo=pergunta.tipo.value,
                    objetivo=pergunta.objetivo,
                    o_que_observar=pergunta.o_que_observar,
                )
                for pergunta in dados.perguntas
            ],
            aviso_ia=entrada.limite_uso,
        )


def registro_de_projecoes() -> RegistroProjecoes:
    registro = RegistroProjecoes()
    registro.registrar(ProjecaoAuditoriaFitRecrutador())
    registro.registrar(ProjecaoAuditoriaFitCandidato())
    registro.registrar(ProjecaoRoteiroRecrutador())
    return registro
