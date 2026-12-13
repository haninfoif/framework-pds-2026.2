# Implementações padrão reutilizáveis pelos plugins + agregador do framework.
#
# ``JSONDiretrizesProvider`` é o provedor de diretrizes que a maioria dos níveis
# de ensino reaproveita, e ``NivelEnsinoPlugin`` é o objeto que agrega um valor
# para cada Hot Spot (o que dependencies.py injeta nos services).

import json
from dataclasses import dataclass, field
from pathlib import Path

from app.core.framework.config import NivelEnsinoConfig
from app.core.framework.contracts import (
    AcessibilidadeRubricaStrategy,
    BaseAdaptacaoStrategy,
    BaseResumoStrategy,
    BaseTutorStrategy,
    DiretrizesProvider,
    MaterialEstudoSearchStrategy,
    PreferenciasOwnershipPolicy,
    SearchQueryRefinerStrategy,
)


class JSONDiretrizesProvider(DiretrizesProvider):
    """Carrega as diretrizes de um JSON dentro da pasta do plugin (com cache em RAM)."""

    def __init__(self, caminho_arquivo: str | Path):
        self._caminho = Path(caminho_arquivo)
        self._cache: dict[str, str] | None = None

    # FROZEN SPOT (do framework): leitura tolerante a falhas, sem quebrar a API.
    def obter_diretrizes(self) -> dict[str, str]:
        if self._cache is not None:
            return self._cache
        try:
            with open(self._caminho, "r", encoding="utf-8") as arquivo:
                self._cache = json.load(arquivo)
        except FileNotFoundError:
            print(f"Erro: o arquivo de diretrizes não foi encontrado em: {self._caminho}")
            self._cache = {}
        except json.JSONDecodeError:
            print(f"Erro: o arquivo {self._caminho} está corrompido ou não é um JSON válido.")
            self._cache = {}
        return self._cache


# --- O plugin completo: agrega um valor para cada Hot Spot ---


@dataclass(frozen=True)
class NivelEnsinoPlugin:
    """Instância plugável de um nível de ensino (o que dependencies.py injeta)."""

    config: NivelEnsinoConfig
    resumo_strategy: BaseResumoStrategy
    tutor_strategy: BaseTutorStrategy
    adaptacao_strategy: BaseAdaptacaoStrategy
    acessibilidade_rubrica: AcessibilidadeRubricaStrategy
    search_refiner: SearchQueryRefinerStrategy
    material_estudo_strategy: MaterialEstudoSearchStrategy
    preferencias_policy: PreferenciasOwnershipPolicy
    diretrizes: DiretrizesProvider = field(repr=False)

    # FROZEN SPOT: falha cedo se o plugin esquecer o Hot Spot de material de estudo.
    def __post_init__(self):
        if not isinstance(self.material_estudo_strategy, MaterialEstudoSearchStrategy):
            raise TypeError(
                "O plugin precisa registrar uma MaterialEstudoSearchStrategy em "
                "material_estudo_strategy."
            )
