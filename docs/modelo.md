# Modelo de dados

Entidades: **usuário** (`users`), **endereço** (`addresses`, 1×N com usuário), **curso** (`courses`, N×N com usuário pela pivô `course_user`) e **mensagem** do chat (`messages`, a sala é um curso). O campo da imagem é `users.picture` (nome do arquivo gravado em `storage/users`, no volume `storage-volume`).

```mermaid
erDiagram
    users ||--o{ addresses : "1×N (id_user)"
    users ||--o{ course_user : "N×N"
    courses ||--o{ course_user : "N×N"
    courses ||--o{ messages : "sala do chat"
    users ||--o{ messages : "autor"

    users {
        int id PK
        varchar name
        varchar email UK
        text password "hash bcrypt, nunca sai na API"
        text picture "IMAGEM: nome do arquivo (upload)"
        timestamptz created_at
        timestamptz updated_at
    }

    addresses {
        int id PK
        int id_user FK "users.id"
        text name
        text district
        text city
        timestamptz created_at
        timestamptz updated_at
    }

    courses {
        int id PK
        text name
        text professor
        timestamptz created_at
        timestamptz updated_at
    }

    course_user {
        int id PK
        int id_user FK "users.id"
        int id_course FK "courses.id"
        timestamptz created_at
    }

    messages {
        int id PK
        int id_course FK "courses.id (a sala)"
        int id_user FK "users.id"
        text text
        timestamptz sent_at
    }
```
