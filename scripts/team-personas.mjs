import fs from "node:fs";
const p = "content/team.ts";
let s = fs.readFileSync(p, "utf8");
s = s.replace("  description: string;\n};", "  description: string;\n  persona: string;\n  /** Add a verified name here when the roster is signed off. */\n  person?: { name: string; credit?: string };\n};");
const personas = {
  Direction: "The one who sees the whole film before a single frame exists.",
  Cinematography: "The one who decides what the light is allowed to touch.",
  Editing: "The one who finds the film hiding inside the footage.",
  Sound: "The one who builds the room you cannot see.",
  Writing: "The one who starts the argument on paper.",
  Design: "The one who makes you look before you press play.",
  Production: "The one who keeps the whole room standing.",
};
for (const [role, persona] of Object.entries(personas)) {
  const marker = `    role: "${role}",`;
  const idx = s.indexOf(marker);
  if (idx < 0) throw new Error("missing " + role);
  const descStart = s.indexOf("    description:", idx);
  const descEnd = s.indexOf("  },", descStart);
  s = s.slice(0, descEnd) + `    persona:\n      "${persona}",\n` + s.slice(descEnd);
}
fs.writeFileSync(p, s);
console.log("ok");
