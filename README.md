# clean-node-api

API de enquetes para programadores, escrita em TypeScript com TDD, Clean Architecture e princípios SOLID. Inspirada em [rmanguinho/clean-ts-api](https://github.com/rmanguinho/clean-ts-api), com dependências e configurações atuais.

## Funcionalidades

- **Contas:** cadastro (`signUp`) e login com JWT
- **Enquetes:** criar (apenas admin) e listar (usuário autenticado)
- **Resultados:** responder uma enquete e consultar o resultado, com contagem e percentual por resposta
- REST (`/api`), GraphQL (`/graphql`), Swagger (`/api-docs`) e log de erros no MongoDB

## Arquitetura

```
src/
├── domain/        # modelos e interfaces dos casos de uso
├── data/          # protocolos (repositórios, criptografia) e casos de uso Db*
├── infra/         # adapters: bcrypt, jwt, validator e repositórios MongoDB
├── validation/    # validadores compostos
├── presentation/  # controllers, middlewares, erros e helpers HTTP
└── main/          # composição: factories, rotas, Express, GraphQL, Swagger, server
tests/             # mocks compartilhados (spies)
```

As dependências apontam sempre para dentro: `main` conhece todas as camadas, `domain` não conhece nenhuma. Os testes unitários ficam ao lado do código (`*.spec.ts`) e os de integração usam `*.test.ts` (e os repositórios em `infra/db`), rodando contra um MongoDB em memória.

## Rodando

```bash
npm install
npm run build
MONGO_URL=mongodb://localhost:27017/clean-node-api npm start
```

Ou com Docker: `npm run up` (sobe MongoDB e API) e `npm run down`.

| Variável     | Padrão                                        |
| ------------ | --------------------------------------------- |
| `MONGO_URL`  | `mongodb://localhost:27017/clean-node-api`    |
| `PORT`       | `5050`                                        |
| `JWT_SECRET` | valor de desenvolvimento (defina em produção) |

## Scripts

| Script                     | O que faz                          |
| -------------------------- | ---------------------------------- |
| `npm test`                 | todos os testes, em série          |
| `npm run test:unit`        | testes unitários em modo watch     |
| `npm run test:integration` | testes de integração em modo watch |
| `npm run test:ci`          | testes com cobertura               |
| `npm run lint`             | ESLint                             |
| `npm run build`            | compila para `dist/`               |

Após `npm install`, o husky ativa os hooks: `pre-commit` roda `lint-staged` e `pre-push` roda `test:ci`.

## Endpoints

| Método | Rota                             | Acesso      |
| ------ | -------------------------------- | ----------- |
| POST   | `/api/signup`                    | público     |
| POST   | `/api/login`                     | público     |
| POST   | `/api/surveys`                   | admin       |
| GET    | `/api/surveys`                   | autenticado |
| PUT    | `/api/surveys/:surveyId/results` | autenticado |
| GET    | `/api/surveys/:surveyId/results` | autenticado |

A autenticação usa o header `x-access-token`.

<!-- fluxo -->
## Enquetes e votos

Crie a conta, faça login e envie o token no cabeçalho `x-access-token`. O teste usou uma enquete previamente inserida no MongoDB local. O Swagger da aplicação está em [api-docs](http://127.0.0.1:5050/api-docs/).

### Regras de negócio

- O cadastro exige confirmação de senha e recusa e-mail já cadastrado.
- A criação de enquetes exige perfil de administrador. A listagem, o voto e a consulta dos resultados exigem autenticação.
- O voto precisa corresponder a uma alternativa. Ao votar novamente, a conta substitui sua escolha. O resultado traz contagem, percentual e indicação do voto atual.

### Fluxo HTTP verificado

| Etapa | Ação | Requisição | HTTP |
| ---: | --- | --- | ---: |
| 1 | Criar conta | `POST /api/signup` | 200 |
| 2 | Iniciar sessão | `POST /api/login` | 200 |
| 3 | Listar enquetes | `GET /api/surveys` | 200 |
| 4 | Votar | `PUT /api/surveys/{id}/results` | 200 |
| 5 | Consultar resultado | `GET /api/surveys/{id}/results` | 200 |

### Swagger e exemplos

O [contrato OpenAPI](docs/fluxo/openapi.json) reúne as operações do exemplo e as respostas da execução local em `http://127.0.0.1:5050`. Use credenciais de teste próprias e os valores de sessão devolvidos pela sua instância.

<details>
<summary>Abrir o contrato no Swagger UI local</summary>

Na raiz do repositório, execute o comando abaixo e abra [o Swagger UI](http://127.0.0.1:8091). O contêiner serve a documentação. Inicie a aplicação separadamente para consultar as rotas. As chamadas pelo navegador dependem das permissões de origem da API.

```sh
docker run --rm -p 127.0.0.1:8091:8080 \
  -v "$PWD/docs/fluxo:/exemplos:ro" \
  -e SWAGGER_JSON=/exemplos/openapi.json swaggerapi/swagger-ui
```

</details>

**1. Swagger UI com as operações de enquetes e votos**

![Swagger UI com as operações de enquetes e votos](docs/fluxo/1.png)

**2. Votar no Swagger UI**

![Votar no Swagger UI](docs/fluxo/2.png)
<!-- /fluxo -->
