import { readFileSync, writeFileSync } from "node:fs";
let t = readFileSync(".tools/_derive_structure.mjs", "utf8");
const target = String.fromCharCode(96) + "([^" + String.fromCharCode(96) + "]+)" + String.fromCharCode(96);
if (!t.includes('(card.location ?? "").match')) {
  t = t.replace('card.location.match(/' + target + '/)', '(card.location ?? "").match(/' + target + '/)');
  writeFileSync(".tools/_derive_structure.mjs", t, "utf8");
  console.log("patched");
} else console.log("already patched");
