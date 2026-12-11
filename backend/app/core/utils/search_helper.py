# Responsabilidade única: consultar a web (DuckDuckGo) para transformar os tópicos de estudo sugeridos pela IA em links reais e navegáveis.
# Evita alucinações de URLs por parte da LLM, garantindo que o front-end receba apenas endereços verdadeiros da internet.
#
# FROZEN SPOT: o motor de curadoria (conexão DuckDuckGo, descarte de links quebrados
# e filtro de domínios indesejados) é do framework. Quais modificadores de busca
# aplicar a cada nível de ensino é responsabilidade do Hot Spot
# SearchQueryRefinerStrategy, que entrega os termos já refinados para cá.

import logging

from ddgs import DDGS

from app.core.framework.contracts import QueryMaterialEstudo
from app.schemas.ia_schemas import LinkRecomendado

logger = logging.getLogger(__name__)

# Domínios descartados por padrão (enciclopédias longas pouco úteis para mediação)
DOMINIO_PADRAO_BLOQUEADO = "wikipedia.org"


# FROZEN SPOT: só links absolutos http(s) abrem em outra aba; o resto viraria rota do front.
def _url_valida(url: str) -> bool:
    """Aceita apenas URLs absolutas http/https (o buscador às vezes devolve caminho relativo)."""
    if not isinstance(url, str):
        return False
    url = url.strip()
    return url.startswith("http://") or url.startswith("https://")


# FROZEN SPOT: único motor de busca; os dois formatos públicos abaixo delegam para ele.
def _buscar(
    termos: list[str],
    max_por_termo: int,
    dominio_bloqueado: str,
) -> list[LinkRecomendado]:
    """
    Consulta o DuckDuckGo para cada termo e devolve o primeiro resultado aceito,
    no formato LinkRecomendado (titulo, url). Domínio bloqueado vazio desliga o filtro.
    """
    links_encontrados: list[LinkRecomendado] = []

    # Se a IA não sugeriu termos de pesquisa, encerra na hora
    if not termos:
        logger.info("Nenhum termo de busca foi fornecido pela IA.")
        return links_encontrados

    logger.info(f"Buscando links no DuckDuckGo para os termos refinados: {termos}")

    try:
        with DDGS() as ddgs:
            for termo in termos:
                # Ignora termos vazios, nulos ou que não sejam texto válido
                if not termo or not isinstance(termo, str):
                    continue

                resultados = list(ddgs.text(termo.strip(), max_results=max_por_termo))

                # Pega o primeiro resultado que não seja do domínio bloqueado
                for item in resultados:
                    url = (item.get("href") or "").strip()
                    if not _url_valida(url):
                        continue
                    if dominio_bloqueado and dominio_bloqueado in url:
                        continue
                    links_encontrados.append(
                        LinkRecomendado(titulo=item.get("title") or termo.strip(), url=url)
                    )
                    break
                else:
                    logger.warning(f"Nenhum resultado encontrado no DuckDuckGo para o termo: '{termo}'")

    except Exception as e:
        # Registra a falha no log sem interromper a execução da API
        logger.error(f"Erro ao realizar busca no DuckDuckGo: {e}", exc_info=True)

    return links_encontrados


# FROZEN SPOT: busca simples (primeiro link real de cada termo), usada no resumo.
def buscar_links_por_termos(termos: list[str]) -> list[str]:
    """
    Recebe os termos de busca sugeridos pela IA e devolve o primeiro link real
    encontrado para cada assunto.
    """
    return [link.url for link in _buscar(termos, max_por_termo=1, dominio_bloqueado="")]


# FROZEN SPOT: tetos de operadores para não zerar a busca do DuckDuckGo.
MAX_TERMOS_OBRIGATORIOS = 2
MAX_PALAVRAS_REFORCO = 2
MAX_PALAVRAS_EXCLUIDAS = 4


def _unicos(termos: list[str]) -> list[str]:
    """Remove espaços, vazios e repetições preservando a ordem."""
    vistos: list[str] = []
    for termo in termos:
        limpo = (termo or "").strip()
        if limpo and limpo.lower() not in (v.lower() for v in vistos):
            vistos.append(limpo)
    return vistos


