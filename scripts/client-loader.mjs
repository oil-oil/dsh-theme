import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createContext, runInContext } from "node:vm";

// 已核对 DSH 0.1.2-rc.1 的 Web 平台表；只提供本插件使用的三个共享模块。
export const SHARED_MODULES = [
  "react",
  "react/jsx-runtime",
  "@deepseek-ai/dsh-client-store",
];

export function clientRequires(source) {
  return [...new Set([...source.matchAll(/\brequire\s*\(\s*["']([^"']+)["']\s*\)/g)]
    .map((match) => match[1]))].sort();
}

export function validateClientRequires(source) {
  for (const specifier of clientRequires(source)) {
    assert.ok(SHARED_MODULES.includes(specifier), `客户端依赖不在已验证的宿主模块表中：${specifier}`);
  }
}

// 使用官方发布包中的真实 ModuleLoader，避免宽松的 require mock 掩盖缺失模块。
export async function createClientLoader() {
  const require = process.env.DSH_SMOKE_RUNTIME_ROOT
    ? createRequire(resolve(process.env.DSH_SMOKE_RUNTIME_ROOT, "package.json"))
    : createRequire(new URL("../package.json", import.meta.url));
  const facade = {
    mode: "queue",
    pendingQueue: [],
    load(registration) { this.pendingQueue.push(registration); },
  };
  const storage = new Map();
  const sandbox = createContext({
    window: { __ModuleLoader__: facade },
    console,
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
  });
  const runtimePath = require.resolve("@deepseek-ai/dsh-client-modules/client");
  runInContext(await readFile(runtimePath, "utf8"), sandbox, { filename: runtimePath });
  assert.equal(facade.pendingQueue.length, 1);
  const registration = facade.pendingQueue.shift();
  const bootstrap = registration.factory((specifier) => {
    throw new Error(`ModuleLoader 引导新增了未经验证的依赖：${specifier}`);
  });
  const staticModules = Object.fromEntries(await Promise.all(SHARED_MODULES.map(async (specifier) => [
    specifier,
    await import(pathToFileURL(require.resolve(specifier)).href),
  ])));
  const modules = bootstrap.createClientModuleSystem(facade, {
    id: registration.id,
    exports: bootstrap,
  }, {
    boot: { rev: "dsh-theme-smoke", entries: [], batches: [] },
    staticModules,
    loadBundle: async (url) => { throw new Error(`测试不应加载未声明的远程 bundle：${url}`); },
  });

  return {
    modules,
    storage,
    async load(source, id = "dsh-theme") {
      runInContext(source, sandbox, { filename: `${id}/client.js` });
      return modules.import(id);
    },
  };
}
