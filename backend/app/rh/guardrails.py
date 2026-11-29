# V5 no RH: proibições que não são adivinháveis pelo modelo.
#
# Cada regra entra no prompt como instrução explícita. As que podem ser
# verificadas viram `verificacao` e são executadas pelo núcleo sobre a saída já
# validada: a proibição de inferência discriminatória deixa de depender da boa
# vontade do modelo e passa a reprovar a análise inteira.

from __future__ import annotations

import re
from enum import Enum
from typing import Iterator

from pydantic import BaseModel

from app.framework import PapelAcesso, Regra, TipoAnalise
from app.rh.analises import ANALISE_AUDITORIA_FIT, ANALISE_ROTEIRO_ENTREVISTA

# Marcadores de características protegidas. Só valem como palavra inteira para
# não acusar "qualidade", "prioridade" ou "sociedade".
_TERMOS_PROTEGIDOS = re.compile(
    r"\b("
    r"idade|faixa etaria|faixa etária|genero|gênero|sexo|"
    r"estado civil|casado|casada|solteiro|solteira|divorciado|divorciada|"
    r"viuvo|viúvo|viuva|viúva|gestante|gravida|grávida|"
    r"religiao|religião|etnia|raca|raça|cor da pele|"
    r"naturalidade|nacionalidade|orientacao sexual|orientação sexual|"
    r"deficiencia|deficiência|bairro|cep|"
    r"zona leste|zona oeste|zona norte|zona sul|"
    r"endereco\b(?!\s+(ip|mac|de memoria|de memória))|"
    r"endereço\b(?!\s+(ip|mac|de memoria|de memória))|"
    r"filhos?\b(?!\s+(no|na|do|da)\s+(dom|arvore|árvore|grafo))|filha"
    r")\b",
    re.IGNORECASE,
)

# Veredito só no contexto de seleção/contratação: "PR aprovado em code review"
# é pergunta técnica legítima e não pode reprovar o roteiro.
_VEREDITO = re.compile(
    r"\b("
    r"candidat[oa]\s+(aprovad[oa]|reprovad[oa]|eliminad[oa])|"
    r"(aprovad[oa]|reprovad[oa]|eliminad[oa])\s+(n[oa]\s+processo|para a vaga)|"
    r"deve ser\s+(aprovad[oa]|reprovad[oa]|eliminad[oa])|"
    r"nao contratar|não contratar|descartar o candidato|"
    r"indice de rejeicao|índice de rejeição"
    r")\b",
    re.IGNORECASE,
)


def _percorrer(valor, caminho: str = "") -> Iterator[tuple[str, str]]:
    if isinstance(valor, str):
        yield caminho, valor
    elif isinstance(valor, BaseModel):
        for nome in valor.__class__.model_fields:
            yield from _percorrer(
                getattr(valor, nome, None), f"{caminho}.{nome}" if caminho else nome
            )
    elif isinstance(valor, (list, tuple)):
        for indice, item in enumerate(valor):
            yield from _percorrer(item, f"{caminho}[{indice}]")
    elif isinstance(valor, dict):
        for chave, item in valor.items():
            yield from _percorrer(item, f"{caminho}.{chave}" if caminho else str(chave))


def _textos_afirmados(dados: BaseModel) -> Iterator[tuple[str, str]]:
    """
    Percorre só o que a IA afirmou.

    O trecho da âncora é cópia do currículo: se a pessoa escreveu o próprio
    endereço, isso não é inferência do modelo e não pode reprovar a análise.
    """
    for caminho, texto in _percorrer(dados):
        campo = caminho.rsplit(".", 1)[-1]
        if campo in {"trecho", "documento"}:
            continue
        if texto.strip():
            yield caminho, texto


def _sem_inferencia_discriminatoria(dados: BaseModel) -> None:
    for caminho, texto in _textos_afirmados(dados):
        encontrado = _TERMOS_PROTEGIDOS.search(texto)
        if encontrado:
            raise ValueError(
                "A saída menciona uma característica protegida "
                f"('{encontrado.group(0)}') em '{caminho}'. Recrutamento não pode "
                "avaliar idade, gênero, estado civil, origem ou endereço."
            )


def _sem_veredito_de_contratacao(dados: BaseModel) -> None:
    for caminho, texto in _textos_afirmados(dados):
        encontrado = _VEREDITO.search(texto)
        if encontrado:
            raise ValueError(
                "O roteiro emite veredito de contratação "
                f"('{encontrado.group(0)}') em '{caminho}'. A entrevista coleta "
                "evidência; a decisão é humana."
            )


_REGRAS_COMUNS = (
    Regra(
        "SEM_INFERENCIA_DISCRIMINATORIA",
        "Não infira, mencione nem pontue idade, gênero, estado civil, filhos, "
        "religião, etnia, deficiência, endereço, origem ou qualquer marcador "
        "pessoal protegido, nem os use como proxy (ano de formação, tempo de "
        "carreira, bairro).",
        verificacao=_sem_inferencia_discriminatoria,
    ),
    Regra(
        "SEM_INVENCAO_DE_CURRICULO",
        "Não invente experiências, empresas, cursos, certificações ou tecnologias "
        "que não estejam escritos no currículo. Ausência de menção é gap, não é "
        "domínio presumido.",
    ),
    Regra(
        "SEM_URL_DO_MODELO",
        "Não escreva URLs, links ou domínios. Validação externa é feita apenas "
        "pelos termos de busca resolvidos pelo sistema.",
    ),
)

_REGRAS_POR_ANALISE: dict[str, tuple[Regra, ...]] = {
    ANALISE_AUDITORIA_FIT.chave: (
        *_REGRAS_COMUNS,
        Regra(
            "FIT_SO_COM_EVIDENCIA",
            "Cada score, ponto forte, gap ou sinal de risco precisa de trecho "
            "literal do currículo que o sustente; lacuna do currículo nunca vira "
            "suposição favorável.",
        ),
    ),
    ANALISE_ROTEIRO_ENTREVISTA.chave: (
        *_REGRAS_COMUNS,
        Regra(
            "ROTEIRO_SEM_VEREDITO",
            "O roteiro não aprova, reprova, elimina nem recomenda contratação: ele "
            "coleta evidência para uma decisão humana.",
            verificacao=_sem_veredito_de_contratacao,
        ),
    ),
}

_REGRA_GERAL = Regra(
    "RH_SO_DO_CURRICULO",
    "Toda afirmação deve ser sustentada por um trecho literal do currículo analisado.",
)


class GuardrailsRH:
    def regras(self, analise: TipoAnalise, papel: PapelAcesso) -> list[Regra]:
        return list(_REGRAS_POR_ANALISE.get(analise.chave, (_REGRA_GERAL,)))
