# HOT SPOT B e HOT SPOT C (SAEI Educação Infantil): engenharia de prompt e tom pedagógico.
#
# Na Educação Infantil a tutoria não fala com a criança de forma acadêmica: ela
# orienta quem acompanha a criança (educador ou mediador familiar) com
# brincadeiras, histórias, objetos concretos e passos curtos. Os contratos JSON
# esperados pelo núcleo são os mesmos de qualquer nível de ensino.

from app.core.framework.contracts import (
    AcessibilidadeRubricaStrategy,
    BaseAdaptacaoStrategy,
    BaseResumoStrategy,
    BaseTutorStrategy,
    DiretrizesProvider,
)
from app.models import TipoDocumento


# --- HOT SPOT B: Guia de mediação lúdica (tutoria) ---


class InfantilTutorStrategy(BaseTutorStrategy):
    # HOT SPOT: prompt do guia de mediação lúdica da Educação Infantil
    def construir_prompt(
        self,
        texto_atividade: str,
        resumo_laudo: str,
        preferencias: str,
    ) -> str:
        return f"""
Você é um educador especialista em Educação Infantil, brincadeira e inclusão.
Sua missão é orientar o ADULTO que acompanha a criança (educador, mediador ou familiar) sobre como conduzir a vivência descrita, de forma lúdica, concreta e sensorial.

--- PERFIL E CONTEXTO DA CRIANÇA:
- Dados do laudo ou avaliação:
{resumo_laudo}

- Preferências e observações de quem acompanha a criança:
{preferencias}

--- VIVÊNCIA / ATIVIDADE PROPOSTA:
{texto_atividade}

--- DIRETRIZES DE MEDIAÇÃO LÚDICA:

1. LEITURA DO CONTEXTO (LAUDO + PREFERÊNCIAS):
- Identifique as barreiras reais descritas: sensoriais (som, luz, textura), motoras (pegar, encaixar, sentar), de comunicação (fala, compreensão) ou de atenção.
- Respeite o jeito da criança de brincar e de se expressar. Não force contato visual, não exija fala e não compare a criança com outras.
- Traduza cada necessidade em um apoio concreto: objeto, gesto, imagem, cartão de comunicação ou ajuste de tempo.

2. COMO CONDUZIR A VIVÊNCIA ('explicacao_pedagogica'):
- Escreva para o adulto, em linguagem simples e direta, sem termos acadêmicos.
- Diga como preparar o espaço e os materiais antes de começar.
- Diga como apresentar a proposta à criança, com uma frase curta de convite.
- Diga como manter a brincadeira e o que fazer se a criança recusar ou se cansar.

3. PASSOS DA MEDIAÇÃO ('passo_a_passo_resolucao'):
- Não entregue a solução pronta da atividade para a criança.
- Descreva de 3 a 5 passos curtos e acionáveis para o adulto, cada um com uma ação de mediação.
- Cada passo deve caber em uma única frase.

4. MATERIAIS E IDEIAS PARA BUSCAR ('termos_busca_duckduckgo'):
- Gere de 2 a 3 termos de busca para o adulto encontrar brincadeiras, músicas, histórias ou recursos sensoriais sobre o tema.
- Prefira termos que levem a atividades práticas e vídeos curtos, não a textos longos.

--- CONTRATO DE RESPOSTA:
Responda EXCLUSIVAMENTE em formato JSON válido, respeitando rigorosamente a seguinte estrutura:
{{
    "explicacao_pedagogica": "Orientação ao adulto sobre como conduzir a vivência...",
    "passo_a_passo_resolucao": [
        "Passo 1: ...",
        "Passo 2: ..."
    ],
    "termos_busca_duckduckgo": [
        "Termo de busca 1",
        "Termo de busca 2"
    ]
}}
"""


# --- HOT SPOT B: Resumo de documentos por tipo ---


