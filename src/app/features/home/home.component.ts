import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <div class="container mx-auto px-4 py-12">
      <div class="text-center mb-16">
        <h2 class="text-5xl font-extrabold mb-4 tracking-tight">
          {{ 'ui.home.hero_title_1' | translate }} 
          <span class="bg-gradient-to-r from-blue-500 to-emerald-500 bg-clip-text text-transparent">
            {{ 'ui.home.hero_title_2' | translate }}
          </span>
        </h2>
        <p class="text-slate-400 text-lg max-w-2xl mx-auto">
          {{ 'ui.home.hero_subtitle' | translate }}
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div class="bg-slate-900/50 border border-slate-800 p-8 rounded-2xl hover:border-blue-500/50 transition-all group">
          <div class="icon-container bg-blue-500/10 rounded-lg flex items-center justify-center mb-6 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="icon-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </div>
          <h3 class="text-xl font-bold mb-2">{{ 'ui.home.teambuilder_title' | translate }}</h3>
          <p class="text-slate-400">{{ 'ui.home.teambuilder_desc' | translate }}</p>
        </div>

        <div class="bg-slate-900/50 border border-slate-800 p-8 rounded-2xl hover:border-emerald-500/50 transition-all group">
          <div class="icon-container bg-emerald-500/10 rounded-lg flex items-center justify-center mb-6 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="icon-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 class="text-xl font-bold mb-2">{{ 'ui.home.calculator_title' | translate }}</h3>
          <p class="text-slate-400">{{ 'ui.home.calculator_desc' | translate }}</p>
        </div>

        <div class="bg-slate-900/50 border border-slate-800 p-8 rounded-2xl hover:border-purple-500/50 transition-all group">
          <div class="icon-container bg-purple-500/10 rounded-lg flex items-center justify-center mb-6 text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="icon-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <h3 class="text-xl font-bold mb-2">{{ 'ui.home.metagame_title' | translate }}</h3>
          <p class="text-slate-400">{{ 'ui.home.metagame_desc' | translate }}</p>
        </div>
      </div>
    </div>
  `,
  styles: `
    .icon-container {
      width: 48px;
      height: 48px;
      min-width: 48px;
      min-height: 48px;
    }
    .icon-svg {
      width: 24px;
      height: 24px;
    }
  `
})
export class HomeComponent { }
