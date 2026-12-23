#!/usr/bin/env node
// fafas: a dated personal diary kept in a plain text file.
import { appendFileSync, readFileSync, existsSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const HEADER = /^## (\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})$/;
const pad = (n) => String(n).padStart(2, "0");
const day = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function validDate(text) {
  if (text === "today") return day(new Date());
  if (text === "yesterday") {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return day(d);
  }
  const t = Date.parse(`${text}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text ?? "") || Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== text) {
    throw new Error(`not a date: ${text} (use YYYY-MM-DD)`);
  }
  return text;
}

function parse(file) {
  if (!existsSync(file)) return [];
  const entries = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = HEADER.exec(line);
    if (m) entries.push({ date: m[1], time: m[2], lines: [] });
    else if (entries.length) entries.at(-1).lines.push(line.replace(/^\\(\\*## )/, "$1"));
  }
  for (const e of entries) e.text = e.lines.join("\n").trim();
  return entries.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

function add(file, text, date) {
  if (!text.trim()) throw new Error("empty entry, nothing saved");
  const now = new Date();
  const stamp = `${date ?? day(now)} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const body = text.trim().replace(/^(\\*## )/gm, "\\$1");
  const gap = existsSync(file) && statSync(file).size ? "\n" : "";
  appendFileSync(file, `${gap}## ${stamp}\n${body}\n`, { mode: 0o600 });
  console.log(`saved ${stamp}`);
}

const print = (entries) => {
  if (!entries.length) console.log("no entries");
  for (const e of entries) console.log(`${e.date} ${e.time}\n${e.text.replace(/^/gm, "  ")}`);
};

function streak(entries) {
  const days = new Set(entries.map((e) => e.date));
  const d = new Date();
  if (!days.has(day(d))) d.setDate(d.getDate() - 1); // today can still be written
  let n = 0;
  while (days.has(day(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

function main(argv) {
  let file = process.env.DIARY_FILE || join(homedir(), "diary.md");
  let date;
  const words = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--file") file = argv[++i];
    else if (argv[i] === "--date") date = validDate(argv[++i]);
    else words.push(argv[i]);
  }
  const [command, ...rest] = words;
  if (command === "add") {
    add(file, rest.length ? rest.join(" ") : readFileSync(0, "utf8"), date);
  } else if (command === "show") {
    const want = rest[0] ? validDate(rest[0]) : null;
    const all = parse(file);
    print(want ? all.filter((e) => e.date === want) : all.slice(-5));
  } else if (command === "search" && rest.length) {
    const needle = rest.join(" ").toLowerCase();
    print(parse(file).filter((e) => e.text.toLowerCase().includes(needle)));
  } else if (command === "onthisday") {
    const today = date ?? day(new Date());
    print(parse(file).filter((e) => e.date.slice(5) === today.slice(5) && e.date < today));
  } else if (command === "stats") {
    const all = parse(file);
    const wordCount = all.reduce((n, e) => n + (e.text.match(/\S+/g)?.length ?? 0), 0);
    console.log(`${all.length} entries, ${new Set(all.map((e) => e.date)).size} days, ${wordCount} words, streak ${streak(all)}`);
  } else {
    throw new Error("usage: diary.mjs add [TEXT] | show [DATE] | search WORDS | onthisday | stats  [--file F] [--date D]");
  }
}

try {
  main(process.argv.slice(2));
} catch (err) {
  console.error(`error: ${err.message}`);
  process.exitCode = 1;
}
