# Orquestra TODOS os fluxos de IA da aplicação: resumo de documentos, tutoria de
# estudos, adaptação de materiais e Termômetro DUA. Routers e DocumentoService
# apenas delegam para cá, então a sequência
# [POLICY] -> [HOT SPOT] -> [FROZEN] -> [HOT SPOT] -> [FROZEN] existe em um único lugar.
#
# Divisão de responsabilidades:
#   IAPolicy (services/ia/ia_permissions.py) -> autorização de acesso;
#   IAService (este módulo)                  -> orquestração dos casos de uso;
#   NivelEnsinoPlugin                        -> prompt, rubrica e refino de busca.
#
# FROZEN SPOT: a ordem dos passos é do framework.
# HOT SPOT: persona, diretrizes, rubrica e refino vêm do NivelEnsinoPlugin.

from app.core.exceptions import ConteudoInvalidoError, ServicoIAIndisponivelError
from app.core.framework.providers import NivelEnsinoPlugin
from app.core.utils.search_helper import buscar_links_detalhados, buscar_links_por_termos
from app.models import TipoDocumento, Usuario
from app.schemas.ia_schemas import (
    IAAcessibilidadeInternal,
    IAAdaptacaoInternal,
    IAResumoInternal,
    IATutorAlunoInternal,
    ResumoIAResponse,
    TutorAlunoResponse,
)
from app.services.ia.ia_permissions import IAPolicy
from app.services.ports import LLMClientProtocol


