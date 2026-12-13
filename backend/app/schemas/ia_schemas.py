from pydantic import BaseModel, StrictStr
from typing import List, Optional
from app.models import TipoDocumento

# Payload de Entrada
class TutorAlunoRequest(BaseModel):
    texto_atividade: str
    resumo_laudo: Optional[str] = "Nenhum laudo informado."
    preferencias_aluno: Optional[str] = "Nenhuma preferência específica informada."

# O que a IA da Groq devolve para o FastAPI (Uso Interno)
class IATutorAlunoInternal(BaseModel):
    explicacao_pedagogica: str
    passo_a_passo_resolucao: List[str]
    termos_busca_duckduckgo: List[str]


# Link real devolvido pelo motor de curadoria (search_helper) e enviado ao React
class LinkRecomendado(BaseModel):
    titulo: str
    url: str


# O que o FastAPI devolve para o React (após consultar o DuckDuckGo)
class TutorAlunoResponse(BaseModel):
    explicacao_pedagogica: str
    passo_a_passo_resolucao: List[str]
    links_recomendados: List[LinkRecomendado]


# Payload de Entrada do endpoint de Adaptação Inteligente de Materiais
# (Visão do Professor e do Coordenador)
class AdaptarMaterialRequest(BaseModel):
    texto_material: str
    tipo_documento: TipoDocumento
    resumo_laudo: Optional[str] = "Nenhum laudo informado."


# O que a IA da Groq devolve para o FastAPI (Uso Interno) na adaptação de materiais.
# StrictStr garante que a IA não consiga entregar números ou bools convertidos para string
# (ex.: [1, 2] ou [true]) sem que o Pydantic derrube a resposta com ValidationError.
class IAAdaptacaoInternal(BaseModel):
    mudancas_sugeridas: List[StrictStr]
    justificativa_inclusiva: str
    dicas_de_abordagem: List[StrictStr]


# --- RESUMO DE DOCUMENTOS ---

# É o modelo que valida o JSON bruto retornado pela LLM no resumo
class IAResumoInternal(BaseModel):
    titulo_documento: str
    resumo_geral: str
    pontos_chave: List[str]
    proximos_passos_ou_recomendacoes: str
    termos_busca: List[str] = []
    aviso_ia: str


# Resposta enviada para o usuário no front (após consultar o DuckDuckGo)
class ResumoIAResponse(BaseModel):
    titulo_documento: str
    resumo_geral: str
    pontos_chave: List[str]
    proximos_passos_ou_recomendacoes: str
    links_estudo: List[str] = []
    aviso_ia: str


# --- MATERIAL DE ESTUDO POR ATIVIDADE (HOT SPOT F) ---

# Tópicos que a LLM extrai do enunciado da atividade
class IAMaterialEstudoInternal(BaseModel):
    termo_principal: str
    conceitos_secundarios: List[str] = []
    nivel_dificuldade: str = ""


# Justificativa pedagógica por link real encontrado no DuckDuckGo
class IACuradoriaMaterialInternal(BaseModel):
    orientacao_estudo: str
    motivos: List[str] = []


class MaterialEstudoItem(BaseModel):
    titulo: str
    url: str
    motivo: str


# Resposta enviada ao front: query usada, orientação e cards de material
class MaterialEstudoResponse(BaseModel):
    query_utilizada: str
    orientacao_estudo: str
    materiais: List[MaterialEstudoItem] = []


# --- TERMÔMETRO DE ACESSIBILIDADE ---

# Payload de Entrada
class AvaliarAcessibilidadeRequest(BaseModel):
    texto_material: str


# Saída do Termômetro de Acessibilidade (IA Groq / FastAPI)
class IAAcessibilidadeInternal(BaseModel):
    score_acessibilidade: int
    pontos_positivos: List[StrictStr]
    pontos_de_melhoria: List[StrictStr]
    sugestao_imediata: str
