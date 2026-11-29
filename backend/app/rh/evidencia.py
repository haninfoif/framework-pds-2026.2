# F6 no RH: DuckDuckGo focado em portfólio público, GitHub e referências das
# empresas/projetos citados no currículo.
#
# O modelo devolve TERMOS; este resolvedor devolve FONTES reais. As projeções
# apenas expõem as evidências que o núcleo já resolveu — nenhuma URL nasce da IA.

from __future__ import annotations

import logging
from typing import Sequence

from ddgs import DDGS

from app.framework import Contexto, Evidencia, PacoteAnalise

logger = logging.getLogger(__name__)

_MARCADORES_DE_PERFIL = ("github", "gitlab", "portf", "linkedin", "behance", "site:")


def buscar_perfis_publicos(termo: str, max_resultados: int = 2) -> list[dict]:
    """Consulta o DuckDuckGo e devolve resultados crus (título e href)."""
    if not termo or not isinstance(termo, str):
        return []
    consulta = termo.strip()
    if not any(marcador in consulta.lower() for marcador in _MARCADORES_DE_PERFIL):
        consulta = f"{consulta} portfólio github"
    try:
        with DDGS() as ddgs:
            return list(ddgs.text(consulta, max_results=max_resultados))
    except Exception as erro:  # noqa: BLE001 - busca externa não pode derrubar a análise
        logger.error("Erro ao buscar evidências no DuckDuckGo: %s", erro, exc_info=True)
        return []


class ResolvedorDuckDuckGoRH:
    nome = "duckduckgo-rh"

    def __init__(self, max_por_termo: int = 2, limite: int = 6) -> None:
        self._max_por_termo = max_por_termo
        self._limite = limite

    def resolver(
        self,
        termos: Sequence[str],
        contexto: Contexto,
        pacote: PacoteAnalise,
    ) -> list[Evidencia]:
        evidencias: list[Evidencia] = []
        vistos: set[str] = set()
        for termo in termos:
            if len(evidencias) >= self._limite:
                break
            for item in buscar_perfis_publicos(termo, self._max_por_termo):
                url = str(item.get("href") or item.get("url") or "").strip()
                if not url.lower().startswith(("http://", "https://")) or url in vistos:
                    continue
                vistos.add(url)
                evidencias.append(
                    Evidencia(
                        titulo=str(item.get("title") or item.get("titulo") or url),
                        url=url,
                        termo=str(termo),
                    )
                )
                if len(evidencias) >= self._limite:
                    break
        return evidencias
