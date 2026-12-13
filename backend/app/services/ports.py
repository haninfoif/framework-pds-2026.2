# Portas (contratos estruturais) da camada de serviços.
#
# Os services dependem destes ``Protocol`` — e não das classes concretas — para
# que qualquer implementação compatível possa ser injetada: o GroqClient em
# produção, um FakeIAClient nos testes, o ArquivoStorage local ou um storage em
# S3/MinIO. Como são Protocols, as classes concretas atuais não precisam herdar
# de nada: satisfazem o contrato estruturalmente (DIP).

from pathlib import Path
from typing import Any, Protocol, TypeVar, runtime_checkable

from fastapi import UploadFile
from pydantic import BaseModel

SchemaT = TypeVar("SchemaT", bound=BaseModel)


@runtime_checkable
class LLMClientProtocol(Protocol):
    """Cliente de LLM: recebe um prompt pronto e devolve o schema validado."""

    def executar_estruturado(
        self,
        prompt: str,
        schema: type[SchemaT],
        max_tokens: int | None = None,
    ) -> SchemaT:
        ...


@runtime_checkable
class PDFExtractorProtocol(Protocol):
    """Extrator de texto de arquivos PDF salvos em disco."""

    def extrair_texto(self, caminho_arquivo: str) -> str:
        ...


@runtime_checkable
class FileStorageProtocol(Protocol):
    """Armazenamento dos arquivos físicos enviados pelo usuário."""

    upload_dir: Path

    def salvar_upload(self, arquivo: UploadFile) -> str:
        ...

    def remover(self, caminho: str) -> None:
        ...


__all__ = [
    "FileStorageProtocol",
    "LLMClientProtocol",
    "PDFExtractorProtocol",
    "SchemaT",
]
