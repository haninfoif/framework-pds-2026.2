# HOT SPOT D e F (SAEI Ensino Superior): curadoria de links acadêmicos na web.
#
# O HOT SPOT F (material de estudo por atividade) exige rigor teórico-científico:
# notas de aula universitárias, fundamentos e bloqueio de resumos escolares.

from app.core.framework.contracts import (
    MaterialEstudoSearchStrategy,
    QueryMaterialEstudo,
    SearchQueryRefinerStrategy,
)


class SuperiorSearchRefiner(SearchQueryRefinerStrategy):
    def refinar_termos(self, termos: list[str], contexto: str) -> list[str]:
        contexto_inclusao = (contexto or "").lower()

        precisa_sintese_estruturada = any(
            chave in contexto_inclusao
            for chave in ["tdah", "dislexia", "concentra", "curto", "resumo", "tópico", "breve", "direto", "atenção"]
        )
        prefere_video_visual = any(
            chave in contexto_inclusao
            for chave in ["vídeo", "video", "visual", "assistir", "esquema", "mapa conceitual"]
        )

        sufixo_ajuste = ""
        if precisa_sintese_estruturada and not prefere_video_visual:
            sufixo_ajuste = " síntese conceitual ensino superior"
        elif prefere_video_visual:
            sufixo_ajuste = " aula universitária vídeo explicativo"
        else:
            sufixo_ajuste = " ensino superior"

        return [
            f"{termo.strip()}{sufixo_ajuste}"
            for termo in termos
            if termo and isinstance(termo, str)
        ]


# --- HOT SPOT F: curadoria de material de estudo por atividade ---


class SuperiorMaterialEstudoStrategy(MaterialEstudoSearchStrategy):
    """Material de estudo do Ensino Superior: autonomia e rigor acadêmico."""

    # HOT SPOT: prompt que extrai fundamentos teóricos da atividade
    def get_prompt_extracao(self, texto_atividade: str, contexto_acessibilidade: str) -> str:
        return f"""
Você é um docente universitário com experiência em andragogia e educação inclusiva no Ensino Superior.
Sua missão é ler a atividade acadêmica abaixo e identificar os fundamentos teóricos que o discente precisa estudar.

--- CONTEXTO DE ACESSIBILIDADE DO DISCENTE:
{contexto_acessibilidade}

--- ATIVIDADE ACADÊMICA:
{texto_atividade}

--- REGRAS DE EXTRAÇÃO:
1. Identifique os fundamentos teóricos, algoritmos, teoremas ou autores clássicos envolvidos no enunciado.
2. O 'termo_principal' deve ser o termo técnico preciso (ex.: "árvore rubro-negra", "transformada de laplace").
3. Em 'conceitos_secundarios', liste de 1 a 3 pré-requisitos ou conceitos correlatos de nível universitário.
4. Em 'nivel_dificuldade', classifique a atividade como "Introdutório", "Intermediário" ou "Avançado".
5. Evite simplificações escolares: use a nomenclatura da área.

--- CONTRATO DE RESPOSTA:
Responda EXCLUSIVAMENTE em JSON válido, sem markdown:
{{
    "termo_principal": "termo técnico central da atividade",
    "conceitos_secundarios": ["conceito correlato 1", "conceito correlato 2"],
    "nivel_dificuldade": "Intermediário"
}}
"""

    # HOT SPOT: regras determinísticas de palavras do Ensino Superior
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

        # O termo técnico + o primeiro conceito correlato viram busca exata
        obrigatorias = [termo_principal, *secundarios[:1]]

        # Fontes universitárias: notas de aula, fundamentos e apostilas
        reforco = ["notas de aula", "fundamentos", "apostila"]

        # Leitura estruturada, baixa visão ou cegueira: nada de PDF escaneado,
        # prefere documentação/tutorial em páginas legíveis por leitor de tela.
        if any(
            prefs.get(chave)
            for chave in ("baixa_visao", "cegueira", "leitura_estruturada")
        ):
            reforco = ["documentação", "tutorial", "notas de aula"]

        # Apoio visual ou TDAH: aula universitária e exemplos práticos
        if any(prefs.get(chave) for chave in ("apoio_visual", "tdah")):
            reforco = ["aula universitária", "exemplos práticos", *reforco]

        return QueryMaterialEstudo(
            termo_principal=termo_principal,
            palavras_obrigatorias=obrigatorias,
            palavras_excluidas=["brasil escola", "toda matéria", "brainly", "enem"],
            palavras_reforco=reforco,
            max_resultados=5,
        )
