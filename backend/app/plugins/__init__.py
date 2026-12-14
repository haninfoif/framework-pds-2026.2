# Registro central de plugins (Hot Spots) do framework SAEI.

from functools import lru_cache

from app.core.config import settings
from app.core.framework.providers import NivelEnsinoPlugin


def _carregar_ensino_medio() -> NivelEnsinoPlugin:
    from app.plugins.ensino_medio import ENSINO_MEDIO_PLUGIN

    return ENSINO_MEDIO_PLUGIN


def _carregar_ensino_infantil() -> NivelEnsinoPlugin:
    from app.plugins.ensino_infantil import ENSINO_INFANTIL_PLUGIN

    return ENSINO_INFANTIL_PLUGIN


def _carregar_ensino_superior() -> NivelEnsinoPlugin:
    from app.plugins.ensino_superior import ENSINO_SUPERIOR_PLUGIN

    return ENSINO_SUPERIOR_PLUGIN


# Nome do plugin (valor de SAEI_PLUGIN) -> fábrica da instância.
PLUGINS_DISPONIVEIS = {
    "ENSINO_MEDIO": _carregar_ensino_medio,
    "ENSINO_INFANTIL": _carregar_ensino_infantil,
    "ENSINO_SUPERIOR": _carregar_ensino_superior,
}


def carregar_plugin(nome: str) -> NivelEnsinoPlugin:
    """Resolve o plugin pelo nome configurado em SAEI_PLUGIN."""
    chave = (nome or "").strip().upper()
    if chave not in PLUGINS_DISPONIVEIS:
        disponiveis = ", ".join(sorted(PLUGINS_DISPONIVEIS)) or "(nenhum)"
        raise ValueError(
            f"Plugin '{nome}' não encontrado. Plugins disponíveis: {disponiveis}."
        )
    return PLUGINS_DISPONIVEIS[chave]()


# FROZEN SPOT: o framework resolve o plugin ativo uma única vez por processo.
@lru_cache(maxsize=1)
def obter_plugin_ativo() -> NivelEnsinoPlugin:
    return carregar_plugin(settings.saei_plugin)