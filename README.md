# SAEI Framework — Sistema de Apoio à Educação Inclusiva

Framework orientado a objetos para plataformas de apoio à inclusão educacional, com **FastAPI + PostgreSQL** (backend) e **React + Vite** (frontend), orquestrado com Docker Compose. As funcionalidades de IA (resumo de documentos, tutor de estudos, adaptação de materiais e Termômetro de Acessibilidade DUA) usam a API da **Groq**.

O núcleo do framework é **invariante** (Frozen Spots) e delega tudo o que é pedagógico — vocabulário, prompts, critérios de acessibilidade, curadoria de links e permissões de preferências — para **plugins de nível de ensino** (Hot Spots), aplicando o princípio de Inversão de Controle (IoC): *"não nos ligue, nós ligamos para você"*.

---

## Arquitetura do framework

### Frozen Spots (o motor que nunca muda)

| Componente | O que o framework garante |
| ---------- | ------------------------- |
| `services/documento_service.py` | Ciclo de vida do documento: validação do vínculo, gravação em disco, persistência de metadados, extração de texto e coleta de laudos (Template Method). Não conhece o cliente de IA: delega tudo ao `IAService`. |
| `services/ia/ia_client.py` (`GroqClient`) | Conexão com a API, retry/**failover entre chave primária e reserva**, parse estrito do JSON via Pydantic (`model_validate_json`) e encapsulamento de erros em `RuntimeError`. |
| `services/ia/ia_service.py` (`IAService`) | Fluxo único de **todas** as operações de IA (resumo, tutoria, adaptação e Termômetro DUA) — é o único consumidor do `GroqClient` na aplicação. Sequência **[POLICY] → [HOT SPOT] → [FROZEN] → [HOT SPOT] → [FROZEN]**. Routers e `DocumentoService` apenas delegam. |
| `services/ia/ia_permissions.py` (`IAPolicy`) | Autorização dos recursos de IA (tutoria, adaptação, acessibilidade), construída a partir das `FlagsNivel`. Services orquestram; Policies decidem acesso. |
| `services/ports.py` | Contratos estruturais (`Protocol`) do cliente de LLM, do extrator de PDF e do storage: os services dependem das portas, não das classes concretas (DIP). |
| `core/utils/search_helper.py` | Curadoria externa: consulta ao DuckDuckGo para transformar termos sugeridos pela IA em links reais (evita alucinação de URLs). |
| `services/documento_permissions.py` + `MatriculaService` | Controle de acesso baseado em relacionamento (aluno da matrícula, docente responsável, coordenação). |
| `MatriculaService.criar_matricula` | Fluxo de vinculação tripartite: Aprendiz + Educador + Unidade Curricular. |

### Hot Spots (o que cada nível de ensino pluga)

O pacote `backend/app/core/framework/` é dividido em `config.py` (estruturas do manifesto), `contracts.py` (apenas as interfaces `ABC` abaixo) e `providers.py` (`JSONDiretrizesProvider` e o agregador `NivelEnsinoPlugin`):

| Hot Spot | Contrato | Papel |
| -------- | -------- | ----- |
| A | `NivelEnsinoConfig` | Vocabulário institucional, papéis e flags do nível (`/config/plugin` entrega o manifesto ao React). `tutor_exclusivo_aluno` e `exige_laudo_para_tutoria` são aplicadas pelo `IAPolicy`/`IAService`; `preferencias_editaveis_pelo_aluno` é metadado de UI — a autorização de edição é sempre da `PreferenciasOwnershipPolicy`. |
| B | `BaseTutorStrategy`, `BaseAdaptacaoStrategy`, `BaseResumoStrategy` | Engenharia de prompt e tom pedagógico (ludicidade x linguagem acadêmica). |
| C | `AcessibilidadeRubricaStrategy` | Critérios e pesos do Termômetro DUA (0 a 100). |
| D | `SearchQueryRefinerStrategy` | Modificadores de busca enviados ao DuckDuckGo. |
| E | `PreferenciasOwnershipPolicy` | Quem pode escrever em `preferencias_do_aluno`. |

Um plugin agrega um valor para cada Hot Spot em um `NivelEnsinoPlugin`:

```python
NivelEnsinoPlugin(
    config=...,
    resumo_strategy=...,
    tutor_strategy=...,
    adaptacao_strategy=...,
    acessibilidade_rubrica=...,
    search_refiner=...,
    preferencias_policy=...,
    diretrizes=...,  # provedor das diretrizes institucionais (JSON do plugin)
)
```

### Onde os dois se encontram

- `services/ia/ia_service.py`: o fluxo é fixo; nos pontos marcados `[HOT SPOT]` ele chama `plugin.tutor_strategy`, `plugin.adaptacao_strategy`, `plugin.resumo_strategy`, `plugin.acessibilidade_rubrica` e `plugin.search_refiner`. O `DocumentoService` só entrega o texto já extraído.
- `services/matricula_service.py`: `atualizar_preferencias_do_aluno` busca/valida/persiste (frozen) e delega **toda** a permissão a `plugin.preferencias_policy` (fonte única de verdade).
- `api/dependencies.py`: **Ponto de Configuração** — lê `SAEI_PLUGIN` e injeta o plugin nos services. Nenhum router, repositório ou core de service conhece a classe concreta do nível de ensino.

### Estrutura de pastas (backend)

```
backend/app/
├── core/
│   ├── framework/
│   │   ├── config.py              # Vocabulario, FlagsNivel, NivelEnsinoConfig (manifesto)
│   │   ├── contracts.py           # interfaces ABC dos Hot Spots
│   │   └── providers.py           # JSONDiretrizesProvider + NivelEnsinoPlugin
│   └── utils/                     # pdf_extractor, search_helper, storage (Frozen)
├── db/ models/ repositories/ schemas/   # Frozen
├── services/                      # Frozen Spots (Template Methods) + ports.py (Protocols)
│   └── ia/                        # GroqClient (failover), IAService e IAPolicy (Frozen)
├── api/
│   ├── dependencies.py            # injeção do plugin (Ponto de Configuração)
│   └── routers/config.py          # GET /config/plugin (manifesto para o React)
└── plugins/                       # HOT SPOTS
    ├── __init__.py                # PLUGINS_DISPONIVEIS + obter_plugin_ativo()
    ├── ensino_medio/              # IMPLEMENTADO (regras idênticas ao SAEI original)
    │   ├── __init__.py            # ENSINO_MEDIO_PLUGIN
    │   ├── diretrizes.json
    │   ├── prompts.py             # tutor, resumo, adaptação e rubrica DUA
    │   ├── search.py              # MedioSearchRefiner
    │   └── policies.py            # MedioPreferenciasPolicy
    ├── ensino_infantil/           # IMPLEMENTADO (creche/pré-escola, Campos de Experiência)
    └── ensino_superior/           # IMPLEMENTADO (universidades / institutos federais)
```

### Criando um novo nível de ensino (ex.: Educação Infantil)

1. Copie `backend/app/plugins/ensino_medio/` para `backend/app/plugins/ensino_infantil/`.
2. Ajuste vocabulário/flags (`NivelEnsinoConfig`), `diretrizes.json`, os prompts, o refinador de busca e a política de preferências.
3. Registre a fábrica em `PLUGINS_DISPONIVEIS` (`backend/app/plugins/__init__.py`).
4. Defina `SAEI_PLUGIN=ENSINO_INFANTIL` no `.env`.

Nenhuma linha de router, repositório ou core de service precisa ser alterada.

---

## Pré-requisitos

- Docker e Docker Compose instalados.

## Configurando o `.env`

As chaves ficam no arquivo `.env` na raiz do projeto (ele é ignorado pelo Git, então não vai parar no repositório).

1. Copie o modelo e abra o arquivo para editar:

   ```bash
   cp .env.example .env
   ```

2. **Gere as chaves** em [console.groq.com/keys](https://console.groq.com/keys):
   - Crie uma conta ou faça login em [console.groq.com](https://console.groq.com/);
   - No menu **API Keys**, clique em **Create API Key**;
   - Dê um nome à chave (ex.: `saei-primaria`) e copie o valor (começa com `gsk_`). **A Groq mostra a chave só uma vez** — salve na hora.

3. Preencha o `.env` com duas chaves (pode criar duas chaves distintas no console):

   ```bash
   GROQ_API_KEY=gsk_sua_chave_primaria
   GROQ_API_KEY_B=gsk_sua_chave_reserva
   SAEI_PLUGIN=ENSINO_MEDIO
   ```

   - `GROQ_API_KEY` é a **chave primária**, usada em todas as chamadas.
   - `GROQ_API_KEY_B` é a **chave reserva ("plano B")**: se a primária falhar na hora da requisição (chave inválida, cota estourada, instabilidade), o backend tenta a reserva automaticamente. O usuário só vê erro se **as duas** falharem. Se a primária estiver saudável, a reserva não é tocada.
   - `SAEI_PLUGIN` escolhe o plugin de nível de ensino ativo: `ENSINO_MEDIO` (padrão), `ENSINO_SUPERIOR` ou `ENSINO_INFANTIL`. O vocabulário, o título, o tema visual e as permissões do front mudam sem editar arquivos.

## Front-end único e modular (3 instâncias em uma única pasta `frontend/`)

Embora o projeto disponibilize **três instâncias distintas** (Ensino Médio, Ensino Superior e Educação Infantil), existe propositalmente **apenas um diretório `frontend/`** no repositório. Em vez de duplicar o código React três vezes, a interface foi construída de forma modular e orientada a metadados, seguindo o mesmo princípio de extensibilidade do backend:

1. Ao iniciar, o `PluginProvider` (`frontend/src/contexts/PluginContext.jsx`) consulta o endpoint `GET /config/plugin` do backend.
2. O backend devolve o **manifesto da instância ativa** (`slug`, `nome`, `tema`, `vocabulario` e `flags`).
3. O front-end adapta automaticamente sua **aparência** (paleta de cores e badges via `frontend/src/contexts/pluginConfig.js`), seu **vocabulário** (título da aba, papéis, rótulos e plurais) e seu **comportamento** (quais ações de IA e abas ficam visíveis ou bloqueadas para cada perfil).

### Comparativo das instâncias disponíveis

| Variável `SAEI_PLUGIN` | Instância | Tema visual | Vocabulário principal | Comportamento adaptado no Front-end e Back-end |
| :--- | :--- | :--- | :--- | :--- |
| `ENSINO_MEDIO` | **Ensino Médio** | Azul (`blue`) | Aluno, Professor, Coordenação, Disciplina, Documento | Tutor exclusivo do aluno; aluno edita suas próprias preferências; busca focada em resumos/BNCC (exclui artigos/teses). |
| `ENSINO_SUPERIOR` | **Ensino Superior** | Índigo (`indigo`) | Discente, Docente, Núcleo de Acessibilidade (NAI), Componente Curricular, Material Acadêmico | Tutor exclusivo do discente com linguagem acadêmica; discente edita preferências; busca focada em notas de aula/fundamentos (exclui sites escolares/ENEM). |
| `ENSINO_INFANTIL` | **Educação Infantil** | Verde (`emerald`) | Criança, Educador, Coordenação Pedagógica, Campo de Experiência, Material Lúdico | **Tutor lúdico liberado para Educador e Coordenação** (mediador); **aba de preferências ocultada para a criança** (edição restrita à Coordenação/Educador); busca focada em vivências/brincadeiras (exclui ENEM/artigos). |

### Como configurar e alternar entre as instâncias

Por questões de segurança, o arquivo `.env` não vem versionado no repositório. Antes de subir o projeto pela primeira vez, crie o seu `.env` a partir do modelo `.env.example` e gere suas próprias chaves gratuitas da API da Groq:

1. Na raiz do projeto, copie o arquivo de exemplo:
   ```bash
   cp .env.example .env
   ```
2. Gere sua chave (e, opcionalmente, uma segunda chave reserva) em [console.groq.com/keys](https://console.groq.com/keys), abra o `.env` criado e preencha os valores junto com a instância desejada:
   ```bash
   GROQ_API_KEY=gsk_sua_chave_primaria
   GROQ_API_KEY_B=gsk_sua_chave_reserva
   SAEI_PLUGIN=ENSINO_INFANTIL   # opções: ENSINO_MEDIO | ENSINO_SUPERIOR | ENSINO_INFANTIL
   ```
3. Suba ou recrie o container do backend para carregar as variáveis do `.env` (não é necessário alterar nenhum código nem refazer o build do front-end):
   ```bash
   docker compose up -d
   ```
4. Acesse `http://localhost:5173`. A cor da interface, o vocabulário, os prompts de IA, os filtros de busca e as permissões já estarão no novo nível de ensino.

## Executando o sistema

Na raiz do projeto:

```bash
docker compose up -d --build
```

Depois acesse:

| Serviço  | URL                          |
| -------- | ---------------------------- |
| Frontend | http://localhost:5173        |
| API      | http://localhost:8000        |
| Swagger  | http://localhost:8000/docs   |

Para parar: `docker compose down`. Mudanças no `.env` exigem recriar o container do backend: `docker compose up -d` (sem `--build`, basta recriar).

## Endpoints

Todos os endpoints originais do SAEI foram preservados (`/auth`, `/usuarios`, `/aluno`, `/coordenador`, `/disciplinas`, `/matriculas`, `/documentos`, `/ia`). O framework acrescenta:

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| GET | `/config/plugin` | Manifesto do plugin ativo (slug, nome, vocabulário e flags) para o front-end montar a interface por nível de ensino. |
