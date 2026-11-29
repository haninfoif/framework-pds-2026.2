# Estratégia AUDITORIA_FIT (V2).
#
# Compara o currículo com requisitos obrigatórios, diferenciais e valores
# culturais. A IA emite termos de busca (F6); nunca URLs (PF4).

from __future__ import annotations

from app.rh.esquemas import AuditoriaFitInterna
from app.rh.estrategias.base import EstrategiaRH

CONTRATO_AUDITORIA_FIT = """{
  "resumo_executivo": {"texto": "Leitura objetiva da aderência do currículo à vaga", "ancora": {"documento": "título do currículo", "pagina": 1, "trecho": "cópia literal"}},
  "score_tecnico": 0,
  "score_cultural": 0,
  "pontos_fortes": [
    {"texto": "Competência ou entrega comprovada no currículo", "ancora": {"documento": "título do currículo", "pagina": 1, "trecho": "cópia literal"}}
  ],
  "gaps_identificados": [
    {"descricao": "Requisito obrigatório que não aparece no currículo", "recomendacao": "Como o recrutador pode verificar ou desenvolver esse ponto", "severidade": "ELIMINATORIO", "ancora": {"documento": "título do currículo", "pagina": 1, "trecho": "cópia literal"}}
  ],
  "sinais_de_risco": [
    {"texto": "Inconsistência factual observável no currículo", "ancora": {"documento": "título do currículo", "pagina": 1, "trecho": "cópia literal"}}
  ],
  "termos_busca": ["GitHub nome sobrenome", "Projeto citado empresa"]
}
O JSON devolvido deve conter OBRIGATORIAMENTE todas as 7 chaves raiz: "resumo_executivo", "score_tecnico", "score_cultural", "pontos_fortes", "gaps_identificados", "sinais_de_risco" e "termos_busca". Nunca omita uma chave: quando não houver itens, devolva a lista vazia [] em "gaps_identificados", "sinais_de_risco" ou "termos_busca". Devolva no mínimo um item em "pontos_fortes". De 2 a 4 "termos_busca", sem URLs.
Cada item de "gaps_identificados" deve conter OBRIGATORIAMENTE as 4 chaves: "descricao", "recomendacao", "severidade" e "ancora". Nunca omita "recomendacao": escreva sempre uma frase objetiva de como o recrutador pode verificar ou desenvolver o ponto; "severidade" deve ser exatamente ELIMINATORIO, RELEVANTE ou DESEJAVEL; "ancora" deve trazer "documento", "pagina" e "trecho"."""


class AuditoriaFit(EstrategiaRH):
    nome = "auditoria-fit-tecnico-cultural"
    schema_interno = AuditoriaFitInterna
    permite_evidencia_externa = True
    instrucao_focal = (
        "Audite o currículo acima contra a vaga descrita. O seu objetivo é medir "
        "aderência técnica e cultural com evidência, não decidir contratação.\n"
        "1. score_tecnico (0-100): cobertura e profundidade das tecnologias, "
        "responsabilidades e entregas COMPROVADAS no currículo frente aos requisitos "
        "obrigatórios e diferenciais da vaga. Requisito obrigatório sem qualquer "
        "menção no currículo é gap ELIMINATORIO; menção parcial é RELEVANTE; "
        "diferencial ausente é DESEJAVEL.\n"
        "2. score_cultural (0-100): aderência aos valores culturais declarados, "
        "sustentada por comportamentos, colaboração ou resultados descritos no "
        "currículo. Não pontue simpatia, estilo pessoal ou afinidade subjetiva.\n"
        "3. pontos_fortes: competências e entregas com o trecho que as comprova.\n"
        "4. gaps_identificados: o que falta para a vaga, com recomendacao de como "
        "verificar ou desenvolver. Quando um requisito da vaga não aparecer no "
        "currículo, a ancora deve citar LITERALMENTE o trecho mais próximo do "
        "currículo que contextualiza a experiência ou a formação do candidato "
        "(por exemplo, o cabeçalho de uma seção de experiências ou a linha de uma "
        "experiência correlata). Nunca escreva 'não mencionado', 'ausente' nem "
        "qualquer texto inventado no campo trecho: ele é cópia literal do "
        "currículo e precisa existir nele. Nunca trate lacuna pessoal, tempo de "
        "carreira ou ausência de informação como gap técnico.\n"
        "5. sinais_de_risco: apenas inconsistências factuais observáveis "
        "(senioridade alegada sem evidência, escopo incompatível). Sobre cronologia, "
        "'Atualmente' ou 'Atual' significa a data de referência informada no início "
        "do prompt, e período em aberto é normal: só aponte inconsistência temporal "
        "se houver data posterior à data de referência, sobreposição impossível ou "
        "ordem cronológica impossível. Nada sobre características pessoais.\n"
        "6. resumo_executivo: leitura direta da aderência, sem veredito de contratação.\n"
        "7. termos_busca: 2 a 4 termos curtos para localizar portfólio público, "
        "perfil no GitHub ou referências das empresas/projetos citados. Escreva "
        "apenas os termos, sem URLs, sem 'http', sem 'www'.\n"
        "É proibido inferir ou citar idade, gênero, estado civil, filhos, religião, "
        "etnia, deficiência, endereço ou origem. É proibido inventar empresas, "
        "cursos, tecnologias ou experiências que não constem no currículo."
    )
    contrato_de_resposta = CONTRATO_AUDITORIA_FIT
