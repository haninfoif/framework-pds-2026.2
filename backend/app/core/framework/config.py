# Estruturas de configuração (manifesto) do framework SAEI.
#
# Este módulo reúne os dados que descrevem a identidade institucional de um nível
# de ensino: vocabulário, flags comportamentais e o manifesto entregue ao front.
# Todas as estruturas são imutáveis (``frozen=True``) para que nenhum service ou
# rota altere acidentalmente o estado ativo do plugin em tempo de execução.

from abc import ABC, abstractmethod
from dataclasses import asdict, dataclass
from typing import Any


# --- HOT SPOT A: identidade institucional (vocabulário, papéis e flags) ---


@dataclass(frozen=True)
class Vocabulario:
    """Nomes que a instância do framework usa para as entidades do domínio."""

    nivel: str          # ex.: "Ensino Médio"
    aluno: str          # ex.: "Estudante" / "Criança" / "Discente"
    professor: str      # ex.: "Professor" / "Docente"
    coordenador: str    # ex.: "Coordenação" / "Núcleo de Acessibilidade (NAI)"
    disciplina: str     # ex.: "Disciplina" / "Campo de Experiência" / "Componente Curricular"
    vinculo: str        # ex.: "Matrícula" / "Vínculo"
    documento: str      # ex.: "Documento" / "Material"


@dataclass(frozen=True)
class FlagsNivel:
    """Comportamentos ligados/desligados por nível de ensino (expostos ao front).

    São metadados de UI: o front usa ``tutor_exclusivo_aluno`` e
    ``preferencias_editaveis_pelo_aluno`` para exibir ou esconder recursos. A
    decisão de autorização em si é sempre das policies (IAPolicy e
    PreferenciasOwnershipPolicy), nunca desta flag.
    """

    tutor_exclusivo_aluno: bool = True
    preferencias_editaveis_pelo_aluno: bool = True
    exige_laudo_para_tutoria: bool = False


class NivelEnsinoConfig(ABC):
    """HOT SPOT A: identidade institucional e base de conhecimento do nível."""

    @property
    @abstractmethod
    def slug(self) -> str:
        """Identificador usado em SAEI_PLUGIN (ex.: 'ENSINO_MEDIO')."""

    @property
    @abstractmethod
    def nome(self) -> str:
        """Nome legível do nível de ensino."""

    @property
    @abstractmethod
    def vocabulario(self) -> Vocabulario:
        ...

    @property
    def flags(self) -> FlagsNivel:
        return FlagsNivel()

    @property
    def tema(self) -> str:
        """Tema visual do front (classe do dicionário TEMAS). Padrão: azul."""
        return "blue"

    # FROZEN SPOT: o formato do manifesto entregue ao front-end é do framework;
    # o plugin só preenche o conteúdo (vocabulário, flags e tema).
    def manifesto(self) -> dict[str, Any]:
        return {
            "slug": self.slug,
            "nome": self.nome,
            "vocabulario": asdict(self.vocabulario),
            "flags": asdict(self.flags),
            "tema": self.tema,
        }
