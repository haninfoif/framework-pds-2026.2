# Catálogo de análises do RH (V2). A chave é o que a rota pede ao núcleo.

from app.framework import TipoAnalise

ANALISE_AUDITORIA_FIT = TipoAnalise("AUDITORIA_FIT")
ANALISE_ROTEIRO_ENTREVISTA = TipoAnalise("ROTEIRO_ENTREVISTA")

# Tipo de documento do alvo: o currículo. O fallback "*" do registro de
# estratégias cobre qualquer variação de origem (PDF, texto colado).
TIPO_DOCUMENTO_CURRICULO = "CURRICULO"
