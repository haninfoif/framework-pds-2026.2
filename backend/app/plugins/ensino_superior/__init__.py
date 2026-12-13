# Plugin do SAEI Ensino Superior (Universidades / Institutos Federais).

from pathlib import Path

from app.core.framework.config import (
    FlagsNivel,
    NivelEnsinoConfig,
    Vocabulario,
)
from app.core.framework.providers import (
    JSONDiretrizesProvider,
    NivelEnsinoPlugin,
)
from app.plugins.ensino_superior.policies import SuperiorPreferenciasPolicy
from app.plugins.ensino_superior.prompts import (
    SuperiorAcessibilidadeRubrica,
    SuperiorAdaptacaoStrategy,
    SuperiorResumoStrategy,
    SuperiorTutorStrategy,
)
from app.plugins.ensino_superior.search import (
    SuperiorMaterialEstudoStrategy,
    SuperiorSearchRefiner,
)

DIRETORIZES_JSON = Path(__file__).resolve().parent / "diretrizes.json"


class SuperiorConfig(NivelEnsinoConfig):
    """HOT SPOT A: vocabulário, papéis e flags do Ensino Superior."""

    @property
    def slug(self) -> str:
        return "ENSINO_SUPERIOR"

    @property
    def nome(self) -> str:
        return "Ensino Superior"

    @property
    def vocabulario(self) -> Vocabulario:
        return Vocabulario(
            nivel="Ensino Superior",
            aluno="Discente",
            professor="Docente",
            coordenador="Núcleo de Acessibilidade (NAI)",
            disciplina="Componente Curricular",
            vinculo="Matrícula",
            documento="Material Acadêmico",
        )

    @property
    def tema(self) -> str:
        return "indigo"

    @property
    def flags(self) -> FlagsNivel:
        return FlagsNivel(
            tutor_exclusivo_aluno=True,
            preferencias_editaveis_pelo_aluno=True,
            exige_laudo_para_tutoria=False,
        )


SUPERIOR_DIRETRIZES_PROVIDER = JSONDiretrizesProvider(DIRETORIZES_JSON)

ENSINO_SUPERIOR_PLUGIN = NivelEnsinoPlugin(
    config=SuperiorConfig(),
    resumo_strategy=SuperiorResumoStrategy(),
    tutor_strategy=SuperiorTutorStrategy(),
    adaptacao_strategy=SuperiorAdaptacaoStrategy(SUPERIOR_DIRETRIZES_PROVIDER),
    acessibilidade_rubrica=SuperiorAcessibilidadeRubrica(),
    search_refiner=SuperiorSearchRefiner(),
    material_estudo_strategy=SuperiorMaterialEstudoStrategy(),
    preferencias_policy=SuperiorPreferenciasPolicy(),
    diretrizes=SUPERIOR_DIRETRIZES_PROVIDER,
)