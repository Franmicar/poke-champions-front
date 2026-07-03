import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeambuilderService } from './teambuilder.service';
import { TeamListComponent } from './components/team-list/team-list.component';
import { TeamEditorComponent } from './components/team-editor/team-editor.component';
import { TeamViewerComponent } from './components/team-viewer/team-viewer.component';

@Component({
  selector: 'app-teambuilder',
  standalone: true,
  imports: [CommonModule, TeamListComponent, TeamViewerComponent, TeamEditorComponent],
  template: `
    <div class="min-h-screen text-white">
      @switch (teambuilder.viewMode()) {
        @case ('list') {
          <app-team-list></app-team-list>
        }
        @case ('overview') {
          <app-team-viewer></app-team-viewer>
        }
        @case ('editor') {
          <app-team-editor></app-team-editor>
        }
      }
    </div>
  `
})
export class TeambuilderComponent {
  teambuilder = inject(TeambuilderService);
}
