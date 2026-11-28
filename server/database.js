import "./env.js";
import { createClient } from "@libsql/client";

export const db = createClient({
  url: process.env.TURSO_URL,
  authToken: process.env.TURSO_TOKEN,
});

export async function initDatabase() {
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS registrations (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      masterclass_id TEXT    NOT NULL,
      first_name     TEXT    NOT NULL,
      last_name      TEXT    NOT NULL,
      email          TEXT    NOT NULL,
      profession     TEXT    NOT NULL,
      domain         TEXT    NOT NULL,
      message        TEXT    DEFAULT '',
      prerequisites  TEXT    NOT NULL,
      confirmed_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
      ip_address     TEXT,
      UNIQUE(masterclass_id, email)
    );
    CREATE INDEX IF NOT EXISTS idx_mc_id ON registrations(masterclass_id);
    CREATE INDEX IF NOT EXISTS idx_email  ON registrations(email);
    CREATE TABLE IF NOT EXISTS email_logs (
      id      INTEGER PRIMARY KEY AUTOINCREMENT,
      reg_id  INTEGER REFERENCES registrations(id),
      email   TEXT    NOT NULL,
      status  TEXT    NOT NULL,
      error   TEXT    DEFAULT NULL,
      sent_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS academy_registrations (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name     TEXT    NOT NULL,
      last_name      TEXT    NOT NULL,
      email          TEXT    NOT NULL UNIQUE,
      country        TEXT    NOT NULL,
      profession     TEXT    NOT NULL,
      current_level  TEXT    NOT NULL,
      objective      TEXT    NOT NULL,
      motivation     TEXT    DEFAULT '',
      registered_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
      ip_address     TEXT
    );
    CREATE TABLE IF NOT EXISTS academy_email_logs (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      academy_id  INTEGER REFERENCES academy_registrations(id),
      email       TEXT    NOT NULL,
      status      TEXT    NOT NULL,
      provider    TEXT    DEFAULT NULL,
      error       TEXT    DEFAULT NULL,
      sent_at     DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      name          TEXT    NOT NULL,
      role          TEXT    NOT NULL,
      rating        INTEGER DEFAULT 5,
      comment       TEXT    NOT NULL,
      created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
      ip_address    TEXT
    );
  `);
  console.log("✅ Tables Turso prêtes (masterclass + academy + reviews)");
}

export async function insertRegistration(data) {
  return db.execute({
    sql: `INSERT INTO registrations
            (masterclass_id, first_name, last_name, email, profession, domain, message, prerequisites, ip_address)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      data.masterclass_id, data.first_name, data.last_name,
      data.email, data.profession, data.domain,
      data.message, data.prerequisites, data.ip_address,
    ],
  });
}

export async function checkDuplicate(masterclassId, email) {
  const result = await db.execute({
    sql:  "SELECT id FROM registrations WHERE masterclass_id = ? AND email = ?",
    args: [masterclassId, email],
  });
  return result.rows[0] ?? null;
}

export async function countRegistrations(masterclassId) {
  const result = await db.execute({
    sql:  "SELECT COUNT(*) as count FROM registrations WHERE masterclass_id = ?",
    args: [masterclassId],
  });
  return Number(result.rows[0].count);
}

export async function getRegistrantsByMasterclass(masterclassId) {
  const result = await db.execute({
    sql:  "SELECT first_name, last_name, email FROM registrations WHERE masterclass_id = ?",
    args: [masterclassId],
  });
  return result.rows;
}

export async function logEmail(regId, email, status, error) {
  return db.execute({
    sql:  "INSERT INTO email_logs (reg_id, email, status, error) VALUES (?, ?, ?, ?)",
    args: [regId, email, status, error],
  });
}

