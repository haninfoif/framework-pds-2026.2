# Plugin do SAEI Educação Infantil (creches e pré-escolas).
#
# Cada classe abaixo é um Hot Spot: o framework só conhece os contratos de
# app.core.framework.contracts e chama estes objetos nos pontos de extensão
# dos services. Nenhum router, service ou repositório é alterado.

from pathlib import Path

from app.core.framework.config import FlagsNivel, NivelEnsinoConfig, Vocabulario
from app.core.framework.providers import JSONDiretrizesProvider, NivelEnsinoPlugin
from app.plugins.ensino_infantil.policies import InfantilPreferenciasPolicy
from app.plugins.ensino_infantil.prompts import (
    InfantilAcessibilidadeRubrica,
    InfantilAdaptacaoStrategy,
    InfantilResumoStrategy,
    InfantilTutorStrategy,
)
from app.plugins.ensino_infantil.search import (
    InfantilMaterialEstudoStrategy,
    InfantilSearchRefiner,
)

DIRETORIZES_JSON = Path(__file__).resolve().parent / "diretrizes.json"


class InfantilConfig(NivelEnsinoConfig):
    """HOT SPOT A: vocabulário, papéis e flags da Educação Infantil."""

    @property
    def slug(self) -> str:
        return "ENSINO_INFANTIL"

    @property
    def nome(self) -> str:
        return "Educação Infantil"

    @property
    def vocabulario(self) -> Vocabulario:
        return Vocabulario(
            nivel="Educação Infantil",
            aluno="Criança",
            professor="Educador",
            coordenador="Coordenação Pedagógica",
            disciplina="Campo de Experiência",
            vinculo="Matrícula",
            documento="Material Lúdico",
        )

    @property
    def tema(self) -> str:
        return "emerald"

    @property
    def flags(self) -> FlagsNivel:
        return FlagsNivel(
            # O educador e a coordenação também acionam o guia de mediação lúdica.
            tutor_exclusivo_aluno=False,
            # A criança não edita as próprias preferências.
            preferencias_editaveis_pelo_aluno=False,
            exige_laudo_para_tutoria=False,
        )


# Base normativa (BNCC da Educação Infantil / LBI / estimulação precoce).
INFANTIL_DIRETRIZES_PROVIDER = JSONDiretrizesProvider(DIRETORIZES_JSON)

ENSINO_INFANTIL_PLUGIN = NivelEnsinoPlugin(
    config=InfantilConfig(),
    resumo_strategy=InfantilResumoStrategy(),
    tutor_strategy=InfantilTutorStrategy(),
    adaptacao_strategy=InfantilAdaptacaoStrategy(INFANTIL_DIRETRIZES_PROVIDER),
    acessibilidade_rubrica=InfantilAcessibilidadeRubrica(),
    search_refiner=InfantilSearchRefiner(),
    material_estudo_strategy=InfantilMaterialEstudoStrategy(),
    preferencias_policy=InfantilPreferenciasPolicy(),
    diretrizes=INFANTIL_DIRETRIZES_PROVIDER,
)
