import fs from "node:fs";
const p = "content/team.ts";
let s = fs.readFileSync(p, "utf8");
s = s.replace("  description: string;\n};", "  description: string;\n  persona: string;\n  /** Add a verified name here when the roster is signed off. */\n  person?: { name: string; credit?: string };\n};");
const personas = {
  Direction: "The one who sees the whole film before a single frame exists.",
  Videography: "The one who decides what the light is allowed to touch.",
  Photography: "The one who finds the moment everyone else walked past.",
  "Video Editing": "The one who finds the film hiding inside the footage.",
  Hosting: "The one who makes the room lean in.",
  "VFX & Motion Graphics": "The one who makes the impossible look effortless.",
  "Graphic Design": "The one who makes an idea visible before the first frame is shot.",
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
