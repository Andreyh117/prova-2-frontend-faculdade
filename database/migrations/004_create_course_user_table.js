// Pivô da N×N usuário ↔ curso
export async function up(db) {
    await db.query(`
    CREATE TABLE course_user (
      id SERIAL PRIMARY KEY,
      id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      id_course INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (id_user, id_course)
    )
  `)
}
