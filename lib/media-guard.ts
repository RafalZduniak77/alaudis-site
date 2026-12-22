const interactive = 'form,input,textarea,select,[contenteditable],[role="textbox"],a[href^="tel:"],a[href^="mailto:"]';
const preserve = interactive + ',header,footer,nav,address,button,script,style,noscript,[hidden],[aria-hidden="true"]';
const creditThreshold = 400;

export function installMediaGuard(document: Document, pathname: string) {
  if (!document.defaultView || pathname.startsWith("/panel-galerii")) return;
  const { Element, HTMLVideoElement, NodeFilter } = document.defaultView;

  function preventSave(event: Event) {
    const target = event.target;
    if (!(target instanceof Element) || target.closest(interactive)) return;
    if (target.closest("img,video")) event.preventDefault();
  }

  function protectPlayer(target: EventTarget | null) {
    if (!(target instanceof HTMLVideoElement) || target.closest(interactive)) return;
    const controls = target.getAttribute("controlslist") || "";
    if (!controls.split(/\s+/).includes("nodownload")) target.setAttribute("controlslist", (controls + " nodownload").trim());
  }

  function onLoadStart(event: Event) {
    protectPlayer(event.target);
  }

  // Zaznaczenie całej strony obejmuje też menu, stopkę i formularze wewnątrz <main>.
  // Liczymy tylko zaznaczoną część tekstu głównego, bez zmiany samego zaznaczenia.
  function enoughMainText(main: HTMLElement, range: Range) {
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    let text = "";
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!range.intersectsNode(node) || node.parentElement?.closest(preserve)) continue;
      const start = node === range.startContainer ? range.startOffset : 0;
      const end = node === range.endContainer ? range.endOffset : undefined;
      text += (node.nodeValue || "").slice(start, end);
      if (text.trim().length >= creditThreshold) return true;
    }
    return false;
  }

  function creditSource(event: ClipboardEvent) {
    if (event.defaultPrevented || !event.clipboardData || document.activeElement?.closest(interactive)) return;
    if (event.target instanceof Element && event.target.closest(preserve)) return;
    const selection = document.getSelection();
    const main = document.querySelector("main");
    if (selection?.rangeCount !== 1 || selection.isCollapsed || !main) return;
    const text = selection.toString();
    if (text.trim().length < creditThreshold || !enoughMainText(main, selection.getRangeAt(0))) return;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    if (!canonical?.startsWith("https://alaudis.eu/")) return;
    event.clipboardData.setData("text/plain", text + "\n\nALAUDIS · " + canonical.split(/[?#]/)[0]);
    event.preventDefault();
  }

  document.body.classList.add("public-media");
  document.querySelectorAll("video").forEach(protectPlayer);
  document.addEventListener("loadstart", onLoadStart, true);
  document.addEventListener("contextmenu", preventSave);
  document.addEventListener("dragstart", preventSave);
  // Dane kontaktowe i własna konfiguracja klienta mają pozostać bez dopisków.
  if (!/^\/(?:(?:en|de|fr|es|it)\/)?(?:kontakt|konfigurator)\/?$/.test(pathname)) {
    document.addEventListener("copy", creditSource);
  }
  return () => {
    document.body.classList.remove("public-media");
    document.removeEventListener("loadstart", onLoadStart, true);
    document.removeEventListener("contextmenu", preventSave);
    document.removeEventListener("dragstart", preventSave);
    document.removeEventListener("copy", creditSource);
  };
}
