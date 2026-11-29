# Registro do catálogo de estratégias do RH (V2).
#
# Cada análise declara um fallback "*": qualquer tipo de documento que não tenha
# especialização cai na estratégia declarada, e o núcleo recusa a instanciação se
# esse fallback faltar.

from __future__ import annotations

from app.framework import RegistroEstrategias
from app.rh.analises import ANALISE_AUDITORIA_FIT, ANALISE_ROTEIRO_ENTREVISTA
from app.rh.estrategias.auditoria_fit import AuditoriaFit
from app.rh.estrategias.roteiro import RoteiroEntrevista


def registro_de_estrategias() -> RegistroEstrategias:
    registro = RegistroEstrategias()

    registro.registrar(ANALISE_AUDITORIA_FIT, AuditoriaFit())
    registro.registrar(ANALISE_ROTEIRO_ENTREVISTA, RoteiroEntrevista())

    return registro
