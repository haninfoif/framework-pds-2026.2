# Núcleo de análise + aplicações (SAEI e RH)

Monorepo com o núcleo genérico e duas aplicações que o instanciam de forma
independente. Cada aplicação tem backend e frontend próprios; o núcleo não
conhece nenhuma das duas.

```text
/
├── framework/          # Núcleo genérico puro: contrato, ciclo, portão, âncora, projeção
├── saei/
│   ├── backend/        # FastAPI + PostgreSQL (app/saei, rotas, models, services)
│   └── frontend/       # React + Vite (login, cadastro, painéis)
└── rh/
    ├── backend/        # FastAPI sem banco (app/rh, rotas /rh, catálogo de vagas)
    └── frontend/       # React + Vite (tela de auditoria de currículos)
```

`framework/` é importado como pacote de topo (`import framework`) pelas duas
aplicações; ele não importa `app`, `saei` nem `rh` — contrato, pontos fixos e o
passo a passo de instanciação estão em [`framework/README.md`](framework/README.md).

| Aplicação | Frontend             | API                          | Swagger                        |
| --------- | -------------------- | ---------------------------- | ------------------------------ |
| SAEI      | http://localhost:5173 | http://localhost:8000        | http://localhost:8000/docs     |
| RH        | http://localhost:5174 | http://localhost:8001        | http://localhost:8001/docs     |

## Chaves da API da Groq

As duas aplicações usam a mesma variável de ambiente. As chaves ficam no `.env`
da raiz (ignorado pelo Git):

```bash
cp .env.example .env
```

Preencha `GROQ_API_KEY` (primária) e, opcionalmente, `GROQ_API_KEY_B` (reserva:
usada só quando a primária falha). Gere as chaves em
[console.groq.com/keys](https://console.groq.com/keys).

## Executando com Docker

Na raiz do projeto:

```bash
docker compose up -d --build
```

Sobem quatro serviços: `saei_backend`, `saei_frontend`, `rh_backend` e
`rh_frontend`, mais o `db` (PostgreSQL, usado só pelo SAEI). O RH não tem banco
nem migrações. Para parar: `docker compose down`.

## Executando sem Docker

Cada backend sobe sozinho; `framework/` é encontrado a partir da raiz do
repositório, sem instalação extra.

```bash
# SAEI
cd saei/backend
uvicorn app.main:app --reload --port 8000

# RH
cd rh/backend
uvicorn app.main:app --reload --port 8001
```

Frontends:

```bash
cd saei/frontend && npm install && npm run dev   # http://localhost:5173
cd rh/frontend   && npm install && npm run dev   # http://localhost:5174
```

## Testes

```bash
python -m venv .venv
.venv/bin/pip install -r saei/backend/requirements-dev.txt
.venv/bin/pip install -r rh/backend/requirements-dev.txt

cd saei/backend && ../../.venv/bin/python -m pytest
cd rh/backend   && ../../.venv/bin/python -m pytest
```

Os testes do SAEI cobrem o núcleo (`framework/`) e o ciclo completo das análises
pedagógicas; os do RH cobrem a auditoria de currículos pela API, com o provedor
de IA e a busca externa substituídos (sem rede e sem chave).
