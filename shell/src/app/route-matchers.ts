import { UrlMatcher, UrlSegment } from '@angular/router';

/**
 * Matches any URL that begins with `prefix` and consumes ALL of its segments.
 *
 * This is the key to letting a micro-frontend own its own sub-routes: the shell
 * route matches `/mf-wc`, `/mf-wc/shipments`, `/mf-wc/shipments/123`, … with a
 * single route config, so the wrapper component (and the embedded web
 * component) stays mounted while the MFE's internal router drives the deeper
 * segments and writes them into the browser URL.
 *
 * Mirrors `startsWith` from @angular-architects/module-federation-tools.
 */
export function startsWith(prefix: string): UrlMatcher {
  return (url: UrlSegment[]) => {
    const fullUrl = url.map(u => u.path).join('/');
    return fullUrl.startsWith(prefix) ? { consumed: url } : null;
  };
}
