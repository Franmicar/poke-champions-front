 import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeambuilderService } from '../../teambuilder.service';
import { TeamCardComponent } from '../../../../shared/components/team-card/team-card.component';
import { AppCardComponent } from '../../../../shared/components/card/card.component';
 import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-team-list',
  standalone: true,
    imports: [CommonModule, TeamCardComponent, TranslatePipe],
  template: `
    <div class="w-full px-8 pb-12">
      <!-- Header Area -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 max-w-[1600px] mx-auto">
        <div>
          <h1 class="text-4xl font-black text-white tracking-tight mb-2">{{ 'ui.teambuilder.dashboard_title' | translate }}</h1>
          <p class="text-slate-500 text-sm">{{ 'ui.teambuilder.dashboard_subtitle' | translate }}</p>
        </div>
      </div>

      <!-- Teams List (1 Column) -->
      <div class="flex flex-col gap-y-8 max-w-[1600px] mx-auto mb-16">
        <!-- Team Cards -->
        @for (team of filteredTeams(); track team.id) {
          <app-team-card 
            class="block"
            [team]="team" 
            (onSelect)="selectTeam($event)"
            (onDelete)="deleteTeam($event)"
            (onDuplicate)="duplicateTeam($event)"
          ></app-team-card>
        }

        <!-- Create New Team (Wide Button) -->
        <button 
          (click)="createNewTeam()"
          class="w-full py-12 border-2 border-dashed border-slate-800 hover:border-indigo-500 rounded-[32px] flex flex-col items-center justify-center gap-4 group transition-all bg-slate-900/10 hover:bg-indigo-500/5"
        >
          <div class="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center text-slate-600 group-hover:text-indigo-400 group-hover:scale-110 transition-all border border-slate-800">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <div class="text-center">
            <h3 class="text-xl font-bold text-slate-300 group-hover:text-white">{{ 'ui.teambuilder.create_new_team' | translate }}</h3>
          </div>
        </button>
      </div>
    </div>
  `
})
 export class TeamListComponent {
  private teambuilder = inject(TeambuilderService);
  private translate = inject(TranslateService);

  searchQuery = signal('');

  filteredTeams = computed(() => {
    const query = this.searchQuery().toLowerCase();
    return this.teambuilder.teams().filter(t =>
      t.name.toLowerCase().includes(query) ||
      t.format.toLowerCase().includes(query)
    );
  });

  createNewTeam() {
    this.teambuilder.createTeam();
  }

  selectTeam(id: string) {
    this.teambuilder.selectTeam(id);
  }

   deleteTeam(id: string) {
    const confirmMsg = this.translate.instant('ui.teambuilder.delete_confirm');
    if (confirm(confirmMsg)) {
      this.teambuilder.deleteTeam(id);
    }
  }

  duplicateTeam(id: string) {
    this.teambuilder.duplicateTeam(id);
  }
}
