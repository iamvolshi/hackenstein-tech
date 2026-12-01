/**
 * The scan's file list: every file Sherlock identified, named with its
 * type and its fate. A read file shows the passages it became; a skipped
 * file says why in plain words. The list is the proof of the scan: the
 * counts in the Ready line, file by file.
 */
import type { RepoFile } from '../adapter/github-client.ts';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** The type a person would call the file, from its extension. */
const TYPE_LABELS: Record<string, string> = {
  md: 'Markdown', markdown: 'Markdown', txt: 'Text', text: 'Text', rst: 'Text',
  csv: 'CSV', tsv: 'TSV', json: 'JSON', jsonl: 'JSON', xml: 'XML', yml: 'YAML', yaml: 'YAML',
  toml: 'TOML', ini: 'Config', cfg: 'Config', env: 'Config',
  py: 'Python', js: 'JavaScript', mjs: 'JavaScript', ts: 'TypeScript', tsx: 'TypeScript',
  jsx: 'JavaScript', rs: 'Rust', go: 'Go', java: 'Java', c: 'C', h: 'C', cpp: 'C++', hpp: 'C++',
  cs: 'C#', rb: 'Ruby', php: 'PHP', sh: 'Shell', bash: 'Shell', sql: 'SQL',
  html: 'HTML', htm: 'HTML', css: 'CSS', scss: 'CSS',
  pdf: 'PDF', doc: 'Word', docx: 'Word', xls: 'Spreadsheet', xlsx: 'Spreadsheet', ppt: 'Slides', pptx: 'Slides',
  mp3: 'Audio', wav: 'Audio', ogg: 'Audio', flac: 'Audio',
  mp4: 'Video', mov: 'Video', avi: 'Video', mkv: 'Video', webm: 'Video',
  jpg: 'Image', jpeg: 'Image', png: 'Image', gif: 'Image', webp: 'Image', svg: 'Image', bmp: 'Image',
  zip: 'Archive', gz: 'Archive', tar: 'Archive', tgz: 'Archive', bz2: 'Archive', xz: 'Archive', '7z': 'Archive', rar: 'Archive',
  lock: 'Lockfile', log: 'Log',
};

export function typeLabel(path: string): string {
  const base = path.split('/').pop() ?? '';
  const dot = base.lastIndexOf('.');
  if (dot <= 0) return 'File';
  const ext = base.slice(dot + 1).toLowerCase();
  return TYPE_LABELS[ext] ?? ext.toUpperCase();
}

/** The skip reasons in plain words. */
const REASON_WORDS: Record<string, string> = {
  binary: 'binary, cannot read',
  too_large: 'too large',
  empty: 'empty',
  ignored_dir: 'ignored folder',
  over_file_cap: 'over the file limit',
  over_total_cap: 'over the size limit',
  fetch_failed: 'could not fetch',
  rejected: 'rejected at intake',
};

/** One file's fate in words: "read, 12 passages" or "skipped, binary, cannot read". */
export function fateWords(f: RepoFile): string {
  if (f.fate === 'read') {
    return f.passages === undefined ? 'read' : `read, ${f.passages} ${f.passages === 1 ? 'passage' : 'passages'}`;
  }
  const why = f.reason ? (REASON_WORDS[f.reason] ?? f.reason) : '';
  return why ? `skipped, ${why}` : 'skipped';
}

/** How many files the list draws before it counts the rest. */
export const MAX_FILES_DRAWN = 60;

/** The file list under the scan line. Null when Sherlock sent no files. */
export function renderRepoFiles(files: RepoFile[] | undefined): HTMLElement | null {
  if (!files || files.length === 0) return null;
  const box = el('div', 'repo-files-box');
  const head = el('p', 'repo-files-head', `Files identified: ${files.length}`);
  box.appendChild(head);
  const ul = el('ul', 'repo-files');
  ul.setAttribute('aria-label', 'Files in the attached repo and what happened to each');
  for (const f of files.slice(0, MAX_FILES_DRAWN)) {
    const li = el('li', 'repo-file');
    li.dataset.fate = f.fate;
    li.append(
      el('span', 'repo-file-path', f.path),
      el('span', 'repo-file-type', typeLabel(f.path)),
      el('span', 'repo-file-fate', fateWords(f)),
    );
    ul.appendChild(li);
  }
  box.appendChild(ul);
  if (files.length > MAX_FILES_DRAWN) {
    box.appendChild(el('p', 'repo-files-more', `and ${files.length - MAX_FILES_DRAWN} more files`));
  }
  return box;
}
