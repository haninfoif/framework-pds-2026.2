# Contratos do framework SAEI (Hot Spots).
#
# Este módulo contém APENAS as interfaces abstratas (ABCs) dos pontos de extensão.
# O núcleo (services, repositories, routers) chama estas interfaces e NUNCA
# conhece a implementação concreta: cada plugin de nível de ensino (Ensino Médio,
# Infantil, Superior...) fornece a sua implementação.
#
# Estruturas de dados (Vocabulario, FlagsNivel, NivelEnsinoConfig) ficam em
# app.core.framework.config; implementações padrão e o agregador NivelEnsinoPlugin
# ficam em app.core.framework.providers.
#
# "Não nos ligue, nós ligamos para você": o fluxo é sempre do framework para o
# plugin, nos pontos exatos definidos pelos Template Methods dos services.

from abc import ABC, abstractmethod

from app.models import TipoDocumento


# --- HOT SPOT B: engenharia de prompt e tom pedagógico ---


class BaseTutorStrategy(ABC):
    """HOT SPOT B: persona e profundidade cognitiva da tutoria de estudos."""

    @abstractmethod
    def construir_prompt(
        self,
        texto_atividade: str,
        resumo_laudo: str,
        preferencias: str,
    ) -> str:
        ...


class BaseAdaptacaoStrategy(ABC):
    """HOT SPOT B: diretrizes de adaptação de material (plano de aula/atividade)."""

    @abstractmethod
    def construir_prompt(
        self,
        texto_material: str,
        tipo_documento: TipoDocumento,
        resumo_laudo: str,
    ) -> str:
        ...


class BaseResumoStrategy(ABC):
    """HOT SPOT B: instruções de sumarização por tipo de documento."""

    @abstractmethod
    def construir_prompt(self, texto_extraido: str, tipo_documento: TipoDocumento) -> str:
        ...


# --- HOT SPOT C: régua do Termômetro DUA ---


class AcessibilidadeRubricaStrategy(ABC):
    """HOT SPOT C: critérios e pesos da avaliação de acessibilidade (0 a 100)."""

    @abstractmethod
    def gerar_prompt_avaliacao(self, texto_material: str) -> str:
        ...


# --- HOT SPOT D: curadoria de links na web ---


class SearchQueryRefinerStrategy(ABC):
    """HOT SPOT D: filtros/modificadores aplicados aos termos antes da busca web."""

    @abstractmethod
    def refinar_termos(self, termos: list[str], contexto: str) -> list[str]:
        ...


# --- HOT SPOT E: permissão de edição das preferências do aluno ---


class PreferenciasOwnershipPolicy(ABC):
    """HOT SPOT E: quem pode escrever em ``preferencias_do_aluno``.

    É a única fonte de verdade da autorização de edição: o MatriculaService não
    consulta flags antes de chamar a policy.
    """

    mensagem_negacao: str = "Você não tem permissão para editar estas preferências."

    @abstractmethod
    def pode_editar_preferencias(self, matricula, usuario) -> bool:
        ...


# --- Provedor de diretrizes institucionais (substitui o JSON estático) ---


class DiretrizesProvider(ABC):
    """Fonte das diretrizes normativas carregadas nos prompts de adaptação."""

    @abstractmethod
    def obter_diretrizes(self) -> dict[str, str]:
        ...
