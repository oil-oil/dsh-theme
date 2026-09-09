import { readFile, stat } from "node:fs/promises";
import { clientRequires, validateClientRequires } from "./client-loader.mjs";

const clientPath = new URL("../lib/client.js", import.meta.url);
const hostPath = new URL("../lib/index.js", import.meta.url);
const budget = 240_000;

const [{ size }, client, host] = await Promise.all([
  stat(clientPath),
  readFile(clientPath, "utf8"),
  readFile(hostPath, "utf8"),
]);

if (size > budget) {
  throw new Error(`Client bundle is ${size} bytes, over ${budget} bytes`);
}

for (const forbidden of ["@workspace/ui", "pail-host", "data-pail-ui"]) {
  if (client.includes(forbidden) || host.includes(forbidden)) {
    throw new Error(`Build still contains unrelated dependency: ${forbidden}`);
  }
}

if (!client.includes('id: "dsh-theme"')) {
  throw new Error("Client bundle does not register dsh-theme");
}

validateClientRequires(client);

console.log(`客户端产物已验证：${size} 字节；共享模块：${clientRequires(client).join(", ")}`);