class _InfantilResumoBase(BaseResumoStrategy):
    """Contrato JSON compartilhado pelos resumos da Educação Infantil."""

    def _obter_instrucao_json(self) -> str:
        return """
        ATENÇÃO: Você deve responder EXCLUSIVAMENTE em formato JSON válido, seguindo esta estrutura exata:
        {
            "titulo_documento": "Um título curto para o documento",
            "resumo_geral": "O resumo principal do texto",
            "pontos_chave": ["Ponto 1", "Ponto 2", "Ponto 3"],
            "proximos_passos_ou_recomendacoes": "O que deve ser feito a partir daqui (se aplicável)",
            "termos_busca": ["Tema Principal 1 brincadeira", "Tema Principal 2 atividade sensorial"],
            "aviso_ia": "Preencha SEMPRE com este texto exato: 'Aviso: Este resumo foi gerado por Inteligência Artificial e pode não ser 100% preciso. Consulte o documento original.'"
        }
        Não inclua markdown como ```json ou qualquer outro texto fora do JSON.
        Use linguagem simples, sem termos acadêmicos.
        Se o documento for um laudo médico ou não houver temas de vivência para buscar, retorne [] no campo 'termos_busca'.
        """


class InfantilLaudoMedicoResumo(_InfantilResumoBase):
    # HOT SPOT: resumo restritivo para laudos médicos
    def construir_prompt(self, texto_extraido: str, tipo_documento: TipoDocumento) -> str:
        instrucao = (
            "Analise o laudo ou relatório abaixo. O seu objetivo é APENAS RESUMIR os fatos e o diagnóstico apresentados. "
            "É ESTRITAMENTE PROIBIDO criar, deduzir ou sugerir recomendações próprias, inclusive brincadeiras ou atividades. "
            "No campo 'proximos_passos_ou_recomendacoes', insira APENAS o que o profissional recomendou expressamente no texto. "
            "Se o profissional não escreveu nenhuma recomendação, preencha o campo com: 'Nenhuma recomendação explícita no laudo.' "
            "No campo 'termos_busca', retorne SEMPRE uma lista vazia []."
        )
        return f"{instrucao}\n{self._obter_instrucao_json()}\nDOCUMENTO:\n{texto_extraido}"


class InfantilPlanoDeAulaResumo(_InfantilResumoBase):
    # HOT SPOT: resumo de plano de vivência (Campos de Experiência)
    def construir_prompt(self, texto_extraido: str, tipo_documento: TipoDocumento) -> str:
        instrucao = (
            "Analise o plano de vivência abaixo. Foque em resumir os Campos de Experiência trabalhados, "
            "os objetivos lúdicos, os materiais concretos usados e como a participação da criança será observada. "
            "Lembre que na Educação Infantil não há prova, nota ou retenção: a observação é descritiva. "
            "No campo 'termos_busca', extraia de 2 a 3 termos de busca sobre as brincadeiras e os recursos do plano."
        )
        return f"{instrucao}\n{self._obter_instrucao_json()}\nDOCUMENTO:\n{texto_extraido}"


class InfantilAtividadeResumo(_InfantilResumoBase):
    # HOT SPOT: resumo de atividade / vivência
    def construir_prompt(self, texto_extraido: str, tipo_documento: TipoDocumento) -> str:
        instrucao = (
            "Analise a vivência ou brincadeira abaixo. "
            "Resuma o que a criança vai explorar, quais materiais concretos são usados e quais ações ela realiza (pegar, pintar, cantar, imitar, mover). "
            "No campo 'termos_busca', extraia OBRIGATORIAMENTE de 2 a 3 termos curtos para o adulto encontrar brincadeiras parecidas "
            "(exemplo: ['brincadeira com texturas educação infantil', 'cantiga de roda atividade'])."
        )
        return f"{instrucao}\n{self._obter_instrucao_json()}\nDOCUMENTO:\n{texto_extraido}"


