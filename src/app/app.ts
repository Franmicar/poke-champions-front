import { Component, signal, inject, WritableSignal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private translate = inject(TranslateService);
  protected readonly title = signal('pokemon-frontend');

  currentLang = signal<string | null>(null);

  constructor() {
    const lang = this.translate.currentLang;
    if (typeof lang === 'function') {
      // It's a signal
      this.currentLang.set((lang as any)() || 'en-US');
    } else {
      // It's a string
      this.currentLang.set(lang || 'en-US');
    }
  }

  switchLanguage(lang: string) {
    this.translate.use(lang);
    this.currentLang.set(lang);
  }
}
