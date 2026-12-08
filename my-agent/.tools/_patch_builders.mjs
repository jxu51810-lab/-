import { readFileSync, writeFileSync } from "node:fs";
const BT = String.fromCharCode(96);
for (const f of [".tools/build_ch15_structure.mjs", ".tools/build_ch16_structure.mjs"]) {
  let t = readFileSync(f, "utf8");
  const before = t;
  t = t.replace("card.location.match(/" + BT + "([^" + BT + "]+)" + BT + "/)", '(card.location ?? "").match(/' + BT + "([^" + BT + "]+)" + BT + "/)");
  if (t !== before) { writeFileSync(f, t, "utf8"); console.log(f, "patched"); }
  else console.log(f, "NO MATCH");
}