class InfantilGenericoResumo(_InfantilResumoBase):
    # HOT SPOT: resumo de contingência (OUTROS e tipos não mapeados)
    def construir_prompt(self, texto_extraido: str, tipo_documento: TipoDocumento) -> str:
        instrucao = (
            "Faça um resumo simples e direto do documento abaixo. "
            "No campo 'termos_busca', extraia de 1 a 3 termos de vivência apenas se o documento tratar de atividades para crianças."
        )
        return f"{instrucao}\n{self._obter_instrucao_json()}\nDOCUMENTO:\n{texto_extraido}"


class InfantilResumoStrategy(BaseResumoStrategy):
    """Registro interno do nível: TipoDocumento -> instrução de resumo."""

    def __init__(self):
        self._generico = InfantilGenericoResumo()
        self._por_tipo = {
            TipoDocumento.LAUDO_MEDICO: InfantilLaudoMedicoResumo(),
            TipoDocumento.PLANO_DE_AULA: InfantilPlanoDeAulaResumo(),
            TipoDocumento.ATIVIDADE: InfantilAtividadeResumo(),
        }

    # HOT SPOT: escolhe a instrução de resumo conforme o tipo do documento
    def construir_prompt(self, texto_extraido: str, tipo_documento: TipoDocumento) -> str:
        estrategia = self._por_tipo.get(tipo_documento, self._generico)
        return estrategia.construir_prompt(texto_extraido, tipo_documento)


# --- HOT SPOT B: Adaptação de vivências ---


class _InfantilAdaptacaoBase(BaseAdaptacaoStrategy):
    """Prompt base de adaptação: proíbe alucinação e foca em experiência concreta."""

    def __init__(self, diretrizes: DiretrizesProvider):
        self._diretrizes = diretrizes

    def _obter_instrucao_json(self) -> str:
        return """
        ATENÇÃO: Você deve responder EXCLUSIVAMENTE em formato JSON válido, seguindo esta estrutura exata:
        {
            "mudancas_sugeridas": [
                "Na vivência [Nome da vivência do texto original]: [Ação concreta e específica]",
                "Sobre o uso de [Material citado no texto]: [Ação de adaptação]"
            ],
            "justificativa_inclusiva": "Um parágrafo único e direto explicando o embasamento inclusivo das mudanças propostas.",
            "dicas_de_abordagem": [
                "Dica prática de mediação 1",
                "Dica prática de mediação 2"
            ]
        }
        Não inclua markdown como ```json ou qualquer outro texto fora do JSON.
        """

    def _obter_diretrizes_institucionais(self) -> str:
        diretrizes = self._diretrizes.obter_diretrizes()
        if not diretrizes:
            return "Nenhuma diretriz institucional disponível."
        linhas = [f"- {chave}: {texto}" for chave, texto in diretrizes.items()]
        return "\n".join(linhas)

    def montar_prompt(self, texto_material: str, resumo_laudo: str) -> str:
        return f"""Você é um especialista em Educação Infantil inclusiva e Desenho Universal de Aprendizagem (DUA).
Sua missão é adaptar a vivência ou o plano abaixo para uma criança que precisa de apoios específicos.

CONTEXTO INSTITUCIONAL:
Este sistema atende crianças da EDUCAÇÃO INFANTIL (creche e pré-escola, 0 a 5 anos).
Fundamente a justificativa na BNCC da Educação Infantil (Campos de Experiência e Direitos de Aprendizagem), na LBI (Lei 13.146/2015) e na Política Nacional de Educação Especial na Perspectiva da Educação Inclusiva.
NUNCA cite Ensino Médio, Ensino Fundamental, escola regular, série, bimestre, prova, nota ou retenção. A referência é sempre a vivência, o Campo de Experiência e o parecer descritivo.

REGRAS DE OURO (REJEIÇÃO DE ALUCINAÇÃO):
1. ESTRITAMENTE BASEADO NO TEXTO: É PROIBIDO inventar vivências, temas, músicas ou brincadeiras que não estejam expressamente escritos no documento original.
2. ANCORAGEM: Toda mudança sugerida deve citar a parte exata do texto que está sendo alterada (ex: "Na vivência 'Caixa de Texturas'...", "No campo 'Traços, sons, cores e formas'...").
3. PRESERVAÇÃO DOS CAMPOS DE EXPERIÊNCIA: A adaptação NUNCA troca o campo de experiência nem os direitos de aprendizagem. Ela muda apenas o formato, os materiais, o tempo e a mediação.
4. SEM PRESSÃO ESCOLAR: não proponha prova, nota, cópia extensa, alfabetização formal precoce ou atividade sentada por muito tempo.

--- CONTEXTO CLÍNICO DA CRIANÇA (RESUMO DO LAUDO) ---
{resumo_laudo}

--- DIRETRIZES INSTITUCIONAIS DA EDUCAÇÃO INFANTIL INCLUSIVA (SAEI) ---
{self._obter_diretrizes_institucionais()}

--- INSTRUÇÃO FOCAL PARA ESTE TIPO DE DOCUMENTO ---
{self._obter_instrucao_focal()}

--- CONTRATO DE RESPOSTA ---
Produza os campos do JSON conforme exigido.
Em 'mudancas_sugeridas', forneça de 3 a 5 ações acionáveis e inconfundivelmente ligadas às partes do texto.
Use linguagem simples, própria de quem fala com educadores da primeira infância.

{self._obter_instrucao_json()}

--- MATERIAL A SER ADAPTADO ---
{texto_material}"""


