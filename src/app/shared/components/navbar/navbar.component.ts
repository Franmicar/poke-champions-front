import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TranslationService } from '../../../core/services/translation.service';
import { TranslatePipe } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslatePipe, CommonModule],
  template: `
    <nav class="bg-slate-900/80 backdrop-blur-md text-white p-4 flex justify-between items-center shadow-lg sticky top-0 z-50 border-b border-slate-800">
      <div class="flex items-center gap-4">
        <h1 class="text-xl font-black bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent tracking-tighter">
          POKÉMON CHAMPIONS
        </h1>
        <div class="hidden md:flex gap-6 ml-8">
          <a routerLink="/teambuilder" routerLinkActive="text-indigo-400" class="font-bold text-sm hover:text-indigo-300 transition-colors uppercase tracking-widest">{{ 'ui.navbar.teambuilder' | translate }}</a>
          <a routerLink="/calculator" routerLinkActive="text-indigo-400" class="font-bold text-sm hover:text-indigo-300 transition-colors uppercase tracking-widest">{{ 'ui.navbar.calculator' | translate }}</a>
          <a routerLink="/meta" routerLinkActive="text-indigo-400" class="font-bold text-sm hover:text-indigo-300 transition-colors uppercase tracking-widest">{{ 'ui.navbar.meta' | translate }}</a>
        </div>
      </div>
      
      <div class="flex items-center gap-6">
        <!-- Selector de Idioma -->
        <div class="flex bg-slate-950/50 rounded-full p-1 border border-slate-800">
           @for (lang of ['es-ES', 'es-LA', 'en-US']; track lang) {
             <button 
               (click)="translation.use(lang)"
               [class]="translation.currentLang() === lang ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' : 'text-slate-500 hover:text-slate-300'"
               class="px-3 py-1 rounded-full text-[10px] font-black transition-all uppercase"
             >
               {{ lang.split('-')[1] }}
             </button>
           }
        </div>

        <div class="h-4 w-px bg-slate-800"></div>

        @if (auth.isLoggedIn()) {
          <div class="flex items-center gap-3">
            <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">{{ 'ui.navbar.hello' | translate }}, {{ auth.user()?.username }}</span>
            <button (click)="auth.logout()" class="text-xs font-bold text-rose-400 hover:text-rose-300 transition-colors uppercase tracking-widest">
              {{ 'ui.navbar.logout' | translate }}
            </button>
          </div>
        } @else {
          <a routerLink="/auth/login" class="bg-indigo-600 hover:bg-indigo-500 px-6 py-2 rounded-full text-xs font-black transition-all shadow-lg shadow-indigo-900/40 uppercase tracking-widest">
            {{ 'ui.navbar.login' | translate }}
          </a>
        }
      </div>
    </nav>
  `,
  styles: ``
})
export class NavbarComponent {
  auth = inject(AuthService);
  translation = inject(TranslationService);
}
