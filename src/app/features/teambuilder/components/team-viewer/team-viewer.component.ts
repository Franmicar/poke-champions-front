import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeambuilderService } from '../../teambuilder.service';
import { FormsModule } from '@angular/forms';
import { TeamMember } from '../../../../core/models/pokemon.model';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { CalculatorService, Move, Nature } from '../../../../core/services/calculator.service';

@Component({
  selector: 'app-team-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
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
                   <option value="Singles">{{ 'ui.teambuilder.singles' | translate }}</option>
                   <option value="Doubles">{{ 'ui.teambuilder.doubles' | translate }}</option>
                 </select>
                 <button (click)="save()" class="text-[10px] font-black text-white bg-indigo-600 px-3 py-1 rounded hover:bg-indigo-500 transition-colors uppercase">{{ 'ui.teambuilder.save' | translate }}</button>
               } @else {
                 <span [class]="teambuilder.activeTeam()?.format === 'Doubles' ? 'text-orange-400 bg-orange-500/10 border-orange-500/20' : 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'" class="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 border rounded">
                   {{ (teambuilder.activeTeam()?.format === 'Doubles' ? 'ui.teambuilder.doubles' : 'ui.teambuilder.singles') | translate }}
                 </span>
               }
               <span class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-4">{{ teambuilder.activeTeam()?.pokemon?.length || 0 }} / 6 {{ 'ui.teambuilder.registered_count' | translate }}</span>
            </div>
          </div>
        </div>

        <div class="flex gap-3">
           <button class="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-white transition-all">
             <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
             </svg>
             {{ 'ui.teambuilder.import_export' | translate }}
           </button>
        </div>
      </div>

      <!-- Pokémon Integrated List -->
      <div class="space-y-4">
        @for (p of teambuilder.activeTeam()?.pokemon; track $index) {
          <div (click)="teambuilder.selectPokemon($index)" class="group relative bg-slate-900/40 border border-slate-800/60 rounded-3xl hover:border-indigo-500/50 hover:bg-slate-900/80 transition-all duration-300 cursor-pointer overflow-hidden">
            
            <!-- Nickname Tab (Top Left) -->
             <div class="absolute top-0 left-0 px-6 py-1 bg-slate-800 border-r border-b border-slate-700 rounded-br-2xl z-20">
                <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">{{ 'ui.teambuilder.nickname' | translate }}: </span>
                <span class="text-xs font-black text-white">{{ p.nickname || (p.species | translate) || '---' }}</span>
             </div>

            <div class="flex flex-col lg:flex-row p-6 pt-10 items-stretch gap-8">
              
              <!-- SECTION 1: Identity & Sprite -->
              <div class="w-full lg:w-64 flex flex-col items-center">
                 <!-- Imagen con tipos arriba a la derecha y sexo arriba a la izquierda -->
                <div class="relative w-32 h-32 flex items-center justify-center bg-slate-950/50 rounded-3xl border border-slate-800 mb-4 group-hover:scale-105 transition-transform duration-500">
                  <div class="absolute inset-0 bg-indigo-500/5 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <img [src]="getSprite(p.species, true)" class="w-28 h-28 object-contain drop-shadow-2xl relative z-10">
                  <!-- Sexo arriba a la izquierda -->
                  @if (p.gender === 'M') {
                    <span class="absolute top-1.5 left-2 text-sm font-black text-blue-400 z-20 leading-none drop-shadow">&#9794;</span>
                  } @else if (p.gender === 'F') {
                    <span class="absolute top-1.5 left-2 text-sm font-black text-pink-400 z-20 leading-none drop-shadow">&#9792;</span>
                  }
                  <!-- Tipos con icono SVG arriba a la derecha -->
                  <div class="absolute top-1.5 right-1.5 flex gap-1 z-20">
                     @for (type of getTypes(p.species); track type) {
                        <img [src]="getTypeIcon(type)" [title]="type | translate" class="h-5 object-contain drop-shadow-md">
                     }
                  </div>
                </div>

                 <div class="w-full space-y-2">
                    <div class="bg-slate-950/50 p-2 rounded-xl border border-slate-800/50">
                       <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-0.5">{{ 'ui.teambuilder.select_pokemon' | translate }}</p>
                       <p class="text-xs font-bold text-white truncate">{{ (p.species | translate) || '---' }}</p>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                       <div class="bg-slate-950/50 p-2 rounded-xl border border-slate-800/50">
                         <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-0.5">{{ 'ui.teambuilder.item' | translate }}</p>
                         <div class="flex items-center gap-1.5">
                           @if (getItemSprite(p.item); as sprite) {
                             <img [src]="sprite" class="w-5 h-5 object-contain flex-shrink-0">
                           }
                           <p class="text-[10px] font-bold text-indigo-400 truncate">{{ (p.item | translate) || ('ui.common.empty' | translate) }}</p>
                         </div>
                       </div>
                       <div class="bg-slate-950/50 p-2 rounded-xl border border-slate-800/50">
                         <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-0.5">{{ 'ui.teambuilder.ability' | translate }}</p>
                         <p class="text-[10px] font-bold text-slate-300 truncate">{{ (p.ability | translate) || '---' }}</p>
                       </div>
                    </div>
                 </div>
              </div>


              <!-- SECTION 3: Moves -->
               <div class="flex-1 flex flex-col justify-center gap-2 border-l border-slate-800/50 pl-8">
                  <p class="text-sm font-black text-slate-400 uppercase tracking-widest mb-2 px-2">{{ 'ui.teambuilder.moves' | translate }}</p>
                  @for (mSlot of [0,1,2,3]; track mSlot) {
                    <div class="bg-slate-950/40 border border-slate-800 rounded-xl px-4 py-2 hover:border-indigo-500/30 transition-colors flex items-stretch gap-3">
                      <!-- Columna izquierda: nombre + stats -->
                      <div class="flex-1 flex flex-col justify-center">
                        <span class="text-xs font-bold text-slate-200">{{ getMoveInfo(p.moves[mSlot])?.name || '---' }}</span>
                        @if (getMoveInfo(p.moves[mSlot]); as mi) {
                          <div class="flex gap-3 mt-1">
                            <span class="text-[8px] font-black text-slate-500 uppercase">{{ 'ui.moves.power' | translate }}: <span class="text-white">{{ mi.power || '---' }}</span></span>
                            <span class="text-[8px] font-black text-slate-500 uppercase">{{ 'ui.moves.accuracy' | translate }}: <span class="text-white">{{ mi.accuracy ? mi.accuracy + '%' : '---' }}</span></span>
                            <span class="text-[8px] font-black text-slate-500 uppercase">{{ 'ui.moves.pp' | translate }}: <span class="text-white">{{ mi.pp || '---' }}</span></span>
                          </div>
                        }
                      </div>
                      <!-- Columna derecha: iconos centrados verticalmente en toda la altura del card -->
                      @if (getMoveInfo(p.moves[mSlot]); as mi) {
                        <div class="flex flex-col items-center justify-center gap-1">
                          <img [src]="getTypeIcon(mi.type)" class="h-4 w-auto object-contain block">
                          <img [src]="getCategoryIcon(mi.category)" class="h-4 w-auto object-contain block">
                        </div>
                      }
                    </div>
                  }
               </div>

              <!-- SECTION 4: Stats + Naturaleza -->
               <div class="w-64 flex flex-col justify-center gap-2 border-l border-slate-800/50 pl-8">
                  <p class="text-sm font-black text-slate-400 uppercase tracking-widest mb-2 px-1">{{ 'ui.teambuilder.stats' | translate }}</p>
                  <div class="space-y-1.5">
                     @for (stat of stats; track stat.key) {
                       <div class="flex items-center gap-2">
                          <!-- Nombre + flecha naturaleza -->
                          <div class="flex items-center gap-0.5 w-14">
                            <span class="text-[9px] font-black text-slate-500 uppercase leading-none">{{ ('ui.stats.' + stat.key) | translate }}</span>
                            @if (getNatureEffect(stat.key, p.nature) === 'up') {
                              <span class="material-symbols-outlined text-emerald-400 text-[12px] leading-none">keyboard_double_arrow_up</span>
                            } @else if (getNatureEffect(stat.key, p.nature) === 'down') {
                              <span class="material-symbols-outlined text-rose-500 text-[12px] leading-none">keyboard_double_arrow_down</span>
                            }
                          </div>
                         <div class="flex-1 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                            <div 
                              class="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full transition-all duration-1000" 
                              [style.width.%]="getStatWidth(p, stat.key)"
                            ></div>
                         </div>
                         <!-- Total + bono de EV -->
                         <div class="flex items-center gap-0.5 min-w-[64px] justify-end">
                           <span class="text-xs font-black text-white">{{ calculateStat(p, stat.key) }}</span>
                           @if ((p.evs[stat.key] || 0) > 0) {
                             <span class="text-[8px] font-bold text-indigo-400 leading-none self-center">(+{{ p.evs[stat.key] }})</span>
                           }
                         </div>
                      </div>
                     }
                  </div>

                  <!-- Naturaleza -->
                  <div class="mt-3 pt-3 border-t border-slate-800/50 px-1">
                    <p class="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-0.5">{{ 'ui.teambuilder.nature' | translate }}</p>
                    <p class="text-xs font-bold text-white">{{ p.nature | translate }}</p>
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
             (click)="registerNewMember()" 
             class="w-full h-24 border-2 border-dashed border-slate-800 rounded-3xl flex items-center justify-center text-slate-700 hover:text-indigo-400 hover:border-indigo-500 hover:bg-indigo-500/5 transition-all group"
           >
              <div class="flex items-center gap-4">
                <div class="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all">
                   <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                   </svg>
                 </div>
                 <span class="text-xs font-black uppercase tracking-[0.25em]">{{ 'ui.teambuilder.register_new' | translate }}</span>
               </div>
           </button>
        }
      </div>
    </div>
  `
})
export class TeamViewerComponent implements OnInit {
  teambuilder = inject(TeambuilderService);
  calcService = inject(CalculatorService);
  translate = inject(TranslateService);
  isEditing = signal(false);
  tempName = '';
  tempFormat = '';

  stats = [
    { label: 'HP',  key: 'hp' },
    { label: 'ATK', key: 'atk' },
    { label: 'DEF', key: 'def' },
    { label: 'SPA', key: 'spa' },
    { label: 'SPD', key: 'spd' },
    { label: 'SPE', key: 'spe' }
  ];

  moveList = signal<Move[]>([]);   // signal → reactividad garantizada
  itemList = signal<any[]>([]);     // signal → reactividad garantizada
  private natures: Nature[] = [];

  ngOnInit() {
    this.calcService.getMoves().subscribe(moves => {
      this.moveList.set(moves);
    });
    this.calcService.getNatures().subscribe(ns => {
      this.natures = ns;
    });
    this.calcService.getItems().subscribe(items => {
      this.itemList.set(items);
    });
  }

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
    if (!species) return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
    const sprites = this.teambuilder.getPokemonSprites(species);
    return is3d ? (sprites.sprite3d || sprites.spriteIcon) : sprites.spriteIcon;
  }

  getTypes(pokeKey: string): string[] {
    const p = this.teambuilder.pokemonList().find(p => p.key === pokeKey || p.name === pokeKey);
    return p?.types || [];
  }

  getTypeIcon(typeKey: string): string {
    if (!typeKey) return '';
    const type = typeKey.includes('.') ? typeKey.split('.')[1] : typeKey;
    const typeMap: Record<string, string> = {
      'normal': '/assets/types/normal.svg',   'fire': '/assets/types/fire.svg',
      'water': '/assets/types/water.svg',     'grass': '/assets/types/grass.svg',
      'electric': '/assets/types/electric.svg', 'ice': '/assets/types/ice.svg',
      'fighting': '/assets/types/fighting.svg', 'poison': '/assets/types/poison.svg',
      'ground': '/assets/types/ground.svg',   'flying': '/assets/types/flying.svg',
      'psychic': '/assets/types/psychic.svg', 'bug': '/assets/types/bug.svg',
      'rock': '/assets/types/rock.svg',       'ghost': '/assets/types/ghost.svg',
      'dragon': '/assets/types/dragon.svg',   'dark': '/assets/types/dark.svg',
      'steel': '/assets/types/steel.svg',     'fairy': '/assets/types/fairy.svg',
      // Spanish con tilde
      'fuego': '/assets/types/fire.svg',      'agua': '/assets/types/water.svg',
      'planta': '/assets/types/grass.svg',    'eléctrico': '/assets/types/electric.svg',
      'hielo': '/assets/types/ice.svg',       'lucha': '/assets/types/fighting.svg',
      'veneno': '/assets/types/poison.svg',   'tierra': '/assets/types/ground.svg',
      'volador': '/assets/types/flying.svg',  'psíquico': '/assets/types/psychic.svg',
      'bicho': '/assets/types/bug.svg',       'roca': '/assets/types/rock.svg',
      'fantasma': '/assets/types/ghost.svg',  'dragón': '/assets/types/dragon.svg',
      'siniestro': '/assets/types/dark.svg',  'acero': '/assets/types/steel.svg',
      'hada': '/assets/types/fairy.svg',
      // Spanish SIN tilde (claves reales de la BD)
      'elctrico': '/assets/types/electric.svg', 'psquico': '/assets/types/psychic.svg',
      'dragn': '/assets/types/dragon.svg',    'insecto': '/assets/types/bug.svg',
      'pelea': '/assets/types/fighting.svg',
    };
    return typeMap[type.toLowerCase()] ?? '';
  }

  getCategoryIcon(catKey: string): string {
    if (!catKey) return '';
    const cat = catKey.includes('.') ? catKey.split('.')[1] : catKey;
    const lc = cat.toLowerCase().trim();
    if (['physical', 'físico', 'fisico'].includes(lc)) return '/assets/categories/physical.png';
    if (['special', 'especial'].includes(lc))           return '/assets/categories/special.png';
    if (['status', 'estado'].includes(lc))              return '/assets/categories/status.png';
    return '';
  }

  getItemSprite(itemKey: string): string {
    if (!itemKey) return '';
    const list = this.itemList();
    const item = list.find(i => i.key === itemKey) ||
                 list.find(i => i.name?.toLowerCase() === itemKey.toLowerCase());
    return item?.sprite || '';
  }

  getMoveInfo(moveKey: string): Move | undefined {
    if (!moveKey) return undefined;
    const list = this.moveList();   // leer la señal
    const lower = moveKey.toLowerCase().trim();
    // 1. Por key exacta
    const byKey = list.find(m => m.key === moveKey);
    if (byKey) return byKey;
    // 2. Por nombre español (guardado como texto libre)
    const byName = list.find(m => m.name.toLowerCase() === lower);
    if (byName) return byName;
    // 3. Por clave traducida al idioma actual
    return list.find(m => this.translate.instant(m.key).toLowerCase() === lower);
  }

  getNatureEffect(statKey: string, natureKey: string): 'up' | 'down' | '' {
    if (!natureKey) return '';
    const nature = this.natures.find(n => n.key === natureKey);
    if (!nature || nature.increasedStat === nature.decreasedStat) return '';
    if (nature.increasedStat?.toLowerCase() === statKey.toLowerCase()) return 'up';
    if (nature.decreasedStat?.toLowerCase() === statKey.toLowerCase()) return 'down';
    return '';
  }

  getStatWidth(p: any, stat: string): number {
    return ((p.evs[stat] || 0) / 32) * 100;
  }

  getBaseStat(pokeKey: string, stat: string): number {
    const poke = this.teambuilder.pokemonList().find(p => p.key === pokeKey || p.name === pokeKey);
    return (poke?.baseStats as any)?.[stat.toLowerCase()] || 0;
  }

  calculateStat(member: any, statName: string): number {
    if (!member?.species) return 0;
    const base = this.getBaseStat(member.species, statName);
    const ev = Number(member.evs?.[statName.toLowerCase()] || 0);
    const nature = this.natures.find(n => n.key === member.nature);
    let natureMod = 1;
    if (nature && nature.increasedStat !== nature.decreasedStat) {
      if (nature.increasedStat?.toLowerCase() === statName.toLowerCase()) natureMod = 1.1;
      if (nature.decreasedStat?.toLowerCase() === statName.toLowerCase()) natureMod = 0.9;
    }
    if (statName.toLowerCase() === 'hp') {
      return base === 1 ? 1 : Math.floor(base + ev + 75);
    }
    return Math.floor((base + ev + 20) * natureMod);
  }

  registerNewMember() {
    const newMember = {
      species: '', nickname: '', item: '', ability: '',
      nature: 'Neutral',
      evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
      moves: [], gender: 'M'
    };
    this.teambuilder.addMember(newMember);
    const index = this.teambuilder.currentTeam().length - 1;
    this.teambuilder.selectPokemonAndEdit(this.teambuilder.selectedTeamId()!, index);
  }
}
