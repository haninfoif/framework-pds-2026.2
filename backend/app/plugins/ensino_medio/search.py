# HOT SPOT D e F (SAEI Ensino Médio): curadoria de links na web.
# Mantém exatamente o refinamento do SAEI original: detecta no contexto (laudo +
# preferências) a necessidade de materiais curtos/visuais e ajusta os termos
# enviados ao DuckDuckGo (motor frozen em app/core/utils/search_helper.py).
#
# O HOT SPOT F (material de estudo por atividade) segue a BNCC: linguagem
# acessível, preparação para ENEM/vestibulares e bloqueio de literatura acadêmica.

from app.core.framework.contracts import (
    MaterialEstudoSearchStrategy,
    QueryMaterialEstudo,
    SearchQueryRefinerStrategy,
)


class MedioSearchRefiner(SearchQueryRefinerStrategy):
    # HOT SPOT: modificadores de busca do Ensino Médio
    def refinar_termos(self, termos: list[str], contexto: str) -> list[str]:
        contexto_inclusao = (contexto or "").lower()

        # Detecta se há necessidade de formatos curtos, visuais ou dinâmicos
        precisa_texto_curto = any(
            chave in contexto_inclusao
            for chave in ["tdah", "dislexia", "concentra", "curto", "resumo", "tópico", "breve", "direto", "atenção"]
        )
        prefere_video_visual = any(
            chave in contexto_inclusao
            for chave in ["vídeo", "video", "visual", "assistir", "animação", "imagem", "mapa mental"]
        )

        sufixo_ajuste = ""
        if precisa_texto_curto and not prefere_video_visual:
            # Adiciona modificador de resumo e exclui enciclopédias longas
            sufixo_ajuste = " resumo em tópicos -wikipedia"
        elif prefere_video_visual:
            sufixo_ajuste = " video explicativo curto"

        return [
            f"{termo.strip()}{sufixo_ajuste}"
            for termo in termos
            if termo and isinstance(termo, str)
        ]


# --- HOT SPOT F: curadoria de material de estudo por atividade ---


class MedioMaterialEstudoStrategy(MaterialEstudoSearchStrategy):
    """Material de estudo do Ensino Médio: didática visual e foco em exames."""

    # HOT SPOT: prompt que extrai os conceitos-chave da atividade (BNCC)
    def get_prompt_extracao(self, texto_atividade: str, contexto_acessibilidade: str) -> str:
        return f"""
Você é um professor especialista em Ensino Médio e na BNCC.
Sua missão é ler a atividade escolar abaixo e extrair os conceitos-chave que o estudante precisa estudar para resolvê-la.

--- CONTEXTO DE ACESSIBILIDADE DO ESTUDANTE:
{contexto_acessibilidade}

--- ATIVIDADE ESCOLAR:
{texto_atividade}

--- REGRAS DE EXTRAÇÃO:
1. Identifique o conteúdo programático central da atividade, alinhado à BNCC.
2. O 'termo_principal' deve ser o nome exato do conteúdo (ex.: "função quadrática", "revolução industrial").
3. Em 'conceitos_secundarios', liste de 1 a 3 conceitos de apoio que um estudante do Ensino Médio precisa dominar antes do conteúdo central.
4. Em 'nivel_dificuldade', classifique a atividade como "Básico", "Intermediário" ou "Avançado" para o Ensino Médio.
5. Não invente conteúdo que não aparece na atividade.

--- CONTRATO DE RESPOSTA:
Responda EXCLUSIVAMENTE em JSON válido, sem markdown:
{{
    "termo_principal": "conteúdo central da atividade",
    "conceitos_secundarios": ["conceito de apoio 1", "conceito de apoio 2"],
    "nivel_dificuldade": "Básico"
}}
"""

    # HOT SPOT: regras determinísticas de palavras do Ensino Médio
    def construir_especificacao_busca(
        self,
        topicos_ia: dict,
        preferencias_aluno: dict | None = None,
    ) -> QueryMaterialEstudo:
        prefs = preferencias_aluno or {}
        termo_principal = str(topicos_ia.get("termo_principal") or "").strip()
        secundarios = [
            str(conceito).strip()
            for conceito in (topicos_ia.get("conceitos_secundarios") or [])
            if str(conceito).strip()
        ]

        # O termo central + o primeiro conceito de apoio viram busca exata
        obrigatorias = [termo_principal, *secundarios[:1]]

        # Preparação para ENEM/vestibulares e explicação passo a passo
        reforco = ["resumo", "explicação simples", "exercícios resolvidos"]

        # Perfis TDAH, TEA ou Dislexia recebem formatos curtos e visuais
        if any(
            prefs.get(chave)
            for chave in ("tdah", "tea", "dislexia", "apoio_visual")
        ):
            reforco = ["videoaula", "mapa mental", "resumo"]

        return QueryMaterialEstudo(
            termo_principal=termo_principal,
            palavras_obrigatorias=obrigatorias,
            palavras_excluidas=["artigo", "tese", "dissertação", "scielo"],
            palavras_reforco=reforco,
            max_resultados=5,
        )
