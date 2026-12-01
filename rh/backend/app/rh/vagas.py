# Catálogo de vagas cadastradas que podem ancorar uma análise de RH.
#
# O framework não guarda dados de domínio: a instância de RH declara aqui o que é
# uma vaga (título, senioridade, requisitos, diferenciais e valores culturais) e
# como ela vira registro do contexto (V1). O arquivo é carregado uma vez e
# mantido em memória, como a base de diretrizes do SAEI.

from __future__ import annotations

import json
from dataclasses import dataclass, field
from functools import lru_cache
from pathlib import Path


@dataclass(frozen=True)
class Vaga:
    """Vaga cadastrada: o contexto que ancora o currículo."""

    identificador: str
    titulo: str
    senioridade: str = ""
    requisitos_obrigatorios: tuple[str, ...] = ()
    diferenciais: tuple[str, ...] = ()
    valores_culturais: tuple[str, ...] = ()
    descricao: str = ""

    def para_registro(self) -> dict[str, str]:
        """Registro plano: é o que a estratégia e a política recebem."""
        return {
            "vaga_id": self.identificador,
            "vaga_titulo": self.titulo,
            "senioridade": self.senioridade,
            "requisitos_obrigatorios": "; ".join(self.requisitos_obrigatorios),
            "diferenciais": "; ".join(self.diferenciais),
            "valores_culturais": "; ".join(self.valores_culturais),
            "descricao_vaga": self.descricao,
        }

    def para_resumo(self) -> dict[str, str]:
        return {
            "id": self.identificador,
            "titulo": self.titulo,
            "senioridade": self.senioridade,
        }


@lru_cache(maxsize=1)
def obter_vagas() -> dict[str, Vaga]:
    """
    Lê `rh/backend/app/data/vagas_rh.json` uma única vez.

    Arquivo ausente ou corrompido devolve um catálogo vazio: o contexto por texto
    colado continua funcionando, e a vaga inexistente vira 404 na resolução.
    """
    pasta_app = Path(__file__).resolve().parent.parent
    caminho = pasta_app / "data" / "vagas_rh.json"
    try:
        with open(caminho, "r", encoding="utf-8") as arquivo:
            dados = json.load(arquivo)
    except FileNotFoundError:
        print(f"Erro: catálogo de vagas não encontrado em: {caminho}")
        return {}
    except json.JSONDecodeError:
        print(f"Erro: o catálogo de vagas {caminho} está corrompido.")
        return {}

    vagas: dict[str, Vaga] = {}
    for item in dados.get("vagas", []):
        identificador = str(item.get("id") or "").strip()
        titulo = str(item.get("titulo") or "").strip()
        if not identificador or not titulo:
            continue
        vagas[identificador] = Vaga(
            identificador=identificador,
            titulo=titulo,
            senioridade=str(item.get("senioridade") or ""),
            requisitos_obrigatorios=tuple(item.get("requisitos_obrigatorios") or ()),
            diferenciais=tuple(item.get("diferenciais") or ()),
            valores_culturais=tuple(item.get("valores_culturais") or ()),
            descricao=str(item.get("descricao") or ""),
        )
    return vagas


def listar_vagas() -> list[Vaga]:
    return list(obter_vagas().values())
