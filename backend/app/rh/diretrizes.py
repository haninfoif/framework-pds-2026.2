# F4 no RH: base de diretrizes de recrutamento inclusivo e avaliação sem viés.
#
# O núcleo exige uma fonte declarada e verifica no boot que toda estratégia a
# consome. A leitura do JSON fica em cache, como em `saei/diretrizes.py`.

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from app.framework import Contexto, DiretrizesEstaticas, InstanciacaoIncompletaError

ROTULO_DIRETRIZES_RH = "Diretrizes de recrutamento inclusivo e avaliação sem viés (RH)"


@lru_cache(maxsize=1)
def obter_diretrizes_rh() -> dict[str, str]:
    pasta_app = Path(__file__).resolve().parent.parent
    caminho = pasta_app / "data" / "diretrizes_rh.json"
    try:
        with open(caminho, "r", encoding="utf-8") as arquivo:
            dados = json.load(arquivo)
    except FileNotFoundError:
        print(f"Erro: base de diretrizes de RH não encontrada em: {caminho}")
        return {}
    except json.JSONDecodeError:
        print(f"Erro: a base de diretrizes de RH {caminho} está corrompida.")
        return {}
    return {str(chave): str(valor) for chave, valor in dados.items() if str(valor).strip()}


class DiretrizesRecrutamentoRH:
    """Provedor F4: entrega a base ao núcleo por contexto."""

    def obter(self, contexto: Contexto) -> DiretrizesEstaticas:
        itens = obter_diretrizes_rh()
        if not itens:
            raise InstanciacaoIncompletaError(
                "A base de diretrizes de recrutamento está vazia ou ilegível "
                "(backend/app/data/diretrizes_rh.json). O núcleo não executa "
                "auditoria de currículos sem base de diretrizes."
            )
        return DiretrizesEstaticas(rotulo=ROTULO_DIRETRIZES_RH, itens=dict(itens))
