import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { createClientLoader, validateClientRequires } from "./client-loader.mjs";

const legacyBundle = `window.__ModuleLoader__.load({
  id: "legacy-theme",
  factory: (require) => require("@deepseek-ai/dsh-client-runtime/client")
});`;

test("构建检查拒绝旧版 runtime 引用", () => {
  assert.throws(() => validateClientRequires(legacyBundle), /dsh-client-runtime\/client/);
});

test("真实 ModuleLoader 可复现旧版插件的加载失败", async () => {
  const loader = await createClientLoader();
  await assert.rejects(loader.load(legacyBundle, "legacy-theme"), /missed the module table/);
});

test("发布产物可加载、更新主题、保存设置并释放覆盖", async () => {
  const source = await readFile(new URL("../lib/client.js", import.meta.url), "utf8");
  validateClientRequires(source);
  const loader = await createClientLoader();
  const plugin = await loader.load(source);
  assert.equal(typeof plugin.apply, "function");
  assert.deepEqual([...plugin.inject].sort(), ["locale", "slots", "theme"]);

  const disposers = [];
  const overrides = new Map();
  const events = new Map();
  let page;
  let component;
  let dictionary;
  let snapshot = { preference: "system", active: { colorScheme: "light" } };
  plugin.apply({
    effect(setup) { disposers.push(setup()); },
    on(name, listener) {
      events.set(name, listener);
      disposers.push(() => events.delete(name));
    },
    locale: {
      register(namespace, values) {
        dictionary = { namespace, values };
        return () => { dictionary = undefined; };
      },
      bind: () => (key) => dictionary.values.zh[key],
    },
    theme: {
      overrideTokens(owner, tokens) {
        assert.equal(owner, "dsh-theme");
        const id = Symbol(owner);
        overrides.set(id, tokens);
        return () => overrides.delete(id);
      },
      getTheme: () => snapshot,
      setTheme(preference) {
        snapshot = { preference, active: { colorScheme: preference } };
        events.get("theme/change")(snapshot);
      },
    },
    slots: {
      inject(name, register) {
        assert.equal(name, "settings.section");
        return register();
      },
      register(options, view) { page = options; component = view; },
    },
  });

  assert.equal(page.name, "settings.section");
  assert.equal(page.id, "dsh-theme");
  assert.equal(typeof component, "function");
  assert.equal(dictionary.namespace, "dsh.theme");
  assert.equal(typeof page.label(), "string");
  const store = page.store.create();
  const actions = page.inject(store.actions);
  let notifications = 0;
  const unsubscribe = store.subscribe(() => { notifications += 1; });
  actions.setColor("lightAccent", "#123456");
  actions.setTypography("uiFontSize", 16);
  actions.setTheme("dark");

  assert.equal(store.getSnapshot().settings.lightAccent, "#123456");
  assert.equal(store.getSnapshot().settings.uiFontSize, 16);
  assert.equal(store.getSnapshot().activeScheme, "dark");
  assert.equal(store.getSnapshot().saveStatus, "idle");
  assert.ok(notifications > 0);
  assert.equal(overrides.size, 1);
  assert.equal([...overrides.values()][0]["--dsw-alias-state-business-primary"].light, "#123456");
  assert.equal(JSON.parse(loader.storage.get("dsh-theme/settings/v1")).uiFontSize, 16);

  // 插件退出时必须释放主题覆盖和监听。
  for (const dispose of disposers.reverse()) dispose?.();
  unsubscribe();
  assert.equal(overrides.size, 0);
  assert.equal(events.size, 0);
  assert.equal(dictionary, undefined);
});
