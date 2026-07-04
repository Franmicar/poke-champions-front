 import { Component, Input, Output, EventEmitter, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Team, PokemonData } from '../../../core/models/pokemon.model';
import { TeambuilderService } from '../../../features/teambuilder/teambuilder.service';
import { AppCardComponent } from '../card/card.component';
import { CalculatorService, Nature } from '../../../core/services/calculator.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-team-card',
  standalone: true,
  imports: [CommonModule, AppCardComponent, TranslatePipe],
  template: `
    <app-card [hoverable]="true" (click)="onSelect.emit(team.id!)" class="group relative bg-[#0B1221]/40 border-slate-800/60 hover:border-indigo-500/50 transition-all duration-500 overflow-hidden">
      <div class="flex flex-col gap-6 p-4">

        <!-- DIV SUPERIOR: Nombre del equipo + acciones -->
        <div class="flex justify-between items-end border-b border-slate-800/40 pb-4">
          <div class="space-y-2">
             @if (team.format.toLowerCase().includes('doubles')) {
               <span class="inline-flex px-2 py-1 bg-orange-500/10 text-orange-400 text-[10px] font-black rounded uppercase tracking-[0.15em] border border-orange-500/20">
                 {{ 'ui.teambuilder.doubles' | translate }}
               </span>
             } @else {
               <span class="inline-flex px-2 py-1 bg-cyan-500/10 text-cyan-400 text-[10px] font-black rounded uppercase tracking-[0.15em] border border-cyan-500/20">
                 {{ 'ui.teambuilder.singles' | translate }}
               </span>
             }
             <h3 class="text-2xl font-black text-white group-hover:text-indigo-400 transition-colors truncate tracking-tight">
               {{ team.name || ('ui.teambuilder.untitled_team' | translate) }}
             </h3>
          </div>
          <div class="flex gap-2">
            <button (click)="handleDuplicate($event)" class="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-900/50 text-slate-400 hover:bg-indigo-600 hover:text-white transition-all border border-slate-800">
               <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
               </svg>
            </button>
            <button (click)="handleDelete($event)" class="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-900/50 text-slate-400 hover:bg-red-600 hover:text-white transition-all border border-slate-800">
               <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
               </svg>
            </button>
          </div>
        </div>

        <!-- DIV INFERIOR: Grid de Pokémon -->
        <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          @for (p of team.pokemon; track $index) {
            <div (click)="editPokemon($event, $index)" class="flex flex-col bg-slate-900/30 rounded-2xl border border-slate-800/40 p-3 hover:bg-indigo-600/10 hover:border-indigo-500/30 transition-all group/pkmn cursor-pointer text-left">

              <!-- Sprite con sexo (↖), tipos (↗) y objeto (↘) -->
              <div class="relative w-full aspect-square flex items-center justify-center mb-3 bg-slate-950/50 rounded-xl border border-slate-800/50 overflow-hidden">
                <div class="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover/pkmn:opacity-100 transition-opacity"></div>
                <img [src]="getSprite(p.species)" class="w-16 h-16 object-contain drop-shadow-2xl group-hover/pkmn:scale-110 transition-transform duration-500" [alt]="p.species | translate">

                <!-- Sexo arriba izquierda -->
                @if (p.gender === 'M') {
                  <span class="absolute top-1 left-1.5 text-sm font-black text-blue-400 z-20 leading-none">&#9794;</span>
                } @else if (p.gender === 'F') {
                  <span class="absolute top-1 left-1.5 text-sm font-black text-pink-400 z-20 leading-none">&#9792;</span>
                }

                <!-- Tipos arriba derecha -->
                <div class="absolute top-1 right-1 flex flex-col gap-0.5 z-20">
                  @for (type of getTypes(p.species); track type) {
                    <img [src]="getTypeIcon(type)" [title]="type | translate" class="h-4 w-auto object-contain drop-shadow-md">
                  }
                </div>

                <!-- Objeto abajo derecha (solo imagen) -->
                @if (p.item && getItemSprite(p.item)) {
                  <div class="absolute bottom-1 right-1 w-7 h-7 bg-slate-900/90 backdrop-blur-sm rounded-lg border border-slate-700/50 flex items-center justify-center p-0.5 z-20">
                    <img [src]="getItemSprite(p.item)" class="w-full h-full object-contain" [title]="p.item | translate">
                  </div>
                }
              </div>

              <!-- Apodo + habilidad + naturaleza -->
              <div class="space-y-1 mb-2">
                <h4 class="text-[10px] font-black text-white truncate">{{ (p.nickname || (p.species | translate)) || ('ui.common.empty' | translate) }}</h4>
                <p class="text-[8px] font-bold text-slate-500 truncate">{{ (p.ability | translate) || '---' }}</p>
                <p class="text-[8px] font-black text-indigo-400">{{ p.nature | translate }}</p>
              </div>

              <!-- Stats -->
              <div class="space-y-0.5 mb-2 pt-2 border-t border-slate-800/50">
                @for (stat of statKeys; track stat.key) {
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-0.5">
                      <span class="text-[7px] font-black text-slate-600 uppercase w-8 leading-none">{{ stat.label }}</span>
                      @if (getNatureEffect(p, stat.key) === 'up') {
                        <span class="text-[8px] font-black text-emerald-400">▲</span>
                      } @else if (getNatureEffect(p, stat.key) === 'down') {
                        <span class="text-[8px] font-black text-rose-500">▼</span>
                      }
                    </div>
                    <div class="flex items-center gap-0.5">
                      <span class="text-[9px] font-black text-white">{{ calculateStat(p, stat.key) }}</span>
                      @if ((p.evs[stat.key] || 0) > 0) {
                        <span class="text-[7px] font-bold text-indigo-400">(+{{ p.evs[stat.key] }})</span>
                      }
                    </div>
                  </div>
                }
              </div>

              <!-- Movimientos (solo nombres) -->
              <div class="pt-2 border-t border-slate-800/50 space-y-0.5">
                @for (move of p.moves.slice(0,4); track $index) {
                  <p class="text-[7px] font-bold text-slate-500 truncate">{{ getMoveLabel(move) || '---' }}</p>
                }
                @for (empty of emptyMoves(p.moves.length); track $index) {
                  <p class="text-[7px] font-bold text-slate-700 truncate">---</p>
                }
              </div>

            </div>
          }

          <!-- Slots vacíos -->
          @for (empty of emptySlots(team.pokemon.length); track $index) {
            <div class="flex flex-col items-center justify-center aspect-[1/1.6] bg-slate-950/20 border border-dashed border-slate-800/30 rounded-2xl">
              <div class="w-1.5 h-1.5 bg-slate-800 rounded-full mb-1"></div>
              <span class="text-[8px] font-bold text-slate-700 uppercase tracking-[0.2em]">{{ 'ui.teambuilder.empty_slot' | translate }}</span>
            </div>
          }
        </div>

      </div>
    </app-card>
  `
})
export class TeamCardComponent implements OnInit {
  teambuilder = inject(TeambuilderService);
  calcService = inject(CalculatorService);
  @Input({ required: true }) team!: Team;
  @Output() onSelect = new EventEmitter<string>();
  @Output() onDelete = new EventEmitter<string>();
  @Output() onDuplicate = new EventEmitter<string>();

