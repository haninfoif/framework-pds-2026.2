# HOT SPOT E (SAEI Ensino Superior): permissão de edição de preferências.

from app.core.framework.contracts import PreferenciasOwnershipPolicy
from app.models import UserRole


class SuperiorPreferenciasPolicy(PreferenciasOwnershipPolicy):
    mensagem_negacao = "Apenas o discente titular desta matrícula pode alterar suas preferências de estudo."

    def pode_editar_preferencias(self, matricula, usuario) -> bool:
        return (
            usuario.role == UserRole.ALUNO
            and matricula.aluno_id == usuario.id
        )