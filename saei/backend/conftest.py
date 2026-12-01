# Os testes importam `framework` diretamente (o núcleo mora na raiz do
# repositório, não dentro desta aplicação). O conftest roda antes de qualquer
# teste, então a raiz entra no caminho aqui.

import sys
from pathlib import Path

_RAIZ = Path(__file__).resolve().parents[2]
if str(_RAIZ) not in sys.path:
    sys.path.insert(0, str(_RAIZ))