  natures: Nature[] = [];
  itemList = signal<any[]>([]);
  moveList = signal<any[]>([]);

  statKeys = [
    { label: 'PS',        key: 'hp'  },
    { label: 'ATK',       key: 'atk' },
    { label: 'DEF',       key: 'def' },
    { label: 'ATK.ESP',   key: 'spa' },
    { label: 'DEF.ESP',   key: 'spd' },
    { label: 'VEL',       key: 'spe' },
  ];

  ngOnInit() {
    this.calcService.getNatures().subscribe(data => this.natures = data);
    this.calcService.getItems().subscribe(items => this.itemList.set(items));
    this.calcService.getMoves().subscribe(moves => this.moveList.set(moves));
  }

  getMoveLabel(moveKey: string): string {
    if (!moveKey) return '---';
    const list = this.moveList();
    const found = list.find(m => m.key === moveKey || m.name?.toLowerCase() === moveKey.toLowerCase());
    return found?.name || moveKey;
  }

  getSprite(pokeKey: string): string {
    if (!pokeKey) return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
    const sprites = this.teambuilder.getPokemonSprites(pokeKey);
    return sprites.sprite3d || sprites.spriteIcon || '';
  }

  getTypes(pokeKey: string): string[] {
    const p = this.teambuilder.pokemonList().find(p => p.key === pokeKey || p.name === pokeKey);
    return p?.types || [];
  }