# FROZEN SPOT: monta a query restrita com aspas e exclusões dentro dos tetos.
def compilar_query_ddg(spec: QueryMaterialEstudo) -> str:
    """Converte a especificação do plugin na query final do DuckDuckGo.

    - Obrigatórias: no máximo 2 termos entre aspas (busca exata).
    - Reforço: até 2 palavras-chave soltas.
    - Excluídas: até 4 termos com '-'; termos compostos ganham aspas.
    """
    obrigatorias = _unicos([spec.termo_principal, *spec.palavras_obrigatorias])[
        :MAX_TERMOS_OBRIGATORIOS
    ]
    reforco = _unicos(spec.palavras_reforco)[:MAX_PALAVRAS_REFORCO]
    excluidas = _unicos(spec.palavras_excluidas)[:MAX_PALAVRAS_EXCLUIDAS]

    partes = [f'"{termo}"' for termo in obrigatorias]
    partes.extend(reforco)
    for termo in excluidas:
        partes.append(f'-"{termo}"' if " " in termo else f"-{termo}")
    return " ".join(partes).strip()


# FROZEN SPOT: query de socorro quando a busca restrita devolve zero resultados.
def _compilar_query_fallback(spec: QueryMaterialEstudo) -> str:
    """Mantém só o termo principal + reforço, sem aspas nem exclusões."""
    termos = _unicos([spec.termo_principal, *spec.palavras_reforco])[
        : 1 + MAX_PALAVRAS_REFORCO
    ]
    return " ".join(termos).strip()


# FROZEN SPOT: consulta um texto de query e devolve até len(links) resultados úteis.
def _consultar_ddg(
    query: str,
    max_resultados: int,
    dominio_bloqueado: str,
) -> list[LinkRecomendado]:
    """Executa uma query única no DuckDuckGo e descarta domínios bloqueados."""
    if not query:
        return []

    links: list[LinkRecomendado] = []
    urls_vistas: set[str] = set()

    try:
        with DDGS() as ddgs:
            resultados = list(ddgs.text(query, max_results=max_resultados))
    except Exception as e:
        logger.error(f"Erro ao realizar busca de material de estudo: {e}", exc_info=True)
        return links

    for item in resultados:
        url = (item.get("href") or "").strip()
        if not _url_valida(url) or url in urls_vistas:
            continue
        if dominio_bloqueado and dominio_bloqueado in url:
            continue
        urls_vistas.add(url)
        links.append(LinkRecomendado(titulo=item.get("title") or url, url=url))
        if len(links) >= max_resultados:
            break

    return links


# FROZEN SPOT: busca de material de estudo com fallback automático.
def buscar_material_estudo(
    spec: QueryMaterialEstudo,
    dominio_bloqueado: str = "",
) -> tuple[str, list[LinkRecomendado]]:
    """Executa a query restrita e, se ela zerar, repete com a query de socorro.

    Devolve a query efetivamente usada e a lista de links reais encontrados.
    """
    query = compilar_query_ddg(spec)
    links = _consultar_ddg(query, spec.max_resultados, dominio_bloqueado)
    if links:
        return query, links

    query_fallback = _compilar_query_fallback(spec)
    if query_fallback and query_fallback != query:
        logger.info(
            f"Busca restrita sem resultados. Repetindo com a query de fallback: '{query_fallback}'"
        )
        links = _consultar_ddg(query_fallback, spec.max_resultados, dominio_bloqueado)
        return query_fallback, links

    return query, links


# FROZEN SPOT: recebe os termos já refinados pelo plugin e devolve título + URL reais.
def buscar_links_detalhados(
    termos: list[str],
    max_por_termo: int = 2,
    dominio_bloqueado: str = DOMINIO_PADRAO_BLOQUEADO,
) -> list[LinkRecomendado]:
    """
    Recebe termos de busca (já refinados pelo Hot Spot SearchQueryRefinerStrategy),
    consulta o DuckDuckGo e devolve o primeiro resultado não bloqueado de cada termo.
    """
    return _buscar(termos, max_por_termo=max_por_termo, dominio_bloqueado=dominio_bloqueado)
