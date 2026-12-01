# Bootstrap de caminho do backend do SAEI.
#
# O núcleo de análise é um pacote de topo (`framework/`) na raiz do repositório,
# irmão de `saei/` e `rh/` — não existe cópia dele dentro de cada aplicação. Como
# este pacote é sempre o primeiro importado (`uvicorn app.main:app`, pytest),
# localizar a raiz aqui deixa `import framework` funcionando sem PYTHONPATH.

import sys
from pathlib import Path

for _pai in Path(__file__).resolve().parents:
    if (_pai / "framework" / "__init__.py").is_file():
        if str(_pai) not in sys.path:
            sys.path.insert(0, str(_pai))
        break