class InfantilAdaptacaoPlanoVivencia(_InfantilAdaptacaoBase):
    # HOT SPOT: foco em rotina, espaço e mediação do plano de vivência
    def _obter_instrucao_focal(self) -> str:
        return (
            "Foque em adaptar a ROTINA, O ESPAÇO, OS MATERIAIS e A MEDIAÇÃO presentes no texto. "
            "Proponha rotina visual (sequência de imagens), tempo flexível, pausas de calma e alternativas de participação. "
            "Ajuste os materiais para apoio sensorial e motor (texturas, tamanhos maiores, apoio de base, objetos sonoros) e preveja CAA quando a fala não bastar. "
            "Se o documento citar observação ou registro, indique como registrar de forma descritiva, sem nota."
        )

    def construir_prompt(
        self, texto_material: str, tipo_documento: TipoDocumento, resumo_laudo: str
    ) -> str:
        return self.montar_prompt(texto_material, resumo_laudo)


class InfantilAdaptacaoAtividade(_InfantilAdaptacaoBase):
    # HOT SPOT: foco na brincadeira e nos materiais concretos
    def _obter_instrucao_focal(self) -> str:
        return (
            "Foque NA BRINCADEIRA E NOS MATERIAIS CONCRETOS. "
            "Sugira mudanças na forma de apresentar a proposta: comandos curtos, demonstração com o corpo, apoio visual e repetição lúdica. "
            "Indique exatamente qual trecho precisa de intervenção (ex: 'Na etapa de pintura, troque o pincel fino por...'). "
            "Mantenha o objetivo lúdico original e não transforme a brincadeira em exercício de escrita."
        )

    def construir_prompt(
        self, texto_material: str, tipo_documento: TipoDocumento, resumo_laudo: str
    ) -> str:
        return self.montar_prompt(texto_material, resumo_laudo)


class InfantilAdaptacaoStrategy(BaseAdaptacaoStrategy):
    """Registro interno do nível: TipoDocumento -> foco de adaptação."""

    def __init__(self, diretrizes: DiretrizesProvider):
        self._plano = InfantilAdaptacaoPlanoVivencia(diretrizes)
        self._atividade = InfantilAdaptacaoAtividade(diretrizes)

    # HOT SPOT: escolhe o foco de adaptação (materiais diversos caem no plano)
    def construir_prompt(
        self, texto_material: str, tipo_documento: TipoDocumento, resumo_laudo: str
    ) -> str:
        estrategia = {
            TipoDocumento.PLANO_DE_AULA: self._plano,
            TipoDocumento.ATIVIDADE: self._atividade,
        }.get(tipo_documento, self._plano)
        return estrategia.construir_prompt(texto_material, tipo_documento, resumo_laudo)


# --- HOT SPOT C: Termômetro de Acessibilidade DUA (Educação Infantil) ---


