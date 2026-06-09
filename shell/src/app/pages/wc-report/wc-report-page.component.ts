import { Component } from '@angular/core';

@Component({
  selector: 'app-wc-report-page',
  standalone: true,
  template: `
    <div class="report">
      <header class="report__header">
        <h1 class="report__title">Web Component MFE — Architecture Report</h1>
        <p class="report__meta">Angular 19 (WC) + Angular 21 (Shell) · Shadow DOM · CustomEvents</p>
      </header>

      <!-- Q1 -->
      <section class="card">
        <div class="card__q">
          <span class="q-num">Q1</span>
          Does web component MFE allow the shell and microfrontend to run different versions of Angular?
        </div>
        <div class="card__verdict card__verdict--yes">✓ Yes — completely independent runtimes</div>
        <div class="card__body">
          <p>
            Unlike Module Federation (which shares a single Angular runtime via <code>singleton: true</code>),
            a Web Component MFE bundles its <strong>own copy of Angular</strong> into the output JS.
            The shell never sees Angular 19; the WC never sees Angular 21.
            Each runtime bootstraps independently — the shell loads the WC bundle as a plain
            <code>&lt;script type="module"&gt;</code> tag and then uses
            <code>&lt;wc-change-detection-demo&gt;</code> as a standard HTML element.
          </p>
          <ul>
            <li>Angular 19 WC bundle: <code>~350 kB</code> (dev, gzip ~90 kB)</li>
            <li>Shell's Angular 21 is completely separate — no shared chunk</li>
            <li>Any framework (React, Vue, Svelte, Lit, plain JS) can host the element</li>
            <li>Tested in this POC: Angular 21 shell + Angular 19 WC running simultaneously on the same page</li>
          </ul>
          <div class="callout callout--info">
            <strong>Trade-off:</strong> Bundle duplication. Zone.js, RxJS, and the Angular core are
            included twice. Use this approach when version independence matters more than bundle size,
            or when the WC is served to many different host applications.
          </div>
        </div>
      </section>

      <!-- Q2 -->
      <section class="card">
        <div class="card__q">
          <span class="q-num">Q2</span>
          Does web component automatically prevent CSS bleed — from shell into MFE and MFE into shell?
        </div>
        <div class="card__verdict card__verdict--yes">✓ Yes — Shadow DOM creates a hard CSS boundary</div>
        <div class="card__body">
          <p>
            <code>ViewEncapsulation.ShadowDom</code> in Angular activates the browser's native
            <strong>Shadow DOM</strong>. This is a two-way hard boundary:
          </p>
          <table class="table">
            <thead>
              <tr>
                <th>Direction</th>
                <th>Without Shadow DOM</th>
                <th>With Shadow DOM (this WC)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Shell CSS → WC</td>
                <td class="bad">Bleeds in — global rules like <code>.btn</code>, PrimeNG styles all cascade into the MFE</td>
                <td class="good">Blocked — shadow root is opaque to the document's stylesheet cascade</td>
              </tr>
              <tr>
                <td>WC CSS → Shell</td>
                <td class="bad">Bleeds out — component styles pollute global scope</td>
                <td class="good">Blocked — scoped to the shadow root, invisible outside</td>
              </tr>
            </tbody>
          </table>
          <ul>
            <li>The WC's inner styles (<code>.counter__row</code>, <code>.btn</code>, etc.) are completely invisible to the shell's DOM inspector scope</li>
            <li>The shell's PrimeNG theme, Tailwind utilities, or any global CSS cannot reach inside the shadow root</li>
            <li>Only <strong>CSS custom properties (variables)</strong> that are explicitly inherited pierce the boundary — this is the intentional escape hatch used by design token systems</li>
          </ul>
          <div class="callout callout--warn">
            <strong>Escape hatch:</strong> CSS custom properties (e.g. <code>--p-primary-color</code>)
            DO inherit through shadow boundaries by design. This can be used intentionally to allow
            theme tokens to flow in from the shell, but requires explicit opt-in from the WC author.
          </div>
        </div>
      </section>

      <!-- Q3 -->
      <section class="card">
        <div class="card__q">
          <span class="q-num">Q3</span>
          How easy is it to communicate from shell → MFE and MFE → shell?
        </div>
        <div class="card__verdict card__verdict--medium">◑ Straightforward — standard DOM APIs</div>
        <div class="card__body">

          <h4 class="sub-heading">Shell → MFE (HTML attributes / properties)</h4>
          <p>
            The shell sets HTML attributes on the custom element tag.
            Angular Elements maps these to <code>@Input()</code> bindings automatically.
          </p>
          <pre class="code">// Shell template (Angular 21)
&lt;wc-change-detection-demo
  [attr.theme]="dark ? 'dark' : 'light'"
  [attr.title-text]="currentTitle"&gt;
&lt;/wc-change-detection-demo&gt;

// WC component (Angular 19)
&#64;Input() theme = 'light';
&#64;Input('title-text') titleText = 'Demo';</pre>

          <h4 class="sub-heading">MFE → Shell (CustomEvents)</h4>
          <p>
            The WC dispatches browser-native <code>CustomEvent</code>s on its host element.
            The shell listens with standard <code>addEventListener</code> or Angular's
            <code>(eventName)</code> binding syntax. Events bubble through the shadow boundary.
          </p>
          <pre class="code">// WC emits (Angular 19) — Angular Elements auto-dispatches @Output() as CustomEvent
&#64;Output() countChanged = new EventEmitter&lt;&#123; source: string; count: number &#125;&gt;();

// Shell listens (Angular 21)
wcElement.addEventListener('countChanged', (e) =&gt; &#123;
  console.log(e.detail); // &#123; source: 'default', count: 5 &#125;
&#125;);</pre>

          <table class="table">
            <thead><tr><th>Concern</th><th>Rating</th><th>Notes</th></tr></thead>
            <tbody>
              <tr><td>Shell → WC: primitives (string, number)</td><td class="good">Easy</td><td>HTML attribute → <code>@Input()</code> automatic via Angular Elements</td></tr>
              <tr><td>Shell → WC: objects / arrays</td><td class="medium">Medium</td><td>Must use JS property assignment (<code>el.myProp = value</code>), not HTML attributes (attributes are strings only)</td></tr>
              <tr><td>WC → Shell: events with simple payload</td><td class="good">Easy</td><td><code>@Output()</code> auto-dispatched as <code>CustomEvent(name, &#123; detail &#125;)</code></td></tr>
              <tr><td>WC → Shell: complex reactive state</td><td class="medium">Medium</td><td>Shared state requires a message-bus pattern or URL params — no shared DI</td></tr>
              <tr><td>Type safety across the boundary</td><td class="bad">Manual</td><td>No TypeScript types cross the WC boundary; must document the contract externally</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Q4 -->
      <section class="card">
        <div class="card__q">
          <span class="q-num">Q4</span>
          Does a WC-based MFE allow different versions of libraries (e.g. PrimeNG, RxJS)?
        </div>
        <div class="card__verdict card__verdict--yes">✓ Yes — each WC bundle is fully self-contained</div>
        <div class="card__body">
          <p>
            Because each WC ships its own bundle, there is <strong>no shared module registry</strong>
            (unlike Module Federation's <code>shared: &#123; singleton: true &#125;</code>).
            Every library — PrimeNG, RxJS, Lodash, D3, anything — is bundled independently.
          </p>
          <table class="table">
            <thead>
              <tr><th>Library</th><th>Shell version</th><th>WC can use</th><th>Conflict?</th></tr>
            </thead>
            <tbody>
              <tr><td>Angular core</td><td>21.x</td><td>19.x</td><td class="good">None — separate runtimes</td></tr>
              <tr><td>RxJS</td><td>7.x</td><td>6.x or 7.x</td><td class="good">None — no sharing</td></tr>
              <tr><td>PrimeNG</td><td>21.x</td><td>17.x or 19.x</td><td class="good">None — Shadow DOM prevents style conflicts</td></tr>
              <tr><td>Zone.js</td><td>0.15.x</td><td>0.14.x</td><td class="medium">Potential: both patch the same globals (<code>setTimeout</code> etc). Multiple Zone patches stack but usually coexist</td></tr>
            </tbody>
          </table>
          <div class="callout callout--warn">
            <strong>Zone.js caveat:</strong> Both Zone.js instances patch the same browser globals
            (<code>setTimeout</code>, <code>Promise</code>, etc.). Two separate Zone patches on the
            same global generally work but can occasionally interfere with error propagation or
            async task tracking. Mitigation: zoneless Angular (signals + <code>provideExperimentalZonelessChangeDetection</code>)
            in either app eliminates this concern.
          </div>
        </div>
      </section>

      <!-- PrimeNG in Shadow DOM -->
      <section class="card card--primeng">
        <div class="card__q">
          <span class="q-num q-num--violet">⬡</span>
          Using PrimeNG inside a Shadow DOM Web Component
        </div>

        <div class="card__body">
          <p>
            PrimeNG components work inside a Shadow DOM WC, but three structural
            issues must be understood and resolved. The live demo at
            <strong>/wc-demo</strong> shows each problem and fix interactively.
          </p>

          <!-- PROBLEM 1 -->
          <div class="issue-block issue-block--red">
            <div class="issue-block__header">
              <span class="issue-num">Problem 1</span>
              <strong>Style injection mismatch — PrimeNG components render unstyled</strong>
            </div>
            <p>
              PrimeNG dynamically injects component CSS (<code>.p-button &#123;…&#125;</code>,
              <code>.p-tag &#123;…&#125;</code>, etc.) into <code>&lt;head&gt;</code> at runtime
              via its internal <code>StyleManager</code>. The Shadow DOM boundary is
              opaque to the document cascade — those <code>&lt;head&gt;</code> rules
              can never reach elements inside the shadow root.
            </p>
            <p>
              <strong>Result:</strong> PrimeNG components render their HTML structure
              correctly, but all structural CSS (layout, padding, border-radius, colours)
              is missing. The components look completely unstyled.
            </p>
            <p class="note">
              CSS <em>custom properties</em> (<code>--p-primary-color</code>, etc.) still
              work because they inherit through the shadow boundary by spec — only
              regular class/element rules are blocked.
            </p>

            <div class="fix-block">
              <span class="fix-label">Fix — Constructable Stylesheets + MutationObserver</span>
              <p>
                Convert each PrimeNG <code>&lt;style&gt;</code> tag in <code>&lt;head&gt;</code>
                to a <code>CSSStyleSheet</code> object and assign it to
                <code>shadowRoot.adoptedStyleSheets</code>. A <code>MutationObserver</code>
                keeps the list in sync as PrimeNG lazily injects styles for
                newly-rendered component types.
              </p>
              <pre class="code">// In the Shadow DOM root component
export class WcRootComponent implements AfterViewInit, OnDestroy &#123;
  private el = inject(ElementRef);
  private observer?: MutationObserver;

  ngAfterViewInit(): void &#123;
    const shadowRoot = this.el.nativeElement.shadowRoot;
    if (!shadowRoot?.adoptedStyleSheets) return;

    const syncSheets = () =&gt; &#123;
      const sheets: CSSStyleSheet[] = [];
      for (const sheet of Array.from(document.styleSheets)) &#123;
        const owner = sheet.ownerNode as Element | null;
        // PrimeNG marks each injected &lt;style&gt; with data-primeng-style-id
        if (!owner?.hasAttribute('data-primeng-style-id')) continue;
        try &#123;
          const css = new CSSStyleSheet();
          css.replaceSync(
            Array.from(sheet.cssRules).map(r =&gt; r.cssText).join('\n')
          );
          sheets.push(css);
        &#125; catch &#123;&#125; // cross-origin sheets throw — skip
      &#125;
      shadowRoot.adoptedStyleSheets = sheets;
    &#125;;

    syncSheets(); // adopt existing sheets immediately

    // Watch for sheets PrimeNG injects later (lazy component rendering)
    this.observer = new MutationObserver(syncSheets);
    this.observer.observe(document.head, &#123; childList: true &#125;);
  &#125;

  ngOnDestroy(): void &#123; this.observer?.disconnect(); &#125;
&#125;</pre>
              <p class="note">
                <strong>Browser support:</strong> Constructable Stylesheets are
                supported in all modern browsers (Chrome 73+, Firefox 101+,
                Safari 16.4+). For older targets, fall back to cloning
                <code>&lt;style&gt;</code> nodes directly into the shadow root.
              </p>
            </div>
          </div>

          <!-- PROBLEM 2 -->
          <div class="issue-block issue-block--amber">
            <div class="issue-block__header">
              <span class="issue-num issue-num--amber">Problem 2</span>
              <strong>Token conflict — two <code>providePrimeNG()</code> calls both write to <code>:root</code></strong>
            </div>
            <p>
              When both the shell and the WC call <code>providePrimeNG()</code>,
              each Angular runtime injects its own set of <code>--p-*</code> CSS
              custom properties onto <code>:root</code>. Whichever app initialises
              last overwrites the other's brand tokens.
            </p>
            <p>
              <strong>Result:</strong> The shell's carefully tuned primary colour,
              surface palette, or typography tokens can be silently replaced by
              the WC's default Aura values — or vice versa.
            </p>

            <div class="fix-block">
              <span class="fix-label">Fix — CSS <code>&#64;layer</code> priority</span>
              <p>
                Configure the WC's PrimeNG to write its tokens inside a named
                CSS layer. Unlayered rules (the shell's tokens) always win over
                layered ones regardless of declaration order.
              </p>
              <pre class="code">// remote-wc-demo/src/app/app.config.ts
providePrimeNG(&#123;
  theme: &#123;
    preset: WcPreset,
    options: &#123;
      darkModeSelector: '[data-theme="dark"]',
      cssLayer: &#123;
        name: 'wc-primeng',          // WC tokens go into this layer
        order: 'reset, wc-primeng'   // shell's unlayered rules win
      &#125;
    &#125;
  &#125;
&#125;)</pre>
              <p>
                With this config the shell defines <code>--p-primary-color: #2563eb</code>
                outside any layer; the WC defines the same variable inside
                <code>&#64;layer wc-primeng</code>. The shell's declaration always wins,
                preserving the unified brand across both apps.
              </p>
            </div>

            <div class="fix-block fix-block--alt">
              <span class="fix-label">Alternative fix — <code>theme: false</code> (zero token injection)</span>
              <p>
                If the WC should entirely defer to the shell for all design tokens,
                disable the WC's own theme injection. PrimeNG components inside
                the WC will read whatever <code>--p-*</code> values are on <code>:root</code>
                (supplied by the shell).
              </p>
              <pre class="code">// Only viable when the WC is always hosted inside the shell
providePrimeNG(&#123; theme: false &#125;)</pre>
              <p class="note">
                Drawback: the WC won't look right in standalone mode —
                no shell means no tokens. Use <code>&#64;layer</code> if the WC
                must also run independently.
              </p>
            </div>
          </div>

          <!-- PROBLEM 3 -->
          <div class="issue-block issue-block--blue">
            <div class="issue-block__header">
              <span class="issue-num issue-num--blue">Problem 3</span>
              <strong>Overlays escape the shadow root — Tooltip, Dialog, Popover render in <code>document.body</code></strong>
            </div>
            <p>
              PrimeNG overlay components (Tooltip, Dialog, ConfirmPopup, etc.)
              append their DOM to <code>document.body</code> by default, not to
              the shadow root. This is intentional — it allows overlays to break
              out of overflow-hidden containers — but it means overlay elements
              live outside the shadow boundary.
            </p>
            <table class="table">
              <thead><tr><th>Consequence</th><th>Detail</th></tr></thead>
              <tbody>
                <tr>
                  <td>Overlay styling</td>
                  <td>Works fine — overlays sit in the document, where PrimeNG's <code>&lt;head&gt;</code> styles apply normally</td>
                </tr>
                <tr>
                  <td>WC custom styles</td>
                  <td class="bad">Don't apply — shadow root styles can't reach <code>body</code></td>
                </tr>
                <tr>
                  <td>Token inheritance</td>
                  <td>Works — <code>--p-*</code> tokens from <code>:root</code> are available everywhere</td>
                </tr>
                <tr>
                  <td>Dark mode</td>
                  <td>Works if <code>darkModeSelector</code> targets <code>&lt;html&gt;</code> (<code>[data-theme="dark"]</code>)</td>
                </tr>
              </tbody>
            </table>

            <div class="fix-block">
              <span class="fix-label">Fix — <code>[appendTo]</code> for supported components</span>
              <p>
                Some PrimeNG overlay components accept an <code>[appendTo]</code>
                input. Passing the shadow root element redirects the overlay DOM
                back into the shadow boundary.
              </p>
              <pre class="code">// In the WC component class
shadowRoot = this.el.nativeElement.shadowRoot;

// In the template
&lt;p-dialog [appendTo]="shadowRoot" ... /&gt;</pre>
              <p class="note">
                <strong>Limitation:</strong> <code>pTooltip</code> (directive) does not
                support <code>[appendTo]</code>. Tooltip DOM always goes to
                <code>body</code>. For the WC demo this is acceptable — the tooltip
                uses the shell's PrimeNG tokens and looks visually consistent.
                For a fully isolated WC, replace PrimeNG tooltips with a
                custom Shadow-DOM-native tooltip.
              </p>
            </div>
          </div>

          <!-- Quick-ref table -->
          <h4 class="sub-heading" style="margin-top: 1.25rem">Quick-reference: all three problems</h4>
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Problem</th>
                <th>Root cause</th>
                <th>Fix</th>
                <th>Effort</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>Unstyled PrimeNG components</td>
                <td>CSS injected into <code>&lt;head&gt;</code>, blocked by shadow boundary</td>
                <td>Constructable Stylesheets + <code>MutationObserver</code></td>
                <td class="medium">Medium</td>
              </tr>
              <tr>
                <td>2</td>
                <td>Shell brand tokens overwritten</td>
                <td>Two <code>providePrimeNG()</code> calls both write to <code>:root</code></td>
                <td><code>cssLayer</code> option in WC's <code>providePrimeNG()</code></td>
                <td class="good">Low (1-line config)</td>
              </tr>
              <tr>
                <td>3</td>
                <td>Overlay styles missing</td>
                <td>PrimeNG appends overlay DOM to <code>document.body</code></td>
                <td><code>[appendTo]="shadowRoot"</code> where supported</td>
                <td class="good">Low (per component)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Summary table -->
      <section class="card card--summary">
        <div class="card__q"><span class="q-num">∑</span> Summary Comparison</div>
        <table class="table">
          <thead>
            <tr>
              <th>Criterion</th>
              <th>Module Federation</th>
              <th>Web Component</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Different Angular versions</td><td class="bad">No (shared singleton)</td><td class="good">Yes (bundled independently)</td></tr>
            <tr><td>CSS isolation</td><td class="bad">Manual (ViewEncapsulation.None by default)</td><td class="good">Automatic (Shadow DOM)</td></tr>
            <tr><td>Shell → MFE communication</td><td class="good">Angular Inputs / Router</td><td class="medium">HTML attributes (strings only)</td></tr>
            <tr><td>MFE → Shell communication</td><td class="good">Angular Outputs / Services</td><td class="medium">CustomEvents (no types)</td></tr>
            <tr><td>Different library versions</td><td class="bad">Shared map required</td><td class="good">Fully independent</td></tr>
            <tr><td>Bundle overhead</td><td class="good">Shared chunks (smaller)</td><td class="bad">Duplicated Angular core</td></tr>
            <tr><td>Framework flexibility</td><td class="bad">Angular ↔ Angular only</td><td class="good">Any host framework</td></tr>
            <tr><td>Complexity</td><td class="medium">Medium (webpack config)</td><td class="good">Low (standard DOM APIs)</td></tr>
          </tbody>
        </table>
      </section>
    </div>
  `,
  styles: [`
    .report { padding: 1.5rem; max-width: 920px; font-family: system-ui, sans-serif; }

    .report__header { margin-bottom: 1.5rem; }
    .report__title  { margin: 0 0 0.3rem; font-size: 1.4rem; font-weight: 800; color: #0f172a; }
    .report__meta   { margin: 0; font-size: 0.85rem; color: #64748b; }

    .card {
      border: 1px solid #e2e8f0; border-radius: 10px;
      margin-bottom: 1.25rem; overflow: hidden;
    }
    .card--summary  { border-color: #6366f1; }
    .card--primeng  { border-color: #8b5cf6; }

    .card__q {
      display: flex; align-items: center; gap: 0.6rem;
      padding: 0.75rem 1rem; background: #f8fafc;
      font-weight: 700; font-size: 0.95rem; color: #1e293b;
      border-bottom: 1px solid #e2e8f0;
    }

    .q-num {
      background: #6366f1; color: white; border-radius: 999px;
      padding: 1px 8px; font-size: 0.75rem; font-weight: 800; min-width: 1.6rem;
      text-align: center; flex-shrink: 0;
    }
    .q-num--violet { background: #8b5cf6; }

    .card__verdict {
      padding: 0.5rem 1rem; font-weight: 700; font-size: 0.9rem;
      border-bottom: 1px solid #e2e8f0;
    }
    .card__verdict--yes    { background: #f0fdf4; color: #166534; }
    .card__verdict--medium { background: #fffbeb; color: #92400e; }
    .card__verdict--no     { background: #fef2f2; color: #991b1b; }

    .card__body { padding: 1rem; font-size: 0.88rem; line-height: 1.65; color: #334155; }
    .card__body p { margin: 0 0 0.75rem; }
    .card__body ul { margin: 0 0 0.75rem; padding-left: 1.25rem; }
    .card__body li { margin-bottom: 0.25rem; }

    .sub-heading { margin: 1rem 0 0.4rem; font-size: 0.9rem; color: #1e293b; }

    pre.code {
      background: #1e293b; color: #94a3b8; padding: 0.75rem 1rem;
      border-radius: 6px; font-size: 0.78rem; overflow-x: auto;
      margin: 0 0 0.75rem; white-space: pre-wrap;
    }

    .table { width: 100%; border-collapse: collapse; font-size: 0.82rem; margin-bottom: 0.75rem; }
    .table th {
      background: #f1f5f9; padding: 6px 10px; text-align: left;
      font-weight: 700; color: #475569; border-bottom: 2px solid #e2e8f0;
    }
    .table td { padding: 6px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
    .table tr:last-child td { border-bottom: none; }

    .good   { color: #166534; font-weight: 600; }
    .medium { color: #92400e; font-weight: 600; }
    .bad    { color: #991b1b; font-weight: 600; }

    .callout {
      border-radius: 6px; padding: 0.65rem 0.9rem;
      font-size: 0.82rem; margin-top: 0.5rem;
    }
    .callout--info { background: #eff6ff; color: #1e40af; border-left: 3px solid #3b82f6; }
    .callout--warn { background: #fffbeb; color: #92400e; border-left: 3px solid #f59e0b; }

    /* PrimeNG issue blocks */
    .issue-block {
      border-radius: 8px; padding: 0.9rem 1rem; margin-bottom: 1rem;
      border-left: 4px solid transparent;
    }
    .issue-block--red  { background: rgba(239,68,68,0.05);  border-left-color: #ef4444; }
    .issue-block--amber{ background: rgba(245,158,11,0.05); border-left-color: #f59e0b; }
    .issue-block--blue { background: rgba(59,130,246,0.05); border-left-color: #3b82f6; }

    .issue-block p { margin: 0.5rem 0; }
    .issue-block p.note {
      font-size: 0.8rem; color: #64748b;
      background: rgba(0,0,0,0.03); padding: 0.4rem 0.6rem; border-radius: 4px;
    }

    .issue-block__header {
      display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;
      font-size: 0.9rem; flex-wrap: wrap;
    }

    .issue-num {
      background: #ef4444; color: white; font-size: 0.7rem; font-weight: 800;
      padding: 1px 8px; border-radius: 999px; white-space: nowrap;
    }
    .issue-num--amber { background: #f59e0b; }
    .issue-num--blue  { background: #3b82f6; }

    .fix-block {
      background: rgba(34,197,94,0.07); border: 1px solid rgba(34,197,94,0.2);
      border-radius: 6px; padding: 0.75rem 0.9rem; margin-top: 0.75rem;
    }
    .fix-block--alt {
      background: rgba(99,102,241,0.07); border-color: rgba(99,102,241,0.2);
    }
    .fix-block p { margin: 0.4rem 0 0.6rem; font-size: 0.84rem; }
    .fix-block p.note { font-size: 0.78rem; color: #64748b; background: none; padding: 0; }

    .fix-label {
      display: inline-block; font-weight: 700; font-size: 0.82rem;
      color: #166534; margin-bottom: 0.4rem;
    }
    .fix-block--alt .fix-label { color: #4338ca; }

    code {
      background: rgba(0,0,0,0.07); padding: 1px 5px;
      border-radius: 4px; font-size: 0.85em;
    }
  `]
})
export class WcReportPageComponent {}
