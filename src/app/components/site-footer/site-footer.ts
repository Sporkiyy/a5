import { Component } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  template: `
    <footer class="foot">
      <span class="foot__cut">✂</span>
      <div class="foot__inner">
        <p class="foot__brand">Unit Converter</p>
        <p>
          Currency data:
          <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">
            Rates By Exchange Rate API
          </a>
        </p>
        <p>
          Site icon by
          <a href="https://icons8.com" target="_blank" rel="noopener">
            Icons8
          </a>
        </p>
        <p>Your logbook is saved in this browser only.</p>
      </div>
    </footer>
  `,
  styles: `
    :host {
      display: block;
      margin-top: auto;
    }

    .foot {
      position: relative;
      border-top: 3px dashed var(--ink);
      background: var(--paper);
    }

    .foot__cut {
      position: absolute;
      top: -0.95rem;
      left: 1.5rem;
      padding: 0 0.3rem;
      font-size: 1.4rem;
      line-height: 1;
      background: var(--paper);
    }

    .foot__inner {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 2rem;
      align-items: baseline;
      max-width: var(--page-width);
      margin: 0 auto;
      padding: 1.5rem 1.25rem 2rem;
      font-family: var(--font-mono);
      font-size: 0.8rem;
      color: var(--ink-soft);
    }

    .foot__brand {
      font-family: var(--font-display);
      font-size: 1.05rem;
      font-style: italic;
      font-weight: 800;
      color: var(--ink);
    }
  `,
})
export class SiteFooter {}
