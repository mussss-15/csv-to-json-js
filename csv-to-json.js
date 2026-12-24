#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

function usage() {
  console.log(`Usage: node csv-to-json.js [file.csv]

Parse RFC-4180 style CSV input into pretty-printed JSON arrays.`);
}

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (ch !== "\r") cell += ch;
    }
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  usage();
  process.exit(0);
}

const raw = args[0] && args[0] !== "-" ? fs.readFileSync(args[0], "utf8") : fs.readFileSync(0, "utf8");
const rows = parseCsv(raw.trim());
if (!rows.length) { console.log("[]"); process.exit(0); }
const headers = rows[0];
const objs = rows.slice(1).map((r) => {
  const o = {};
  headers.forEach((h, i) => { o[h] = r[i] ?? ""; });
  return o;
});
console.log(JSON.stringify(objs, null, 2));
