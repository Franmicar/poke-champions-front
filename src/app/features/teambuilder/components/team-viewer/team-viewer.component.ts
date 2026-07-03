import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeambuilderService } from '../../teambuilder.service';
import { FormsModule } from '@angular/forms';
import { TeamMember } from '../../../../core/models/pokemon.model';

@Component({
  selector: 'app-team-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-[1500px] mx-auto px-8 py-12">
      <!-- Header -->
      <div class="flex items-center justify-between mb-12">
        <div class="flex items-center gap-6">
          <button (click)="teambuilder.selectTeam(null)" class="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-900/50 border border-slate-800 text-slate-400 hover:text-white hover:border-indigo-500 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <div class="flex items-center gap-3">
              @if (isEditing()) {
                <input 
                  [(ngModel)]="tempName"
                  class="text-4xl font-black text-white bg-slate-900 border-b-2 border-indigo-500 outline-none w-full max-w-xl"
                  autoFocus
                >
              } @else {
                <h1 class="text-4xl font-black text-white tracking-tight">{{ teambuilder.activeTeam()?.name }}</h1>
                <button (click)="startEdit()" class="text-slate-600 hover:text-indigo-400 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              }
            </div>
            <div class="mt-1 flex items-center gap-3">
              @if (isEditing()) {
                <select [(ngModel)]="tempFormat" class="bg-slate-800 text-indigo-400 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 border border-indigo-500/20 rounded outline-none cursor-pointer">
                  <option value="Singles">Combates Individuales</option>
                  <option value="Doubles">Combates Dobles</option>
                </select>
                <button (click)="save()" class="text-[10px] font-black text-white bg-indigo-600 px-3 py-1 rounded hover:bg-indigo-500 transition-colors uppercase">Guardar</button>
              } @else {
                <span [class]="teambuilder.activeTeam()?.format?.includes('Doubles') ? 'text-orange-400 bg-orange-500/10 border-orange-500/20' : 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'" class="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 border rounded">
                  {{ teambuilder.activeTeam()?.format === 'Doubles' ? 'Combates Dobles' : 'Combates Individuales' }}
                </span>
              }
              <span class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-4">{{ teambuilder.activeTeam()?.pokemon?.length || 0 }} / 6 Pokémon Registrados</span>
            </div>
          </div>
        </div>

        <div class="flex gap-3">
          <button class="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-white transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
            </svg>
            Importar / Exportar
          </button>
        </div>
      </div>

      <!-- Pokémon Integrated List (Showdown Style Adapted) -->
      <div class="space-y-4">
        @for (p of teambuilder.activeTeam()?.pokemon; track $index) {
          <div (click)="teambuilder.selectPokemon($index)" class="group relative bg-slate-900/40 border border-slate-800/60 rounded-3xl hover:border-indigo-500/50 hover:bg-slate-900/80 transition-all duration-300 cursor-pointer overflow-hidden">
            
            <!-- Nickname Tab (Top Left) -->
            <div class="absolute top-0 left-0 px-6 py-1 bg-slate-800 border-r border-b border-slate-700 rounded-br-2xl z-20">
               <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Apodo: </span>
               <span class="text-xs font-black text-white">{{ p.nickname || p.species || '---' }}</span>
            </div>

            <div class="flex flex-col lg:flex-row p-6 pt-10 items-stretch gap-8">
              
              <!-- SECTION 1: Identity & Sprite -->
              <div class="w-full lg:w-64 flex flex-col items-center">
                <div class="relative w-32 h-32 flex items-center justify-center bg-slate-950/50 rounded-3xl border border-slate-800 mb-4 group-hover:scale-105 transition-transform duration-500">
                  <div class="absolute inset-0 bg-indigo-500/5 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <img [src]="getSprite(p.species, true)" class="w-28 h-28 object-contain drop-shadow-2xl relative z-10">
                  <div class="absolute top-2 right-2 flex gap-1">
                     @for (type of getTypes(p.species); track type) {
                        <span class="w-3 h-3 rounded-full border border-white/10" [style.background-color]="getTypeColor(type)" [title]="type"></span>
                     }
                  </div>
                </div>

                <div class="w-full space-y-2">
                   <div class="bg-slate-950/50 p-2 rounded-xl border border-slate-800/50">
                      <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-0.5">Pokémon</p>
                      <p class="text-xs font-bold text-white truncate">{{ p.species || '---' }}</p>
                   </div>
                   <div class="grid grid-cols-2 gap-2">
                      <div class="bg-slate-950/50 p-2 rounded-xl border border-slate-800/50">
                        <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-0.5">Objeto</p>
                        <p class="text-[10px] font-bold text-indigo-400 truncate">{{ p.item || 'Ninguno' }}</p>
                      </div>
                      <div class="bg-slate-950/50 p-2 rounded-xl border border-slate-800/50">
                        <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-0.5">Habilidad</p>
                        <p class="text-[10px] font-bold text-slate-300 truncate">{{ p.ability || '---' }}</p>
                      </div>
                   </div>
                </div>
              </div>

              <!-- SECTION 2: Details -->
              <div class="hidden xl:flex flex-col justify-center w-32 border-l border-slate-800/50 pl-8 space-y-4">
                 <div>
                    <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">Nivel</p>
                    <p class="text-lg font-black text-white">50</p>
                 </div>
                 <div>
                    <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">Género</p>
                    <p class="text-xs font-bold text-slate-400">—</p>
                 </div>
                 <div>
                    <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">Shiny</p>
                    <p class="text-xs font-bold text-slate-400">No</p>
                 </div>
              </div>

              <!-- SECTION 3: Moves -->
              <div class="flex-1 flex flex-col justify-center gap-2 border-l border-slate-800/50 pl-8">
                 <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-2 px-2">Movimientos</p>
                 @for (move of [0,1,2,3]; track $index) {
                   <div class="h-10 bg-slate-950/40 border border-slate-800 rounded-xl flex items-center px-4 hover:border-indigo-500/30 transition-colors">
                      <span class="text-xs font-bold text-slate-200">{{ p.moves[$index] || '---' }}</span>
                   </div>
                 }
              </div>

              <!-- SECTION 4: Stats -->
              <div class="w-64 flex flex-col justify-center gap-2 border-l border-slate-800/50 pl-8">
                 <div class="flex justify-between items-center mb-2 px-1">
                    <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest">Estadísticas</p>
                    <p class="text-[8px] font-black text-indigo-400 uppercase tracking-widest">EVs (Max 32)</p>
                 </div>
                 <div class="space-y-1.5">
                    @for (stat of stats; track stat.key) {
                      <div class="flex items-center gap-3">
                         <span class="text-[9px] font-black text-slate-500 uppercase w-6">{{ stat.label }}</span>
                         <div class="flex-1 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                            <div 
                              class="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full transition-all duration-1000" 
                              [style.width.%]="getStatWidth(p, stat.key)"
                            ></div>
                         </div>
                         <span class="text-[10px] font-black text-white w-5 text-right">{{ p.evs[stat.key] || 0 }}</span>
                      </div>
                    }
                 </div>
              </div>

            </div>

            <!-- Edit Floating Button -->
            <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
               <div class="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
               </div>
            </div>
          </div>
        }

        <!-- Empty State Button -->
        @if ((teambuilder.activeTeam()?.pokemon?.length || 0) < 6) {
           <button 
             (click)="teambuilder.selectPokemon(teambuilder.activeTeam()?.pokemon?.length || 0)" 
             class="w-full h-24 border-2 border-dashed border-slate-800 rounded-3xl flex items-center justify-center text-slate-700 hover:text-indigo-400 hover:border-indigo-500 hover:bg-indigo-500/5 transition-all group"
           >
              <div class="flex items-center gap-4">
                <div class="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <span class="text-xs font-black uppercase tracking-[0.25em]">Registrar Nuevo Miembro</span>
              </div>
           </button>
        }
      </div>
    </div>
  `
})
export class TeamViewerComponent {
  teambuilder = inject(TeambuilderService);
  isEditing = signal(false);
  tempName = '';
  tempFormat = '';

  stats = [
    { label: 'HP', key: 'hp' },
    { label: 'ATK', key: 'atk' },
    { label: 'DEF', key: 'def' },
    { label: 'SPA', key: 'spa' },
    { label: 'SPD', key: 'spd' },
    { label: 'SPE', key: 'spe' }
  ];

  startEdit() {
    const team = this.teambuilder.activeTeam();
    if (team) {
      this.tempName = team.name || '';
      this.tempFormat = team.format || 'Singles';
      this.isEditing.set(true);
    }
  }

  save() {
    const team = this.teambuilder.activeTeam();
    if (team) {
      if (this.tempName.trim()) this.teambuilder.updateTeamName(team.id!, this.tempName.trim());
      this.teambuilder.updateTeamFormat(team.id!, this.tempFormat);
    }
    this.isEditing.set(false);
  }

  getSprite(species: string, is3d = false) {
    const sprites = this.teambuilder.getPokemonSprites(species);
    return is3d ? sprites.sprite3d : sprites.spriteIcon;
  }

  getTypes(species: string): string[] {
    const p = this.teambuilder.pokemonList().find(p => p.name === species);
    return p?.types || [];
  }

  getTypeColor(type: string): string {
    const colors: Record<string, string> = {
      'Normal': '#A8A878', 'Fire': '#F08030', 'Water': '#6890F0', 'Grass': '#78C850',
      'Electric': '#F8D030', 'Ice': '#98D8D8', 'Fighting': '#C03028', 'Poison': '#A040A0',
      'Ground': '#E0C068', 'Flying': '#A890F0', 'Psychic': '#F85888', 'Bug': '#A8B820',
      'Rock': '#B8A038', 'Ghost': '#705898', 'Dragon': '#7038F8', 'Steel': '#B8B8D0',
      'Dark': '#705848', 'Fairy': '#EE99AC'
    };
    return colors[type] || '#777';
  }

  getStatWidth(p: any, stat: string): number {
    const val = p.evs[stat] || 0;
    return (val / 32) * 100;
  }
}
