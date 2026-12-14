# HOT SPOT D e F (SAEI Educação Infantil): curadoria de links na web.
#
# Na Educação Infantil o que interessa são vivências lúdicas, brincadeiras e
# recursos sensoriais para quem acompanha a criança. Textos acadêmicos longos e
# materiais de ENEM/vestibular não servem para este nível.

from app.core.framework.contracts import (
    MaterialEstudoSearchStrategy,
    QueryMaterialEstudo,
    SearchQueryRefinerStrategy,
)


class InfantilSearchRefiner(SearchQueryRefinerStrategy):
    # HOT SPOT: modificadores de busca da Educação Infantil
    def refinar_termos(self, termos: list[str], contexto: str) -> list[str]:
        contexto_inclusao = (contexto or "").lower()

        # Perfis que pedem apoio tátil, sonoro, visual ou de comunicação alternativa
        precisa_sensorial = any(
            chave in contexto_inclusao
            for chave in [
                "tea",
                "autis",
                "baixa_visao",
                "baixa visao",
                "baixa visão",
                "cegueira",
                "surdez",
                "auditiva",
                "sensorial",
                "tátil",
                "tatil",
                "caa",
                "comunicação",
                "comunicacao",
            ]
        )
        precisa_movimento = any(
            chave in contexto_inclusao
            for chave in ["fisica", "física", "motora", "motor", "cadeira"]
        )

        if precisa_sensorial:
            sufixo_ajuste = " atividade sensorial tátil apoio visual"
        elif precisa_movimento:
            sufixo_ajuste = " atividade adaptada coordenação motora"
        else:
            sufixo_ajuste = " brincadeira educação infantil -artigo"

        return [
            f"{termo.strip()}{sufixo_ajuste}"
            for termo in termos
            if termo and isinstance(termo, str)
        ]


# --- HOT SPOT F: curadoria de material por vivência ---


class InfantilMaterialEstudoStrategy(MaterialEstudoSearchStrategy):
    """Material da Educação Infantil: brincadeira, vivência e recurso concreto."""

    # HOT SPOT: prompt que extrai o tema da vivência (BNCC Infantil)
    def get_prompt_extracao(self, texto_atividade: str, contexto_acessibilidade: str) -> str:
        return f"""
Você é um educador especialista em Educação Infantil e na BNCC da Educação Infantil.
Sua missão é ler a vivência ou brincadeira proposta abaixo e extrair o tema central que o educador precisa planejar melhor.

--- CONTEXTO DE ACESSIBILIDADE DA CRIANÇA:
{contexto_acessibilidade}

--- VIVÊNCIA / ATIVIDADE:
{texto_atividade}

--- REGRAS DE EXTRAÇÃO:
1. Identifique o tema central da vivência em linguagem simples (ex.: "cores e texturas", "história de animais", "cantigas de roda").
2. Relacione o tema a UM dos Campos de Experiência da BNCC da Educação Infantil.
3. O 'termo_principal' deve ser o tema da vivência, curto e concreto (máximo 6 palavras).
4. Em 'conceitos_secundarios', liste de 1 a 3 apoios concretos da vivência (ex.: "tinta guache", "caixa de texturas", "música").
5. Em 'nivel_dificuldade', classifique como "Básico", "Intermediário" ou "Avançado" considerando apenas a faixa etária da Educação Infantil.
6. Não invente conteúdo que não aparece na vivência.

--- CONTRATO DE RESPOSTA:
Responda EXCLUSIVAMENTE em JSON válido, sem markdown:
{{
    "termo_principal": "tema central da vivência",
    "conceitos_secundarios": ["apoio concreto 1", "apoio concreto 2"],
    "nivel_dificuldade": "Básico"
}}
"""

    # HOT SPOT: regras determinísticas de palavras da Educação Infantil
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

        # O tema da vivência + o primeiro apoio concreto viram busca exata
        obrigatorias = [termo_principal, *secundarios[:1]]

        # Foco em vivência lúdica, sem material de exame ou academia
        reforco = ["atividade lúdica", "educação infantil", "brincadeira"]

        # Perfis que pedem recursos visuais, sensoriais ou táteis mudam o reforço
        if any(prefs.get(chave) for chave in ("tea", "tdah", "apoio_visual")):
            reforco = ["atividade lúdica", "apoio visual", "rotina visual"]
        if any(prefs.get(chave) for chave in ("baixa_visao", "cegueira")):
            reforco = ["atividade sensorial", "recurso tátil", "educação infantil"]
        texto_prefs = prefs.get("texto") or ""
        if any(k in texto_prefs for k in ("física", "fisica", "motora", "motor", "cadeira")):
            reforco = ["atividade adaptada", "coordenação motora", "educação infantil"]

        return QueryMaterialEstudo(
            termo_principal=termo_principal,
            palavras_obrigatorias=obrigatorias,
            palavras_excluidas=["enem", "vestibular", "artigo", "tese"],
            palavras_reforco=reforco,
            max_resultados=5,
        )
