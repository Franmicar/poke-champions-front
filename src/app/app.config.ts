  import { ApplicationConfig, provideBrowserGlobalErrorListeners, inject, PLATFORM_ID, APP_INITIALIZER } from '@angular/core';
  import { isPlatformServer } from '@angular/common';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch, HttpClient } from '@angular/common/http';
import { provideTranslateService, TranslateLoader, provideTranslateLoader } from '@ngx-translate/core';
import { forkJoin, map, catchError, of } from 'rxjs';

import { routes } from './app.routes';
import { TranslationService } from './core/services/translation.service';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

// Cargador personalizado para unir múltiples archivos JSON por idioma
export class MultiDomainLoader implements TranslateLoader {
  private isServer: boolean;

  constructor(private http: HttpClient, platformId: Object) {
    this.isServer = isPlatformServer(platformId);
  }

  getTranslation(lang: string) {
    const domains = ['pokemon', 'moves', 'abilities', 'items', 'natures', 'types', 'ui'];
    const baseUrl = this.isServer ? 'http://localhost:3000' : '';

    const requests = domains.map(domain => 
      this.http.get(`${baseUrl}/assets/i18n/${lang}/${domain}.json`).pipe(
        catchError((err) => {
          console.warn(`[i18n] No se pudo cargar el dominio ${domain} para ${lang}`, this.isServer ? err.message : '');
          return of({}); 
        })
      )
    );
    
    return forkJoin(requests).pipe(
      map(responses => {
        return responses.reduce((acc: any, res: any) => ({ ...acc, ...res }), {});
      })
    );
  }
}

export function HttpLoaderFactory(http: HttpClient) {
  return new MultiDomainLoader(http, inject(PLATFORM_ID));
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch()),
    provideClientHydration(withEventReplay()),
    provideTranslateService({
      loader: provideTranslateLoader(() => new MultiDomainLoader(inject(HttpClient), inject(PLATFORM_ID))),
      lang: 'en-US'
    }),
    {
      provide: APP_INITIALIZER,
      useFactory: (translationService: TranslationService) => () => translationService.initialize(),
      deps: [TranslationService],
      multi: true
    }
  ],
};
