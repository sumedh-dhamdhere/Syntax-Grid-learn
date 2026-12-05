import initSqlJs, { type SqlJsStatic } from 'sql.js';

export interface SqlTableResult {
  columns: string[];
  values: (string | number | null)[][];
}

export interface SqlRunResult {
  ok: boolean;
  tables: SqlTableResult[];
  rowsModified: number;
  error?: string;
}

let sqlPromise: Promise<SqlJsStatic> | null = null;

function getSqlInstance(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: () => '/sql-wasm.wasm',
    });
  }
  return sqlPromise;
}

const SEED_SCHEMA_SQL = `
  CREATE TABLE courses (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    hours REAL NOT NULL
  );
  INSERT INTO courses (id, title, category, hours) VALUES
    (1, 'HTML5 Foundations', 'Markup', 2.5),
    (2, 'CSS3 Grid & Systems', 'Styling', 3.0),
    (3, 'SQL Queries & Modeling', 'Database', 2.0),
    (4, 'Python Foundations', 'Programming', 3.0);

  CREATE TABLE learners (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    active INTEGER NOT NULL,
    course_id INTEGER NOT NULL
  );
  INSERT INTO learners (id, name, city, active, course_id) VALUES
    (1, 'Ada Lovelace', 'London', 1, 3),
    (2, 'Grace Hopper', 'New York', 1, 3),
    (3, 'Alan Turing', 'Manchester', 1, 4),
    (4, 'Margaret Hamilton', 'Boston', 1, 2),
    (5, 'Tim Berners-Lee', 'London', 1, 1),
    (6, 'Katherine Johnson', 'Hampton', 0, 4);

  CREATE TABLE enrollments (
    id INTEGER PRIMARY KEY,
    learner_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    score INTEGER NOT NULL,
    completed_at TEXT NOT NULL
  );
  INSERT INTO enrollments (id, learner_id, course_id, score, completed_at) VALUES
    (1, 1, 3, 98, '2026-01-12'),
    (2, 2, 3, 95, '2026-01-15'),
    (3, 3, 4, 92, '2026-01-20'),
    (4, 4, 2, 97, '2026-02-02'),
    (5, 5, 1, 100, '2026-02-05');
`;

export async function runSqlQuery(sql: string): Promise<SqlRunResult> {
  const trimmed = sql.trim();
  if (!trimmed) {
    return { ok: false, tables: [], rowsModified: 0, error: 'Enter a SQL query to run.' };
  }
  try {
    const SQL = await getSqlInstance();
    const db = new SQL.Database();
    try {
      db.run(SEED_SCHEMA_SQL);
      const rawResults = db.exec(trimmed);
      const rowsModified = db.getRowsModified();
      const tables: SqlTableResult[] = rawResults.map((res) => ({
        columns: res.columns,
        values: res.values.map((row) =>
          row.map((cell) => (cell instanceof Uint8Array ? `[${cell.length} bytes]` : cell))
        ),
      }));
      return {
        ok: true,
        tables,
        rowsModified,
      };
    } finally {
      db.close();
    }
  } catch (err) {
    return {
      ok: false,
      tables: [],
      rowsModified: 0,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
