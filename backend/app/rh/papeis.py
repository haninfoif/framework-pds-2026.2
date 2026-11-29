# Identidade de audiência do RH.
#
# O núcleo só conhece `PapelAcesso`; a tradução do papel declarado pela aplicação
# para a audiência do resultado vive aqui (PF2). O solicitante também é opaco
# para o núcleo: é esta instância que sabe que ele carrega um papel de RH.

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum

from app.framework import AcessoNegadoError, PapelAcesso


class PapelRH(str, Enum):
    RECRUTADOR = "RECRUTADOR"
    CANDIDATO = "CANDIDATO"


PAPEL_RECRUTADOR = PapelAcesso(PapelRH.RECRUTADOR.value)
PAPEL_CANDIDATO = PapelAcesso(PapelRH.CANDIDATO.value)

_PAPEIS = {
    PapelRH.RECRUTADOR.value: PAPEL_RECRUTADOR,
    PapelRH.CANDIDATO.value: PAPEL_CANDIDATO,
}


@dataclass(frozen=True)
class SolicitanteRH:
    """Ator que pede a análise: papel + identificador opaco."""

    identificador: str
    papel: PapelAcesso


def solicitante_rh(papel: PapelRH | str, identificador: str | None = None) -> SolicitanteRH:
    nome = papel.value if isinstance(papel, PapelRH) else str(papel or "").strip().upper()
    papel_acesso = _PAPEIS.get(nome)
    if papel_acesso is None:
        raise AcessoNegadoError(
            f"Papel de RH '{papel}' não reconhecido. Use RECRUTADOR ou CANDIDATO."
        )
    return SolicitanteRH(
        identificador=(identificador or "").strip() or nome.lower(),
        papel=papel_acesso,
    )


def papel_do_solicitante(solicitante) -> PapelAcesso:
    """Converte o solicitante na audiência que ele pode receber."""
    papel = getattr(solicitante, "papel", None)
    if not isinstance(papel, PapelAcesso):
        raise AcessoNegadoError(
            "Solicitante sem papel de RH reconhecido não pode receber resultado de análise."
        )
    return papel
