# Plataforma de Usuários com NestJS

Este projeto entrega uma API RESTful construída com NestJS, TypeORM e JWT para gerenciar usuários e proteger as rotas sensíveis.
Toda a persistência usa um banco MySQL local e as senhas são armazenadas de forma segura com `bcrypt`.

## Tecnologias principais

- NestJS (arquitetura modular)
- TypeORM para abstração do banco de dados
- MySQL como banco relacional
- Passport + JWT para autenticação
- `class-validator` para validação de DTOs
- `@nestjs/config` para lidar com variáveis de ambiente

## Como configurar

1. Copie o modelo de variáveis de ambiente para `.env`:
   ```bash
   cp .env.example .env
   ```
2. Atualize os valores do arquivo `.env` com os dados do seu MySQL local (host, usuário, senha, nome da base).
3. Crie a base de dados definida em `DB_DATABASE`. Exemplo:
   ```sql
   CREATE DATABASE desafio_nest;
   ```
4. Instale as dependências e execute o projeto:
   ```bash
   npm install
   npm run start:dev
   ```

## Scripts úteis

- `npm run start` - inicia a aplicação em modo de produção
- `npm run start:dev` - inicia o modo de desenvolvimento com hot reload
- `npm run start:debug` - inicia com depuração habilitada
- `npm run test`, `npm run test:e2e`, `npm run test:cov` - scripts de teste padrão do NestJS

## Endpoints

Todos os endpoints, exceto `POST /users` (registro), exigem token JWT no cabeçalho `Authorization: Bearer <token>`.

| Método              | Caminho      | Descrição                                                  |
| ------------------- | ------------ | ---------------------------------------------------------- |
| `POST /users`       | Registro     | Cria um novo usuário e retorna dados sem a senha.          |
| `POST /auth/login`  | Autenticação | Recebe `username` e `password`, retorna `access_token`.    |
| `GET /users`        | Lista        | Retorna todos os usuários (protegido).                     |
| `GET /users/:id`    | Detalhes     | Dados de um usuário específico (protegido).                |
| `PUT /users/:id`    | Atualizar    | Atualiza nome, email, username ou senha (protegido).       |
| `DELETE /users/:id` | Remover      | Remove o usuário e retorna os dados removidos (protegido). |

## Autenticação JWT

1. Faça login pelo endpoint `/auth/login` com as credenciais (geralmente `username` e `password`).
2. Receba o `access_token` e envie-o no header `Authorization: Bearer <token>` nas chamadas protegidas.

O token tem o tempo de expiração controlado pela variável `JWT_EXPIRES_IN` do `.env` (padrão: `1h`).

## Próximos passos sugeridos

1. Criar testes e2e para os fluxos críticos de autenticação e CRUD de usuários.
2. Adicionar interceptores ou guards personalizados para roles/permissões.
3. Subir migrations e usar `synchronize` apenas em dev.
