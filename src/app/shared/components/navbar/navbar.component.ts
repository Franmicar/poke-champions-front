import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="bg-slate-900 text-white p-4 flex justify-between items-center shadow-lg sticky top-0 z-50">
      <div class="flex items-center gap-4">
        <h1 class="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          Pokémon Champions
        </h1>
        <div class="hidden md:flex gap-4 ml-8">
          <a routerLink="/teambuilder" routerLinkActive="text-blue-400" class="hover:text-blue-300 transition-colors">Team Builder</a>
          <a routerLink="/calculator" routerLinkActive="text-blue-400" class="hover:text-blue-300 transition-colors">Calculadora</a>
          <a routerLink="/meta" routerLinkActive="text-blue-400" class="hover:text-blue-300 transition-colors">Metagame</a>
        </div>
      </div>
      
      <div class="flex items-center gap-4">
        @if (auth.isLoggedIn()) {
          <span class="text-slate-400">Hola, {{ auth.user()?.username }}</span>
          <button (click)="auth.logout()" class="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg transition-colors">
            Salir
          </button>
        } @else {
          <a routerLink="/auth/login" class="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg transition-colors">
            Login
          </a>
        }
      </div>
    </nav>
  `,
  styles: ``
})
export class NavbarComponent {
  auth = inject(AuthService);
}