  getTypeIcon(typeKey: string): string {
    if (!typeKey) return '';
    const type = typeKey.includes('.') ? typeKey.split('.')[1] : typeKey;
    const map: Record<string, string> = {
      'normal': '/assets/types/normal.svg',   'fire': '/assets/types/fire.svg',
      'water': '/assets/types/water.svg',     'grass': '/assets/types/grass.svg',
      'electric': '/assets/types/electric.svg','ice': '/assets/types/ice.svg',
      'fighting': '/assets/types/fighting.svg','poison': '/assets/types/poison.svg',
      'ground': '/assets/types/ground.svg',   'flying': '/assets/types/flying.svg',
      'psychic': '/assets/types/psychic.svg', 'bug': '/assets/types/bug.svg',
      'rock': '/assets/types/rock.svg',       'ghost': '/assets/types/ghost.svg',
      'dragon': '/assets/types/dragon.svg',   'dark': '/assets/types/dark.svg',
      'steel': '/assets/types/steel.svg',     'fairy': '/assets/types/fairy.svg',
      'fuego': '/assets/types/fire.svg',      'agua': '/assets/types/water.svg',
      'planta': '/assets/types/grass.svg',    'eléctrico': '/assets/types/electric.svg',
      'hielo': '/assets/types/ice.svg',       'lucha': '/assets/types/fighting.svg',
      'veneno': '/assets/types/poison.svg',   'tierra': '/assets/types/ground.svg',
      'volador': '/assets/types/flying.svg',  'psíquico': '/assets/types/psychic.svg',
      'bicho': '/assets/types/bug.svg',       'roca': '/assets/types/rock.svg',
      'fantasma': '/assets/types/ghost.svg',  'dragón': '/assets/types/dragon.svg',
      'siniestro': '/assets/types/dark.svg',  'acero': '/assets/types/steel.svg',
      'hada': '/assets/types/fairy.svg',
      'elctrico': '/assets/types/electric.svg','psquico': '/assets/types/psychic.svg',
      'dragn': '/assets/types/dragon.svg',    'insecto': '/assets/types/bug.svg',
      'pelea': '/assets/types/fighting.svg',
    };
    return map[type.toLowerCase()] ?? '';
  }

  getItemSprite(itemKey: string): string {
    if (!itemKey) return '';
    const list = this.itemList();
    const item = list.find(i => i.key === itemKey) ||
                 list.find(i => i.name?.toLowerCase() === itemKey.toLowerCase());
    return item?.sprite || '';
  }

  getBaseStat(pokeKey: string, stat: string): number {
    const p = this.teambuilder.pokemonList().find(p => p.key === pokeKey || p.name === pokeKey);
    return (p?.baseStats as any)?.[stat.toLowerCase()] || 0;
  }

  calculateStat(member: any, statKey: string): number {
    if (!member?.species) return 0;
    const base = this.getBaseStat(member.species, statKey);
    const ev = Number(member.evs?.[statKey] || 0);
    const nature = this.natures.find(n => n.key === member.nature || n.name === member.nature);
    let natureMod = 1;
    if (nature && nature.increasedStat !== nature.decreasedStat) {
      if (nature.increasedStat?.toLowerCase() === statKey) natureMod = 1.1;
      if (nature.decreasedStat?.toLowerCase() === statKey) natureMod = 0.9;
    }
    if (statKey === 'hp') return base === 1 ? 1 : Math.floor(base + ev + 75);
    return Math.floor((base + ev + 20) * natureMod);
  }

  getNatureEffect(member: any, stat: string): 'up' | 'down' | 'neutral' {
    if (!member?.nature || !this.natures.length) return 'neutral';
    const nature = this.natures.find(n => n.key === member.nature || n.name === member.nature);
    if (!nature || nature.increasedStat === nature.decreasedStat) return 'neutral';
    if (nature.increasedStat?.toLowerCase() === stat) return 'up';
    if (nature.decreasedStat?.toLowerCase() === stat) return 'down';
    return 'neutral';
  }

  emptyMoves(count: number): any[] {
    return Array(Math.max(0, 4 - count));
  }

  emptySlots(count: number): any[] {
    return Array(Math.max(0, 6 - count));
  }

  editPokemon(event: MouseEvent, index: number) {
    event.stopPropagation();
    this.teambuilder.selectPokemonAndEdit(this.team.id!, index);
  }

  handleDelete(event: MouseEvent) {
    event.stopPropagation();
    this.onDelete.emit(this.team.id!);
  }

  handleDuplicate(event: MouseEvent) {
    event.stopPropagation();
    this.onDuplicate.emit(this.team.id!);
  }
}
