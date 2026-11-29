# Extrator de PDF do RH.
#
# O framework exige um extrator que devolva o texto por página (F1). O RH tem o
# seu próprio, sobre o mesmo `PDFExtractor` de infraestrutura, para que o pacote
# não dependa do SAEI: as duas instâncias do framework evoluem separadas.

from __future__ import annotations

import re
from pathlib import Path
from typing import Sequence

from app.core.utils.pdf_extractor import PDFExtractor
from app.framework import DocumentoRef


class ExtratorPDF:
    formatos = (".pdf",)

    def suporta(self, ref: DocumentoRef) -> bool:
        return bool(ref.origem) and Path(ref.origem).suffix.lower() in self.formatos

    def extrair(self, ref: DocumentoRef) -> Sequence[tuple[int, str]]:
        if not ref.origem:
            return []
        # PDFs gerados por LaTeX costumam sair com espaços duplos depois de
        # dois-pontos ("Ferramentas:  Git"); a IA copia o trecho com um espaço
        # só e o verificador não encontra a âncora. Normalizamos as sequências
        # de espaços/tabs página a página, mantendo as quebras de linha entre
        # parágrafos, para que o texto entregue ao núcleo bata com o original.
        paginas: list[tuple[int, str]] = []
        for pagina, texto in PDFExtractor.extrair_paginas(ref.origem):
            paginas.append((pagina, re.sub(r"[ \t]+", " ", texto).strip()))
        return paginas
