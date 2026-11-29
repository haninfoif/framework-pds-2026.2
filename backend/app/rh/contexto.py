# V1 no RH: o que ancora o currículo é uma vaga/candidatura.
#
# Dois caminhos, como no SAEI:
#   - VAGA: vaga cadastrada/selecionada no catálogo (`data/vagas_rh.json`);
#   - LIVRE: descrição digitada na tela junto com o currículo.
#
# A descrição da vaga entra também como documento de contexto do pacote: é o que
# permite ao modelo comparar requisitos e valores culturais sem confiar apenas no
# registro plano. O carregamento acontece só depois do portão (PF2).

from __future__ import annotations

from app.core.exceptions import RecursoNaoEncontradoError
from app.framework import (
    Contexto,
    ContextoRef,
    DocumentoNormalizado,
    EntradaInvalidaError,
    TrechoDocumento,
)
from app.rh.vagas import Vaga, obter_vagas

TIPO_CONTEXTO_VAGA = "VAGA"
TIPO_CONTEXTO_LIVRE = "LIVRE"
TIPO_DOCUMENTO_VAGA = "DESCRICAO_VAGA"

_CAMPOS_DA_VAGA = (
    ("Título da vaga", "vaga_titulo"),
    ("Senioridade", "senioridade"),
    ("Requisitos obrigatórios", "requisitos_obrigatorios"),
    ("Diferenciais", "diferenciais"),
    ("Valores culturais da empresa", "valores_culturais"),
    ("Descrição da vaga", "descricao_vaga"),
)


class ContextoRH:
    def resolver(self, ref: ContextoRef) -> Contexto:
        if ref.tipo == TIPO_CONTEXTO_VAGA:
            return self._resolver_vaga(ref)
        if ref.tipo == TIPO_CONTEXTO_LIVRE:
            return self._resolver_livre(ref)
        raise EntradaInvalidaError(
            f"Tipo de contexto '{ref.tipo}' não é resolvido por esta instância."
        )

    def carregar_documentos_de_contexto(
        self, contexto: Contexto
    ) -> list[DocumentoNormalizado]:
        documento = _documento_da_vaga(contexto)
        return [documento] if documento is not None else []

    # --- caminhos -------------------------------------------------------------

    def _resolver_vaga(self, ref: ContextoRef) -> Contexto:
        vaga: Vaga | None = obter_vagas().get(str(ref.identificador))
        if vaga is None:
            raise RecursoNaoEncontradoError(
                f"Vaga com ID '{ref.identificador}' não encontrada no catálogo."
            )

        registro: dict[str, str] = dict(vaga.para_registro())
        registro["vinculo"] = True
        candidato_id = (ref.metadados or {}).get("candidato_id")
        if candidato_id:
            registro["candidato_id"] = str(candidato_id)

        return Contexto(
            ref=ref,
            rotulo=f"Vaga {vaga.titulo}",
            registro=registro,
        )

    def _resolver_livre(self, ref: ContextoRef) -> Contexto:
        metadados = dict(ref.metadados or {})
        registro = {
            "vinculo": False,
            "vaga_titulo": _texto(metadados.get("vaga_titulo")) or "Vaga informada na requisição",
            "senioridade": _texto(metadados.get("senioridade")),
            "requisitos_obrigatorios": _texto(metadados.get("requisitos_obrigatorios")),
            "diferenciais": _texto(metadados.get("diferenciais")),
            "valores_culturais": _texto(metadados.get("valores_culturais")),
            "descricao_vaga": _texto(metadados.get("descricao_vaga")),
        }
        if not any(
            registro[chave]
            for chave in ("requisitos_obrigatorios", "descricao_vaga", "valores_culturais")
        ):
            raise EntradaInvalidaError(
                "Informe a descrição da vaga ou ao menos os requisitos obrigatórios "
                "para que a análise tenha um contexto."
            )
        return Contexto(
            ref=ref,
            rotulo=f"Vaga {registro['vaga_titulo']} (informada na requisição)",
            registro=registro,
        )


def _documento_da_vaga(contexto: Contexto) -> DocumentoNormalizado | None:
    registro = contexto.registro
    linhas = [
        f"{rotulo}: {_texto(registro.get(chave))}"
        for rotulo, chave in _CAMPOS_DA_VAGA
        if _texto(registro.get(chave))
    ]
    if not linhas:
        return None
    titulo = _texto(registro.get("vaga_titulo")) or "vaga"
    rotulo = f"Descrição da vaga — {titulo}"
    return DocumentoNormalizado(
        identificador=f"vaga:{registro.get('vaga_id') or 'informada'}",
        rotulo=rotulo,
        tipo_documento=TIPO_DOCUMENTO_VAGA,
        trechos=[TrechoDocumento(rotulo, 1, "\n".join(linhas))],
    )


def _texto(valor) -> str:
    if valor is None:
        return ""
    if isinstance(valor, (list, tuple)):
        return "; ".join(str(item).strip() for item in valor if str(item).strip())
    return str(valor).strip()
