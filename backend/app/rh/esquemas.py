# Schemas internos do RH (V4/PF3).
#
# A âncora deixa de ser texto solto e vira campo estruturado: cada afirmação
# carrega documento, página e trecho literal do currículo. O núcleo percorre
# `ancoras()` sem conhecer recrutamento; a projeção recorta por audiência depois
# que o verificador conferiu cada trecho contra o original.

from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, Field, field_validator

from app.framework import Ancora, SchemaInterno


class TrechoCitado(BaseModel):
    """Âncora como o modelo a devolve: título (opcional), página e trecho."""

    documento: str | None = None
    pagina: int = Field(ge=1, description="Número do marcador [p. N] do original")
    trecho: str = Field(
        min_length=3, description="Cópia literal de um trecho da página do currículo"
    )

    def para_ancora(self, documento_padrao: str = "") -> Ancora:
        return Ancora(
            documento=(self.documento or documento_padrao or "documento"),
            pagina=int(self.pagina),
            trecho=self.trecho,
        )


class ItemAncorado(BaseModel):
    """Afirmação + prova de origem. Item sem âncora não passa na validação."""

    texto: str = Field(min_length=1)
    ancora: TrechoCitado


class Severidade(str, Enum):
    """Peso do gap: só o obrigatório ausente é eliminatório."""

    ELIMINATORIO = "ELIMINATORIO"
    RELEVANTE = "RELEVANTE"
    DESEJAVEL = "DESEJAVEL"


RECOMENDACAO_PADRAO = "Verificar este ponto durante a entrevista técnica."


class GapAncorado(BaseModel):
    """Gap com os quatro campos exigidos pelo contrato.

    `recomendacao` é opcional na prática: quando o modelo omite o campo, manda
    null ou manda só espaços, preenchemos o texto padrão para que a lacuna não
    derrube a resposta inteira na validação do schema interno.
    """

    descricao: str = Field(min_length=1)
    recomendacao: str = Field(
        default=RECOMENDACAO_PADRAO,
        min_length=1,
        description="Como verificar ou desenvolver esse ponto",
    )
    severidade: Severidade = Severidade.RELEVANTE
    ancora: TrechoCitado

    @field_validator("recomendacao", mode="before")
    @classmethod
    def _recomendacao_obrigatoria(cls, valor: object) -> object:
        if not isinstance(valor, str) or not valor.strip():
            return RECOMENDACAO_PADRAO
        return valor


class TipoPergunta(str, Enum):
    TECNICA = "TECNICA"
    COMPORTAMENTAL = "COMPORTAMENTAL"


class PerguntaAncorada(BaseModel):
    pergunta: str = Field(min_length=1)
    tipo: TipoPergunta
    objetivo: str = Field(min_length=1)
    o_que_observar: str = Field(min_length=1)
    ancora: TrechoCitado


# --- AUDITORIA_FIT ------------------------------------------------------------


class AuditoriaFitInterna(SchemaInterno):
    resumo_executivo: ItemAncorado
    score_tecnico: int = Field(ge=0, le=100)
    score_cultural: int = Field(ge=0, le=100)
    pontos_fortes: list[ItemAncorado] = Field(min_length=1)
    gaps_identificados: list[GapAncorado] = Field(default_factory=list)
    sinais_de_risco: list[ItemAncorado] = Field(default_factory=list)
    termos_busca: list[str] = Field(default_factory=list)

    def ancoras(self, documento_padrao: str = "") -> list[Ancora]:
        return [
            self.resumo_executivo.ancora.para_ancora(documento_padrao),
            *[item.ancora.para_ancora(documento_padrao) for item in self.pontos_fortes],
            *[gap.ancora.para_ancora(documento_padrao) for gap in self.gaps_identificados],
            *[item.ancora.para_ancora(documento_padrao) for item in self.sinais_de_risco],
        ]

    def termos_de_busca(self) -> list[str]:
        return list(self.termos_busca)


# --- ROTEIRO_ENTREVISTA -------------------------------------------------------


class RoteiroEntrevistaInterna(SchemaInterno):
    foco_do_roteiro: ItemAncorado
    perguntas: list[PerguntaAncorada] = Field(min_length=1)

    def ancoras(self, documento_padrao: str = "") -> list[Ancora]:
        return [
            self.foco_do_roteiro.ancora.para_ancora(documento_padrao),
            *[pergunta.ancora.para_ancora(documento_padrao) for pergunta in self.perguntas],
        ]
