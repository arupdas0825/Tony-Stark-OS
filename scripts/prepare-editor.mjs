import { cp, mkdir } from "node:fs/promises";

const output = new URL("../public/vendor/monaco/", import.meta.url);
const source = new URL("../node_modules/monaco-editor/", import.meta.url);
await mkdir(output, { recursive: true });
await cp(new URL("min/vs/", source), new URL("vs/", output), { recursive: true });
await cp(new URL("LICENSE", source), new URL("LICENSE", output));
