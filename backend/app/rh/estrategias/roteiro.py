# Estratégia ROTEIRO_ENTREVISTA (V2).
#
# Instrumento interno do recrutador: perguntas técnicas e comportamentais
# ancoradas nos gaps do currículo. Não há busca externa nesta análise.

from __future__ import annotations

from app.rh.esquemas import RoteiroEntrevistaInterna
from app.rh.estrategias.base import EstrategiaRH

CONTRATO_ROTEIRO = """{
  "foco_do_roteiro": {"texto": "Quais gaps e pontos do currículo este roteiro investiga", "ancora": {"documento": "título do currículo", "pagina": 1, "trecho": "cópia literal"}},
  "perguntas": [
    {"pergunta": "Pergunta objetiva para a entrevista", "tipo": "TECNICA", "objetivo": "O que a pergunta quer descobrir", "o_que_observar": "Sinais concretos na resposta que o recrutador deve observar", "ancora": {"documento": "título do currículo", "pagina": 1, "trecho": "cópia literal"}},
    {"pergunta": "Pergunta sobre colaboração ou valores", "tipo": "COMPORTAMENTAL", "objetivo": "O que a pergunta quer descobrir", "o_que_observar": "Sinais concretos na resposta", "ancora": {"documento": "título do currículo", "pagina": 1, "trecho": "cópia literal"}}
  ]
}
Devolva entre 6 e 10 perguntas, cobrindo os gaps identificados e os valores culturais da vaga."""


class RoteiroEntrevista(EstrategiaRH):
    nome = "roteiro-entrevista-por-gaps"
    schema_interno = RoteiroEntrevistaInterna
    permite_evidencia_externa = False
    instrucao_focal = (
        "Monte um roteiro de entrevista para o recrutador a partir do currículo e "
        "da vaga acima. O foco são os gaps e as dúvidas que o currículo deixa em "
        "relação aos requisitos obrigatórios, diferenciais e valores culturais.\n"
        "1. foco_do_roteiro: diga, em uma frase, quais pontos do currículo o roteiro "
        "investiga e por quê.\n"
        "2. perguntas: entre 6 e 10, misturando TECNICA (validar profundidade no que "
        "o currículo afirma ou não comprova) e COMPORTAMENTAL (valores culturais e "
        "colaboração). Cada pergunta precisa de: objetivo (o que se quer descobrir) "
        "e o_que_observar (sinais concretos na resposta: evidências, trade-offs, "
        "resultados, postura).\n"
        "3. Cada pergunta deve estar ancorada no trecho do currículo que a motivou, "
        "inclusive quando o gap é a ausência de menção: ancore no trecho mais próximo "
        "que contextualiza a experiência.\n"
        "4. Não emita veredito, nota ou recomendação de contratação. Não pergunte "
        "idade, gênero, estado civil, filhos, religião, etnia, deficiência, endereço "
        "ou origem. Não invente experiências, cursos ou tecnologias.\n"
        "5. Esta análise não gera termos de busca nem links."
    )
    contrato_de_resposta = CONTRATO_ROTEIRO