// ── Academy helpers ──
export async function insertAcademyRegistration(data) {
  return db.execute({
    sql: `INSERT INTO academy_registrations
            (first_name, last_name, email, country, profession, current_level, objective, motivation, ip_address)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      data.first_name, data.last_name, data.email,
      data.country, data.profession, data.current_level,
      data.objective, data.motivation, data.ip_address,
    ],
  });
}

export async function checkAcademyDuplicate(email) {
  const result = await db.execute({
    sql: "SELECT id FROM academy_registrations WHERE email = ?",
    args: [email],
  });
  return result.rows[0] ?? null;
}

export async function countAcademyRegistrations() {
  const result = await db.execute({
    sql: "SELECT COUNT(*) as count FROM academy_registrations",
    args: [],
  });
  return Number(result.rows[0].count);
}

export async function logAcademyEmail(academyId, email, status, provider, error) {
  return db.execute({
    sql:  "INSERT INTO academy_email_logs (academy_id, email, status, provider, error) VALUES (?, ?, ?, ?, ?)",
    args: [academyId, email, status, provider ?? null, error ?? null],
  });
}

/** Academy pre-registrations that never received a welcome email successfully. */
export async function getAcademyRegistrationsWithoutEmail() {
  const result = await db.execute({
    sql: `SELECT a.* FROM academy_registrations a
          WHERE NOT EXISTS (
            SELECT 1 FROM academy_email_logs l WHERE l.academy_id = a.id AND l.status = 'sent'
          )
          ORDER BY a.id`,
    args: [],
  });
  return result.rows;
}

/** Masterclass registrations whose confirmation email never succeeded. */
export async function getRegistrationsWithoutEmail() {
  const result = await db.execute({
    sql: `SELECT r.* FROM registrations r
          WHERE NOT EXISTS (
            SELECT 1 FROM email_logs l WHERE l.reg_id = r.id AND l.status = 'sent'
          )
          ORDER BY r.id`,
    args: [],
  });
  return result.rows;
}

export async function getAcademyRegistrationById(id) {
  const result = await db.execute({ sql: "SELECT * FROM academy_registrations WHERE id = ?", args: [id] });
  return result.rows[0] ?? null;
}

/** Every academy registration with the latest status of each of the 3 emails. */
export async function getAcademyPipeline() {
  const result = await db.execute(`
    SELECT a.id, a.first_name, a.last_name, a.email, a.country, a.profession, a.current_level, a.objective, a.motivation, a.registered_at,
      (SELECT status FROM academy_email_logs l WHERE l.academy_id = a.id AND l.status IN ('sent','failed') ORDER BY l.id DESC LIMIT 1) AS welcome,
      (SELECT status FROM academy_email_logs l WHERE l.academy_id = a.id AND l.status LIKE 'meet_invite_%' ORDER BY l.id DESC LIMIT 1) AS invite,
      (SELECT status FROM academy_email_logs l WHERE l.academy_id = a.id AND l.status LIKE 'seat_%' ORDER BY l.id DESC LIMIT 1) AS seat
    FROM academy_registrations a ORDER BY a.id`);
  return result.rows;
}

export async function getEmailStats() {
  const [mc, ac] = await Promise.all([
    db.execute("SELECT status, COUNT(*) AS n FROM email_logs GROUP BY status"),
    db.execute("SELECT status, COUNT(*) AS n FROM academy_email_logs GROUP BY status"),
  ]);
  const toObj = (rows) => Object.fromEntries(rows.map((r) => [r.status, Number(r.n)]));
  return { masterclass: toObj(mc.rows), academy: toObj(ac.rows) };
}

// ── Reviews helpers ──
export async function insertReview(data) {
  return db.execute({
    sql: `INSERT INTO reviews (name, role, rating, comment, ip_address) VALUES (?, ?, ?, ?, ?)`,
    args: [data.name, data.role, data.rating || 5, data.comment, data.ip_address || ''],
  });
}

export async function getReviews() {
  const result = await db.execute({
    sql: "SELECT id, name, role, rating, comment, created_at FROM reviews ORDER BY created_at DESC LIMIT 50",
    args: [],
  });
  return result.rows;
}