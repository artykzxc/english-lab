import { DatabaseSync } from 'node:sqlite'
import { parseProgress } from '../src/engine/storage.ts'

// One versioned local record. Concurrent tabs must explicitly resolve stale writes.
export function openDeviceStore(path) {
  const db = new DatabaseSync(path)
  db.exec(`
    PRAGMA busy_timeout=3000;
    PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS course (
      id INTEGER PRIMARY KEY CHECK (id=1),
      revision INTEGER NOT NULL,
      snapshot TEXT
    ) STRICT;
    INSERT OR IGNORE INTO course (id, revision) VALUES (1,0);
  `)
  const read = db.prepare('SELECT revision, snapshot FROM course WHERE id=1')
  const write = db.prepare('UPDATE course SET snapshot=?, revision=revision+1 WHERE id=1 AND revision=?')
  return {
    read() {
      const {revision, snapshot} = read.get()
      return {revision, data: snapshot === null ? null : parseProgress(snapshot)}
    },
    write(revision,data) {
      if (!Number.isSafeInteger(revision)||revision<0) throw Error('Invalid revision')
      const json=JSON.stringify(data)
      parseProgress(json)
      if (write.run(json,revision).changes===1) return revision+1
      const current=read.get()
      return current.snapshot===json ? current.revision : null
    },
    close:()=>db.close(),
  }
}
