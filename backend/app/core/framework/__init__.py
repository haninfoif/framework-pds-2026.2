# Núcleo extensível do framework SAEI.
#
# O pacote é dividido em três módulos coesos:
#   config.py     -> estruturas de dados do manifesto (Vocabulario, FlagsNivel, NivelEnsinoConfig)
#   contracts.py  -> interfaces abstratas dos Hot Spots (o que um plugin implementa)
#   providers.py  -> implementações padrão (JSONDiretrizesProvider) e NivelEnsinoPlugin
#
# Este __init__ reexporta todos os símbolos para que plugins e services possam
# importar de ``app.core.framework`` quando não quiserem escolher o módulo.

from app.core.framework.config import FlagsNivel, NivelEnsinoConfig, Vocabulario
from app.core.framework.contracts import (
    AcessibilidadeRubricaStrategy,
    BaseAdaptacaoStrategy,
    BaseResumoStrategy,
    BaseTutorStrategy,
    DiretrizesProvider,
    MaterialEstudoSearchStrategy,
    PreferenciasOwnershipPolicy,
    QueryMaterialEstudo,
    SearchQueryRefinerStrategy,
)
from app.core.framework.providers import JSONDiretrizesProvider, NivelEnsinoPlugin

__all__ = [
    "AcessibilidadeRubricaStrategy",
    "BaseAdaptacaoStrategy",
    "BaseResumoStrategy",
    "BaseTutorStrategy",
    "DiretrizesProvider",
    "FlagsNivel",
    "JSONDiretrizesProvider",
    "MaterialEstudoSearchStrategy",
    "NivelEnsinoConfig",
    "NivelEnsinoPlugin",
    "PreferenciasOwnershipPolicy",
    "QueryMaterialEstudo",
    "SearchQueryRefinerStrategy",
    "Vocabulario",
]
