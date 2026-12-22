import { test } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { installMediaGuard } from "../lib/media-guard.ts";

const prefixes = ["", "/en", "/de", "/fr", "/es", "/it"];
const article = "ą".repeat(400);

function page(t, body, path = "/historia") {
  const { window } = new JSDOM(
    `<link rel="canonical" href="https://alaudis.eu${path}?source=test#fragment"><main>${body}</main>`,
    { url: "https://preview.example" + path },
  );
  const { document } = window;
  const stop = installMediaGuard(document, path);
  t.after(() => { stop?.(); window.close(); });
  const find = selector => document.querySelector(selector);
  function copy(selector = "main", target = "body", offset = 0) {
    const range = document.createRange();
    range.selectNodeContents(find(selector));
    if (offset) range.setStart(find(selector).firstChild, offset);
    const selection = document.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    const original = selection.toString();
    const event = new window.Event("copy", { bubbles: true, cancelable: true });
    const data = new Map();
    Object.defineProperty(event, "clipboardData", { value: { setData: data.set.bind(data) } });
    find(target).dispatchEvent(event);
    assert.equal(selection.toString(), original);
    assert.equal(event.defaultPrevented, data.has("text/plain"));
    return data.get("text/plain");
  }
  const allowed = (selector, type) => find(selector).dispatchEvent(
    new window.Event(type, { bubbles: true, cancelable: true }),
  );
  return { find, copy, allowed, stop };
}

test("Dokładnie 400 znaków otrzymuje kanoniczny adres danego języka bez parametrów", t => {
  for (const prefix of prefixes) {
    const path = prefix + "/historia";
    const { copy, find } = page(t, `<p>${article}</p>`, path);
    assert.equal(copy("p", "body", 1), undefined);
    assert.equal(copy("p"), `${article}\n\nALAUDIS · https://alaudis.eu${path}`);
    find("link").href = "https://alaudis.eu.example/historia";
    assert.equal(copy(), undefined);
    find("link").remove();
    assert.equal(copy(), undefined);
  }
});

test("Do progu liczy się treść artykułu, również przy zaznaczeniu całej strony", t => {
  const { copy, find } = page(t, `<nav>Menu</nav><p>${article.slice(1)}</p><footer>Kontakt</footer>`);
  assert.equal(copy("body"), undefined);
  find("p").insertAdjacentHTML("afterend", "<p>!</p>");
  assert.equal(copy("body"), `Menu${article.slice(1)}!Kontakt\n\nALAUDIS · https://alaudis.eu/historia`);
});

test("Formularze, kontakty i konfiguracje pozostają bez dopisków", t => {
  const { copy, find } = page(t, `<form>${article}<input></form><address>${article}</address>
    <a href="tel:123">${article}</a><a href="mailto:a@example.com">${article}</a>
    <div contenteditable>${article}</div>`);
  assert.equal(copy(), undefined);
  find("main").insertAdjacentHTML("beforeend", `<p>${article}</p>`);
  find("input").focus();
  assert.equal(copy("p"), undefined);
  for (const prefix of prefixes) {
    for (const route of ["/kontakt", "/konfigurator"]) {
      assert.equal(page(t, article, prefix + route).copy(), undefined);
    }
  }
});

test("Ochrona obejmuje zdjęcia i dodane później filmy, bez blokowania klawiatury i pól", t => {
  const { allowed, find, stop } = page(t, '<img><form><img><textarea></textarea></form><p>Treść</p>');
  for (const type of ["contextmenu", "dragstart"]) {
    assert.equal(allowed("img", type), false);
    assert.equal(allowed("form img", type), true);
    assert.equal(allowed("p", type), true);
  }
  assert.equal(allowed("img", "keydown"), true);
  assert.equal(allowed("textarea", "paste"), true);
  find("main").insertAdjacentHTML("beforeend", '<video controlslist="nofullscreen"></video>');
  allowed("video", "loadstart");
  allowed("video", "loadstart");
  assert.equal(find("video").getAttribute("controlslist"), "nofullscreen nodownload");
  stop();
  assert.equal(allowed("img", "contextmenu"), true);
  assert.equal(find("body").classList.contains("public-media"), false);
});

test("Panel galerii nie włącza żadnego z utrudnień", t => {
  const { allowed, find, copy } = page(t, `<img><video></video>${article}`, "/panel-galerii/structure");
  assert.equal(find("body").classList.contains("public-media"), false);
  assert.equal(find("video").hasAttribute("controlslist"), false);
  assert.equal(allowed("img", "dragstart"), true);
  assert.equal(allowed("img", "contextmenu"), true);
  assert.equal(copy(), undefined);
});
