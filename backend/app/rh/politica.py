# V3 no RH: quem pode pedir cada análise e qual audiência cada um recebe.
#
# Esta é a única implementação da regra. O portão do núcleo pergunta antes de ler
# o currículo, então a recusa de um candidato ao roteiro de entrevista não chega
# a consumir o documento nem a IA.

from __future__ import annotations

from typing import Any

from app.framework import Acao, AcessoNegadoError, Contexto
from app.rh.analises import ANALISE_AUDITORIA_FIT, ANALISE_ROTEIRO_ENTREVISTA
from app.rh.papeis import PAPEL_CANDIDATO, PAPEL_RECRUTADOR, papel_do_solicitante

ANALISES_POR_PAPEL: dict[str, set[str]] = {
    # O candidato pede a própria leitura de aderência; o recrutador pede a
    # auditoria completa do currículo contra a vaga.
    ANALISE_AUDITORIA_FIT.chave: {PAPEL_RECRUTADOR.nome, PAPEL_CANDIDATO.nome},
    # Roteiro de entrevista é instrumento interno do recrutador.
    ANALISE_ROTEIRO_ENTREVISTA.chave: {PAPEL_RECRUTADOR.nome},
}


class PoliticaRH:
    def autorizar(self, solicitante: Any, contexto: Contexto, acao: Acao) -> bool:
        try:
            papel = papel_do_solicitante(solicitante)
        except AcessoNegadoError:
            return False

        if acao.nome == "analisar":
            papeis = ANALISES_POR_PAPEL.get(acao.parametro or "")
            if not papeis or papel.nome not in papeis:
                return False
            return self._vinculo_permitido(papel.nome, solicitante, contexto)

        if acao.nome == "projetar":
            # Cada solicitante só recebe a projeção do próprio papel: o candidato
            # não tem como pedir a visão do recrutador.
            if papel.nome != acao.parametro:
                return False
            return self._vinculo_permitido(papel.nome, solicitante, contexto)

        return False

    def _vinculo_permitido(self, papel: str, solicitante: Any, contexto: Contexto) -> bool:
        registro = contexto.registro
        if not registro.get("vinculo", False):
            # Vaga digitada na tela: não existe cadastro para conferir; a
            # checagem de papel acima já decidiu.
            return True
        if papel == PAPEL_CANDIDATO.nome:
            dono = registro.get("candidato_id")
            if dono and str(dono) != str(getattr(solicitante, "identificador", "")):
                return False
        return True
