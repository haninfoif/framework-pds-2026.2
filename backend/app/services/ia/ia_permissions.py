# Autorização dos recursos de IA (tutoria, adaptação de materiais e Termômetro DUA).
#
# Padrão Policy, espelhando a DocumentoPolicy: o IAService apenas orquestra os
# casos de uso; quem decide se o usuário pode entrar em cada fluxo é esta classe,
# construída a partir das FlagsNivel do plugin ativo.

from app.core.exceptions import PermissaoNegadaError
from app.core.framework.config import FlagsNivel
from app.models import UserRole, Usuario

# Perfis que podem usar a tutoria quando o nível não a restringe ao aluno.
PAPEIS_COM_TUTORIA = (UserRole.ALUNO, UserRole.PROFESSOR, UserRole.COORDENADOR)


class IAPolicy:
    """HOT SPOT A (flags): centraliza quem pode acessar cada recurso de IA."""

    def __init__(self, flags: FlagsNivel):
        self.flags = flags

    # FROZEN SPOT: quem pode pedir tutoria é decidido pela flag do plugin, não pelo núcleo.
    def exigir_acesso_tutoria(self, usuario_logado: Usuario) -> None:
        if self.flags.tutor_exclusivo_aluno:
            if usuario_logado.role != UserRole.ALUNO:
                raise PermissaoNegadaError(
                    "O Tutor de Estudos Personalizado é um recurso exclusivo para estudantes."
                )
        elif usuario_logado.role not in PAPEIS_COM_TUTORIA:
            raise PermissaoNegadaError(
                "Seu perfil não tem acesso ao Tutor de Estudos Personalizado."
            )

    # FROZEN SPOT: a curadoria de material de estudo é um recurso do estudante.
    @staticmethod
    def exigir_acesso_material_estudo(usuario_logado: Usuario) -> None:
        if usuario_logado.role != UserRole.ALUNO:
            raise PermissaoNegadaError(
                "A busca de material de estudo é um recurso exclusivo para estudantes."
            )

    # FROZEN SPOT: a adaptação é um guia de mediação, sempre de quem ensina.
    @staticmethod
    def exigir_acesso_adaptacao(usuario_logado: Usuario) -> None:
        if usuario_logado.role not in (UserRole.PROFESSOR, UserRole.COORDENADOR):
            raise PermissaoNegadaError(
                "A adaptação de materiais é exclusiva para professores e coordenadores."
            )

    # FROZEN SPOT: o Termômetro DUA também é uma ferramenta de docência/coordenação.
    @staticmethod
    def exigir_acesso_acessibilidade(usuario_logado: Usuario) -> None:
        if usuario_logado.role not in (UserRole.PROFESSOR, UserRole.COORDENADOR):
            raise PermissaoNegadaError(
                "A avaliação de acessibilidade é exclusiva para professores e coordenadores."
            )
