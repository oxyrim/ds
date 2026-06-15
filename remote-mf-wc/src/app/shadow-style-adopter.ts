/**
 * Shadow DOM + PrimeNG bridge.
 *
 * PrimeNG injects component CSS into <head> with `data-primeng-style-id`. Those
 * rules cannot pierce a shadow boundary, so a PrimeNG component rendered inside
 * a ShadowDom-encapsulated Angular component renders unstyled. This copies every
 * PrimeNG stylesheet into the host's `shadowRoot.adoptedStyleSheets` and keeps
 * the list in sync as PrimeNG lazily injects more (e.g. for newly-rendered
 * component types).
 *
 * Pass the component's host element (`elementRef.nativeElement`). Each
 * ShadowDom component owns its own shadow root, so call this from every routed
 * page that uses PrimeNG. Returns the observer so the caller can disconnect it
 * in ngOnDestroy.
 */
export function adoptPrimeNgStyles(host: Element): MutationObserver | undefined {
  const shadowRoot = (host as HTMLElement).shadowRoot;
  if (!shadowRoot?.adoptedStyleSheets) {
    return undefined;
  }

  const sync = () => {
    const sheets: CSSStyleSheet[] = [];
    for (const sheet of Array.from(document.styleSheets)) {
      const owner = sheet.ownerNode as Element | null;
      if (!owner?.hasAttribute('data-primeng-style-id')) {
        continue;
      }
      try {
        const css = Array.from(sheet.cssRules).map(r => r.cssText).join('\n');
        const constructed = new CSSStyleSheet();
        constructed.replaceSync(css);
        sheets.push(constructed);
      } catch {
        // Cross-origin / restricted sheet — skip.
      }
    }
    shadowRoot.adoptedStyleSheets = sheets;
  };

  sync();
  const observer = new MutationObserver(sync);
  observer.observe(document.head, { childList: true });
  return observer;
}
