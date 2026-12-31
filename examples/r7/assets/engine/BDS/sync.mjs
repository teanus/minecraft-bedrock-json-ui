// Запуск на компьютере администратора. Bedrock использует готовый scripts/screens.js.
import { readFileSync, writeFileSync } from "node:fs";

const source = new URL("../screens.json", import.meta.url);
const output = new URL("./BP/scripts/screens.js", import.meta.url);
const screens = JSON.parse(readFileSync(source, "utf8").replace(/^\uFEFF/, ""));
if (!screens.home) throw new Error("Отсутствует меню home");
for (const [id, view] of Object.entries(screens)) {
  if (typeof view.title !== "string" || typeof view.body !== "string" ||
      !Array.isArray(view.buttons)) throw new Error("Проверьте меню " + id);
  for (const [i, b] of view.buttons.entries()) {
    if (typeof b.text !== "string" || typeof b.action !== "string" ||
        (b.action.startsWith("open:") && !Object.hasOwn(screens, b.action.slice(5)))) {
      throw new Error("Проверьте кнопку " + id + "[" + i + "]");
    }
  }
}
writeFileSync(output, "export default " + JSON.stringify(screens, null, 2) + ";\n", "utf8");
console.log("Обновлён BP/scripts/screens.js");
