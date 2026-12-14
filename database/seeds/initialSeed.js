import bcrypt from 'bcrypt'

const users = [
    { name: 'Usuário de Teste', email: 'teste@exemplo.com', password: '123456' },
    { name: 'Alice Souza', email: 'alice.souza@example.com', password: 'senha123' },
    { name: 'Bruno Lima', email: 'bruno.lima@example.com', password: 'senha123' },
    { name: 'Carla Mendes', email: 'carla.mendes@example.com', password: 'senha123' },
    { name: 'Daniel Alves', email: 'daniel.alves@example.com', password: 'senha123' },
    { name: 'Elisa Rocha', email: 'elisa.rocha@example.com', password: 'senha123' }
]

const courses = [
    { name: 'Infraestrutura', professor: 'Alexandre' },
    { name: 'Banco de Dados', professor: 'Gustavo' },
    { name: 'Desenvolvimento Web', professor: 'Luan' },
    { name: 'Programação', professor: 'Mariana' },
    { name: 'Redes de Computadores', professor: 'Fabiana' }
]

const addresses = [
    { userEmail: 'teste@exemplo.com', name: 'Rua da Faculdade, 100', district: 'Centro', city: 'Atibaia' },
    { userEmail: 'alice.souza@example.com', name: 'Rua das Flores, 123', district: 'Centro', city: 'São Paulo' },
    { userEmail: 'bruno.lima@example.com', name: 'Avenida Paulista, 456', district: 'Bela Vista', city: 'São Paulo' },
    { userEmail: 'carla.mendes@example.com', name: 'Travessa do Sol, 78', district: 'Jardim', city: 'Campinas' }
]

const enrollments = [
    { userEmail: 'teste@exemplo.com', courseName: 'Desenvolvimento Web' },
    { userEmail: 'teste@exemplo.com', courseName: 'Banco de Dados' },
    { userEmail: 'alice.souza@example.com', courseName: 'Infraestrutura' },
    { userEmail: 'alice.souza@example.com', courseName: 'Desenvolvimento Web' },
    { userEmail: 'bruno.lima@example.com', courseName: 'Desenvolvimento Web' },
    { userEmail: 'bruno.lima@example.com', courseName: 'Banco de Dados' },
    { userEmail: 'carla.mendes@example.com', courseName: 'Infraestrutura' },
    { userEmail: 'daniel.alves@example.com', courseName: 'Programação' },
    { userEmail: 'elisa.rocha@example.com', courseName: 'Redes de Computadores' }
]

const messages = [
    { userEmail: 'alice.souza@example.com', courseName: 'Desenvolvimento Web', text: 'Alguém já subiu o docker compose?' },
    { userEmail: 'bruno.lima@example.com', courseName: 'Desenvolvimento Web', text: 'Subi! O cache do Redis está dando HIT.' },
    { userEmail: 'teste@exemplo.com', courseName: 'Banco de Dados', text: 'A pivô course_user ficou com UNIQUE.' }
]

const idOf = async (postgres, sql, value) => {
    const result = await postgres.query(sql, [value])

    if (result.rows.length === 0) {
        throw new Error(`Registro não encontrado: ${value}`)
    }

    return result.rows[0].id
}

export default async function seed(postgres) {
    for (const user of users) {
        const hash = await bcrypt.hash(user.password, 10)

        await postgres.query(
            `INSERT INTO users (name, email, password) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING`,
            [user.name, user.email, hash]
        )
    }

    console.log(`✓ ${users.length} usuários`)

    for (const course of courses) {
        await postgres.query(
            `INSERT INTO courses (name, professor) SELECT $1, $2
             WHERE NOT EXISTS (SELECT 1 FROM courses WHERE name = $1)`,
            [course.name, course.professor]
        )
    }

    console.log(`✓ ${courses.length} cursos`)

    for (const address of addresses) {
        const userId = await idOf(postgres, 'SELECT id FROM users WHERE email = $1', address.userEmail)

        await postgres.query(
            `INSERT INTO addresses (id_user, name, district, city) SELECT $1, $2, $3, $4
             WHERE NOT EXISTS (SELECT 1 FROM addresses WHERE id_user = $1 AND name = $2)`,
            [userId, address.name, address.district, address.city]
        )
    }

    console.log(`✓ ${addresses.length} endereços`)

    for (const enrollment of enrollments) {
        const userId = await idOf(postgres, 'SELECT id FROM users WHERE email = $1', enrollment.userEmail)
        const courseId = await idOf(postgres, 'SELECT id FROM courses WHERE name = $1', enrollment.courseName)

        await postgres.query(
            `INSERT INTO course_user (id_user, id_course) VALUES ($1, $2) ON CONFLICT (id_user, id_course) DO NOTHING`,
            [userId, courseId]
        )
    }

    console.log(`✓ ${enrollments.length} matrículas (N×N)`)

    for (const message of messages) {
        const userId = await idOf(postgres, 'SELECT id FROM users WHERE email = $1', message.userEmail)
        const courseId = await idOf(postgres, 'SELECT id FROM courses WHERE name = $1', message.courseName)

        await postgres.query(
            `INSERT INTO messages (id_course, id_user, text) SELECT $1, $2, $3
             WHERE NOT EXISTS (SELECT 1 FROM messages WHERE id_course = $1 AND id_user = $2 AND text = $3)`,
            [courseId, userId, message.text]
        )
    }

    console.log(`✓ ${messages.length} mensagens do chat`)
}
