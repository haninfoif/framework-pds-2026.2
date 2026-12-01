# Exceções de domínio do RH.
#
# São os únicos erros "de aplicação" que a auditoria de currículos produz: o
# resto vem do núcleo (`framework.erros`). Não há usuário nem sessão aqui, então
# a lista é curta de propósito.

class RecursoNaoEncontradoError(Exception):
    """Vaga inexistente no catálogo, documento ou recurso pedido e não achado."""
