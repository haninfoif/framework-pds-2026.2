# Integração da aplicação de RH: HTTP -> router -> núcleo -> projeção.
#
# Sem banco, sem rede e sem chave de API: o provedor de IA e a busca externa são
# substituídos. O que se verifica é o contrato que o front do RH recebe e o
# portão de papéis, que agora vivem numa aplicação separada do SAEI.

import json

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.ia.ia_client import GroqClient

CURRICULO = (
    "Experiência: Desenvolvimento backend com Python e PostgreSQL na empresa X, "
    "atuando em APIs de pagamento."
)
TRECHO = "Desenvolvimento backend com Python e PostgreSQL"


def ancora(trecho: str = TRECHO) -> dict:
    return {"documento": "Currículo do candidato", "pagina": 1, "trecho": trecho}


def resposta_auditoria() -> str:
    return json.dumps(
        {
            "resumo_executivo": {"texto": "Aderência boa ao backend", "ancora": ancora()},
            "score_tecnico": 78,
            "score_cultural": 65,
            "pontos_fortes": [{"texto": "APIs em Python", "ancora": ancora()}],
            "gaps_identificados": [
                {
                    "descricao": "Kubernetes não aparece no currículo",
                    "recomendacao": "Perguntar como faz deploy em produção",
                    "severidade": "RELEVANTE",
                    "ancora": ancora(),
                }
            ],
            "sinais_de_risco": [],
            "termos_busca": ["Python backend"],
        },
        ensure_ascii=False,
    )


def resposta_roteiro() -> str:
    return json.dumps(
        {
            "foco_do_roteiro": {"texto": "Aprofundar deploy", "ancora": ancora()},
            "perguntas": [
                {
                    "pergunta": "Como você faz deploy hoje?",
                    "tipo": "TECNICA",
                    "objetivo": "Medir operação",
                    "o_que_observar": "Automação e rollback",
                    "ancora": ancora(),
                }
            ],
        },
        ensure_ascii=False,
    )


@pytest.fixture(autouse=True)
def ambiente(monkeypatch):
    """Substitui a fronteira externa: nenhuma chamada à Groq nem ao DuckDuckGo."""
    monkeypatch.setattr(
        "app.rh.evidencia.buscar_perfis_publicos",
        lambda termo, max_resultados=2: [],
    )
    yield


@pytest.fixture
def cliente():
    return TestClient(app)


def provedor_de(monkeypatch, resposta: str) -> None:
    monkeypatch.setattr(GroqClient, "gerar", lambda self, prompt: resposta)


def pedido(**extra) -> dict:
    corpo = {
        "papel": "RECRUTADOR",
        "curriculo_texto": CURRICULO,
        "vaga_titulo": "Pessoa desenvolvedora backend",
        "requisitos_obrigatorios": "Python; PostgreSQL",
        "diferenciais": "Kubernetes",
        "valores_culturais": "Colaboração",
        "descricao_vaga": "APIs de pagamento",
    }
    corpo.update(extra)
    return corpo


def test_catalogo_de_vagas_vem_do_arquivo_do_rh(cliente):
    resposta = cliente.get("/rh/vagas")
    assert resposta.status_code == 200, resposta.text
    vagas = resposta.json()
    assert vagas and {"id", "titulo", "senioridade"} <= set(vagas[0])


def test_auditoria_fit_entrega_a_visao_do_recrutador(cliente, monkeypatch):
    provedor_de(monkeypatch, resposta_auditoria())

    resposta = cliente.post("/rh/auditoria-fit", json=pedido())

    assert resposta.status_code == 200, resposta.text
    corpo = resposta.json()
    assert corpo["papel"] == "RECRUTADOR"
    assert corpo["score_tecnico"] == 78
    assert corpo["gaps_identificados"][0]["severidade"] == "RELEVANTE"
    assert corpo["aviso_ia"].strip()


def test_candidato_nao_recebe_roteiro_de_entrevista(cliente, monkeypatch):
    provedor_de(monkeypatch, resposta_roteiro())

    resposta = cliente.post(
        "/rh/roteiro-entrevista", json=pedido(papel="CANDIDATO")
    )

    assert resposta.status_code == 403, resposta.text


def test_curriculo_vazio_e_erro_de_entrada(cliente):
    resposta = cliente.post("/rh/auditoria-fit", json=pedido(curriculo_texto="   "))
    assert resposta.status_code == 400
