import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  private translate = inject(TranslateService);
  private platformId = inject(PLATFORM_ID);

  // Signal reactivo para el idioma actual
  currentLang = signal<string>('en-US');

  constructor() {
    this.translate.addLangs(['en-US', 'es-ES', 'es-LA']);
    // El idioma por defecto (en-US) ya está configurado en provideTranslateService({ lang: 'en-US' })
    // Actualizamos el signal con la preferencia guardada
    this.currentLang.set(this.getInitialLang());
  }

  /**
   * Llamado por APP_INITIALIZER.
   * Espera a que los ficheros de traducción estén cargados antes
   * de que Angular renderice el primer componente.
   */
  initialize(): Promise<any> {
    const lang = this.currentLang();
    return firstValueFrom(this.translate.use(lang))
      .then(() => {
        this.currentLang.set(lang);
        this.saveLang(lang);
      })
      .catch(() => {
        // Si falla el idioma guardado, caemos en inglés
        console.warn('[TranslationService] Fallo cargando', lang, '— usando en-US');
        return firstValueFrom(this.translate.use('en-US'));
      });
  }

  /**
   * Determina el idioma inicial basado en:
   * 1. LocalStorage (preferencia guardada)
   * 2. Idioma del navegador
   * 3. Fallback a en-US
   */
  private getInitialLang(): string {
    if (!isPlatformBrowser(this.platformId)) return 'en-US';
    const saved = localStorage.getItem('language');
    if (saved) return saved;
    const browserLang = navigator.language;
    if (browserLang.startsWith('es')) {
      return browserLang.includes('ES') ? 'es-ES' : 'es-LA';
    }
    return 'en-US';
  }

  private saveLang(lang: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('language', lang);
    }
  }

  /**
   * Cambia el idioma de la aplicación y actualiza el estado reactivo
   */
  use(lang: string) {
    this.translate.use(lang).subscribe({
      next: () => {
        this.currentLang.set(lang);
        this.saveLang(lang);
      },
      error: (err) => console.error('[TranslationService] Error al cambiar idioma:', err)
    });
  }

  /**
   * Helper para obtener el idioma actual (no reactivo)
   */
  getCurrentLang(): string {
    return this.currentLang();
  }
}