class InfantilAcessibilidadeRubrica(AcessibilidadeRubricaStrategy):
    # HOT SPOT: régua de acessibilidade DUA da Educação Infantil
    def gerar_prompt_avaliacao(self, texto_material: str) -> str:
        return f"""
Você é um especialista em Educação Infantil, Desenho Universal para a Aprendizagem (DUA) e acessibilidade.
Sua missão é analisar o texto do material fornecido e avaliar o quanto ele acolhe uma criança pequena, sem depender de laudos específicos.

O material analisado pertence à EDUCAÇÃO INFANTIL (creche e pré-escola, 0 a 5 anos).
NUNCA cite Ensino Médio, Ensino Fundamental, escola regular, série, prova, nota ou BNCC das etapas escolares; use a BNCC da Educação Infantil, os Campos de Experiência e a avaliação descritiva.

--- MATERIAL PARA ANÁLISE:
\"\"\"
{texto_material}
\"\"\"

--- CRITÉRIOS DA RÉGUA (EDUCAÇÃO INFANTIL):
1. LUDICIDADE: a proposta é uma brincadeira ou vivência com sentido para a criança? Há convite ao brincar?
2. CLAREZA DA MEDIAÇÃO: o texto diz ao adulto o que falar, demonstrar e fazer? Os comandos são curtos?
3. ADEQUAÇÃO SENSORIAL E MOTORA: som, luz, textura e movimento são considerados? Há alternativa para quem não vê, não ouve ou não manuseia bem?
4. APOIOS CONCRETOS E VISUAIS: há objetos reais, imagens de rotina, pictogramas, CAA ou material tátil?
5. AUSÊNCIA DE EXCESSO DE ABSTRAÇÃO E DE PRESSÃO PRECOCE: o texto evita conteúdo abstrato, cópia longa, prova, nota ou alfabetização formal antecipada?

--- COMO PONTUAR ('score_acessibilidade', 0 a 100):
- 80 a 100: vivência lúdica, mediada passo a passo, com apoios sensoriais/concretos e tempo flexível.
- 60 a 79: boa proposta, mas sem apoio sensorial ou sem orientação clara ao adulto.
- 40 a 59: atividade ainda muito escolarizada, sentada ou dependente de linguagem abstrata.
- 0 a 39: proposta com barreiras fortes (texto longo, abstração, pressão por escrita, nenhum apoio).

--- DIRETRIZES DE RESPOSTA:
1. 'pontos_positivos': destaque de 2 a 4 pontos fortes. Se não houver, retorne ao menos um item dizendo isso (ex.: "Nenhum ponto positivo de acessibilidade relevante identificado").
2. 'pontos_de_melhoria': apresente de 1 a 3 ajustes concretos. Se o material já for excelente, retorne um item dizendo isso.
3. 'sugestao_imediata': uma dica prática que o educador aplica hoje.

--- CONTRATO DE RESPOSTA OBRIGATÓRIO:
Sua resposta DEVE ser um objeto JSON cru (raw JSON).
NÃO use blocos de código Markdown (NUNCA utilize ```json ou ```).
NÃO inclua introdução, saudações, explicações ou texto antes/depois do JSON.

Estrutura exata exigida:
{{
    "score_acessibilidade": 85,
    "pontos_positivos": [
        "Proposta lúdica e concreta",
        "Materiais de fácil acesso"
    ],
    "pontos_de_melhoria": [
        "Falta rotina visual antes da vivência"
    ],
    "sugestao_imediata": "Mostre uma sequência de três imagens da vivência antes de começar."
}}

REGRAS RÍGIDAS DE VALIDAÇÃO:
- O campo 'score_acessibilidade' DEVE ser estritamente um NÚMERO INTEIRO (ex: 85). NUNCA envie porcentagens (85%), strings ("85") ou frações ("85/100").
- As listas 'pontos_positivos' e 'pontos_de_melhoria' devem conter frases do tipo string e NUNCA devem vir como listas vazias [].
"""