class IAService:
    def __init__(
        self,
        ia_client: LLMClientProtocol,
        plugin: NivelEnsinoPlugin,
        policy: IAPolicy,
    ):
        self.ia_client = ia_client
        self.plugin = plugin
        # Autorização isolada em uma Policy (mesmo padrão da DocumentoPolicy)
        self.policy = policy

    # FROZEN SPOT: normaliza textos opcionais que entram nos prompts.
    @staticmethod
    def _texto_ou_padrao(valor: str | None, padrao: str) -> str:
        return (valor or "").strip() or padrao

    # FROZEN SPOT: executa na IA com failover automático de chaves.
    def _executar_ia(self, prompt: str, schema, max_tokens: int | None = None):
        try:
            return self.ia_client.executar_estruturado(prompt, schema, max_tokens=max_tokens)
        except Exception as e:
            raise ServicoIAIndisponivelError(f"Falha ao gerar a resposta com a IA: {str(e)}")

    # --- 1. RESUMO DE DOCUMENTO ---
    # FROZEN SPOT: o texto já vem extraído; o plugin define as instruções por tipo.
    def executar_resumo(
        self,
        texto_extraido: str,
        tipo_documento: TipoDocumento,
    ) -> ResumoIAResponse:
        # [HOT SPOT] Instruções de resumo do nível de ensino (laudo, plano de aula, atividade...)
        prompt = self.plugin.resumo_strategy.construir_prompt(texto_extraido, tipo_documento)

        # [FROZEN] Executa na IA com failover automático de chaves e valida o JSON
        dados_ia = self._executar_ia(prompt, IAResumoInternal)

        # Se a IA sugeriu termos de estudo, faz buscas reais
        termos = dados_ia.termos_busca
        links_reais = buscar_links_por_termos(termos) if termos else []

        # Monta a resposta para o front-end
        return ResumoIAResponse(
            titulo_documento=dados_ia.titulo_documento,
            resumo_geral=dados_ia.resumo_geral,
            pontos_chave=dados_ia.pontos_chave,
            proximos_passos_ou_recomendacoes=dados_ia.proximos_passos_ou_recomendacoes,
            links_estudo=links_reais,
            aviso_ia=dados_ia.aviso_ia,
        )

    # --- 2. TUTOR DE ESTUDOS PERSONALIZADO ---
    # FROZEN SPOT: Template Method da tutoria (trava -> prompt -> IA -> refino -> busca).
    def executar_tutoria(
        self,
        texto_atividade: str,
        usuario_logado: Usuario,
        resumo_laudo: str | None = None,
        preferencias: str | None = None,
        mensagem_laudo_ausente: str = "Nenhum laudo informado.",
        mensagem_preferencias_ausente: str = "Nenhuma preferência informada.",
    ) -> TutorAlunoResponse:
        # [POLICY] Trava de acesso definida pelas flags do nível de ensino
        self.policy.exigir_acesso_tutoria(usuario_logado)

        # [FROZEN] Flag do plugin: níveis que exigem laudo não geram tutoria sem ele
        laudo_informado = (resumo_laudo or "").strip()
        if not laudo_informado and self.plugin.config.flags.exige_laudo_para_tutoria:
            raise ConteudoInvalidoError(
                "A tutoria de estudos deste nível de ensino exige um laudo médico anexado."
            )

        resumo_laudo = laudo_informado or mensagem_laudo_ausente
        preferencias = self._texto_ou_padrao(preferencias, mensagem_preferencias_ausente)

        # [HOT SPOT] O nível de ensino constrói a persona/lógica do prompt de tutoria
        prompt = self.plugin.tutor_strategy.construir_prompt(
            texto_atividade=texto_atividade,
            resumo_laudo=resumo_laudo,
            preferencias=preferencias,
        )

        # [FROZEN] Executa na IA com failover automático de chaves
        dados_ia = self._executar_ia(prompt, IATutorAlunoInternal)

        # [HOT SPOT] Refina os termos de busca conforme a faixa etária/nível de ensino
        termos_refinados = self.plugin.search_refiner.refinar_termos(
            termos=dados_ia.termos_busca_duckduckgo,
            contexto=f"{resumo_laudo} {preferencias}",
        )

        # [FROZEN] Busca links reais na web e devolve o contrato padrão
        links_reais = buscar_links_detalhados(termos_refinados)

        return TutorAlunoResponse(
            explicacao_pedagogica=dados_ia.explicacao_pedagogica,
            passo_a_passo_resolucao=dados_ia.passo_a_passo_resolucao,
            links_recomendados=links_reais,
        )

    # --- 3. ADAPTAÇÃO INTELIGENTE DE MATERIAIS ---
    # FROZEN SPOT: permissão, prompt do plugin e chamada estruturada à IA.
    def executar_adaptacao(
        self,
        texto_material: str,
        tipo_documento: TipoDocumento,
        usuario_logado: Usuario,
        resumo_laudo: str | None = None,
        mensagem_laudo_ausente: str = "Nenhum laudo informado.",
    ) -> IAAdaptacaoInternal:
        # [POLICY] Apenas professores e coordenadores
        self.policy.exigir_acesso_adaptacao(usuario_logado)

        # [HOT SPOT] Instruções/diretrizes institucionais do nível de ensino
        prompt = self.plugin.adaptacao_strategy.construir_prompt(
            texto_material=texto_material,
            tipo_documento=tipo_documento,
            resumo_laudo=self._texto_ou_padrao(resumo_laudo, mensagem_laudo_ausente),
        )

        # [FROZEN] Executa na IA com failover automático de chaves
        return self._executar_ia(prompt, IAAdaptacaoInternal)

    # --- 4. TERMÔMETRO DE ACESSIBILIDADE DUA ---
    # FROZEN SPOT: permissão, rubrica do plugin e chamada estruturada à IA.
    def executar_avaliacao_acessibilidade(
        self,
        texto_material: str,
        usuario_logado: Usuario,
    ) -> IAAcessibilidadeInternal:
        # [POLICY] Permissão restrita a professor e coordenador
        self.policy.exigir_acesso_acessibilidade(usuario_logado)

        # [HOT SPOT] A rubrica do nível de ensino define os pesos e critérios do termômetro
        prompt = self.plugin.acessibilidade_rubrica.gerar_prompt_avaliacao(texto_material)

        # [FROZEN] Executa na IA com failover e valida o schema
        return self._executar_ia(prompt, IAAcessibilidadeInternal, max_tokens=500)
