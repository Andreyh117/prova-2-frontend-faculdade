// Mensagens do chat: a sala é um curso
export async function up(db) {
    await db.query(`
    CREATE TABLE messages (
      id SERIAL PRIMARY KEY,
      id_course INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      text TEXT NOT NULL,
      sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)
}
