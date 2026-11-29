# Composição: onde o RH instancia o framework.
#
# Nada de `framework/` é tocado. O que existe aqui são os slots do domínio —
# contexto de vaga, política de papéis, guardrails, estratégias, projeções,
# diretrizes, resolvedor e provedor — mais a configuração de limites e avisos.
# A montagem é por requisição porque o contexto e o catálogo são recuperados
# naquela chamada; o que é stateless é criado de forma barata.

from __future__ import annotations

from app.framework import (
    ConfiguracaoNucleo,
    LimitesAnalise,
    Normalizador,
    NucleoAnalise,
    RegistradorLog,
)
from app.rh.analises import ANALISE_AUDITORIA_FIT, ANALISE_ROTEIRO_ENTREVISTA
from app.rh.contexto import ContextoRH
from app.rh.diretrizes import DiretrizesRecrutamentoRH
from app.rh.estrategias import registro_de_estrategias
from app.rh.evidencia import ResolvedorDuckDuckGoRH
from app.rh.extratores import ExtratorPDF
from app.rh.guardrails import GuardrailsRH
from app.rh.politica import PoliticaRH
from app.rh.projecoes import registro_de_projecoes
from app.services.ia.ia_client import GroqClient

AVISO_AUDITORIA_FIT = (
    "Aviso: esta auditoria de fit foi gerada por Inteligência Artificial e pode "
    "não ser 100% precisa. Ela não decide contratação: confira o currículo original "
    "e conduza entrevista e avaliação humana."
)

AVISO_ROTEIRO = (
    "Aviso: este roteiro foi gerado por Inteligência Artificial a partir do "
    "currículo enviado. Use como apoio de entrevista, não como veredito: a decisão "
    "é humana e deve ser baseada em evidências."
)


def configuracao_rh() -> ConfiguracaoNucleo:
    return ConfiguracaoNucleo(
        aviso_por_analise={
            ANALISE_AUDITORIA_FIT.chave: AVISO_AUDITORIA_FIT,
            ANALISE_ROTEIRO_ENTREVISTA.chave: AVISO_ROTEIRO,
        },
        limites={
            ANALISE_AUDITORIA_FIT.chave: LimitesAnalise(
                max_tokens=900,
                limite_caracteres_fonte=30000,
                limite_caracteres_contexto=4000,
            ),
            ANALISE_ROTEIRO_ENTREVISTA.chave: LimitesAnalise(
                max_tokens=900,
                limite_caracteres_fonte=30000,
                limite_caracteres_contexto=4000,
            ),
        },
    )


def montar_nucleo_rh() -> NucleoAnalise:
    normalizador = Normalizador([ExtratorPDF()])
    return NucleoAnalise(
        nome="nucleo-auditoria-curriculos-rh",
        contexto=ContextoRH(),
        politica=PoliticaRH(),
        estrategias=registro_de_estrategias(),
        guardrails=GuardrailsRH(),
        provedor=GroqClient(),
        projecoes=registro_de_projecoes(),
        diretrizes=DiretrizesRecrutamentoRH(),
        normalizador=normalizador,
        resolvedor_evidencia=ResolvedorDuckDuckGoRH(),
        registrador=RegistradorLog(),
        config=configuracao_rh(),
    )
