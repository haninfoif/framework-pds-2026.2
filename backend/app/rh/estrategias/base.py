# Base das estratégias do RH (V2).
#
# O prompt é montado a partir do pacote de três fontes: currículo-alvo, registro
# da vaga/candidatura (com a descrição da vaga como documento de contexto) e base
# de diretrizes de recrutamento. É esse consumo que o núcleo verifica no boot.

from __future__ import annotations

import json
from datetime import date

from app.framework import PacoteAnalise, Prompt
from app.framework.estrategias import BaseEstrategia

BLOCO_ANCORAGEM = """--- ANCORAGEM OBRIGATÓRIA (verificada automaticamente pelo sistema) ---
Todo campo ancorado é um objeto com "texto" (a afirmação) e "ancora".
A âncora tem sempre esta forma:
  {"documento": "<título exato do documento citado>", "pagina": <inteiro do marcador [p. N]>, "trecho": "<cópia LITERAL do original>"}
Regras:
1. O "trecho" é conferido contra o currículo original: copie sem parafrasear, sem traduzir e sem corrigir.
   Nunca inclua marcadores de tópico ("•", "-", "*", "▪") nem quebras de linha inventadas no início ou no meio do "trecho".
   Copie apenas o texto contínuo, exatamente como aparece dentro do marcador [p. N].
2. Item cuja âncora não exista no texto invalida a resposta inteira.
3. A âncora de toda afirmação sobre a pessoa deve vir do CURRÍCULO, nunca da descrição da vaga.
4. Não escreva URLs, links nem endereços de sites. Se precisar de validação externa, use apenas a lista de termos de busca."""


class EstrategiaRH(BaseEstrategia):
    """Monta o prompt comum; a filha define foco e contrato de resposta."""

    papel_no_prompt = (
        "especialista em recrutamento técnico e avaliação de fit cultural, "
        "com prática em processos seletivos inclusivos e livres de viés"
    )
    instrucao_focal = ""
    contrato_de_resposta = ""

    def construir(self, pacote: PacoteAnalise) -> Prompt:
        return Prompt(texto=self._montar(pacote), formato="json_object")

    def _montar(self, pacote: PacoteAnalise) -> str:
        rotulo_diretrizes = getattr(pacote.diretrizes, "rotulo", "diretrizes do domínio")
        ancoragem = (
            BLOCO_ANCORAGEM
            + f'\n5. O campo "documento" deve ser exatamente: "{pacote.alvo.rotulo}".'
        )
        partes = [
            f"Você é {self.papel_no_prompt}.",
            f"Data de referência da análise (hoje): {date.today().strftime('%d/%m/%Y')}.",
            "--- REGRAS DO DOMÍNIO (não negociáveis) ---\n" + self._regras(pacote),
            f"--- BASE DE DIRETRIZES DE RECRUTAMENTO: {rotulo_diretrizes} ---\n"
            + pacote.diretrizes.para_prompt(),
            "--- VAGA / CANDIDATURA (registro do contexto) ---\n" + self._registro(pacote),
            "--- DESCRIÇÃO DA VAGA (documento de contexto) ---\n"
            + self._documentos_de_contexto(pacote),
            "--- DOCUMENTO PRINCIPAL: CURRÍCULO (origem das âncoras) ---\n"
            + pacote.alvo.texto_ancoravel(),
            "--- INSTRUÇÃO FOCAL ---\n" + self.instrucao_focal,
            ancoragem,
            "--- CONTRATO DE RESPOSTA (JSON puro, sem markdown) ---\n"
            + self.contrato_de_resposta,
        ]
        return "\n\n".join(partes)

    def _regras(self, pacote: PacoteAnalise) -> str:
        if not pacote.guardrails:
            return "Nenhuma regra adicional para este par (análise, destinatário)."
        return "\n".join(f"- {regra.enunciado}" for regra in pacote.guardrails)

    def _registro(self, pacote: PacoteAnalise) -> str:
        registro = {
            chave: valor
            for chave, valor in pacote.contexto.registro.items()
            # `vinculo` e `candidato_id` são controle de acesso, não conteúdo de análise.
            if chave not in {"vinculo", "candidato_id"} and valor not in (None, "", [], {})
        }
        if not registro:
            registro = {"vaga": "não informada"}
        return json.dumps(registro, ensure_ascii=False, default=str)

    def _documentos_de_contexto(self, pacote: PacoteAnalise) -> str:
        if not pacote.documentos_de_contexto:
            return "Nenhuma descrição de vaga anexada."
        return "\n\n".join(
            f"[{documento.rotulo}]\n{documento.texto_completo}"
            for documento in pacote.documentos_de_contexto
        )
