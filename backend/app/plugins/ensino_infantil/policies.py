# HOT SPOT E (SAEI Educação Infantil): quem pode editar preferencias_do_aluno.
# A criança não edita as próprias preferências de aprendizagem. A escrita é da
# Coordenação Pedagógica ou do educador responsável pela matrícula.

from app.core.framework.contracts import PreferenciasOwnershipPolicy
from app.models import UserRole


class InfantilPreferenciasPolicy(PreferenciasOwnershipPolicy):
    mensagem_negacao = (
        "Na Educação Infantil, apenas a coordenação pedagógica ou o educador "
        "responsável podem atualizar as preferências da criança."
    )

    # HOT SPOT: permissão de edição das preferências na Educação Infantil
    def pode_editar_preferencias(self, matricula, usuario) -> bool:
        if usuario.role == UserRole.COORDENADOR:
            return True
        return (
            usuario.role == UserRole.PROFESSOR
            and matricula.professor_id == usuario.id
        )
