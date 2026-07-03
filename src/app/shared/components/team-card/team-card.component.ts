import { Component, Input, Output, EventEmitter, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Team } from '../../../core/models/pokemon.model';
import { TeambuilderService } from '../../../features/teambuilder/teambuilder.service';
import { AppCardComponent } from '../card/card.component';
import { CalculatorService, Nature } from '../../../core/services/calculator.service';

@Component({
  selector: 'app-team-card',
  standalone: true,
  imports: [CommonModule, AppCardComponent],
  template: `
    <app-card [hoverable]="true" (click)="onSelect.emit(team.id!)" class="group relative bg-[#0B1221]/40 border-slate-800/60 hover:border-indigo-500/50 transition-all duration-500 overflow-hidden">
      <div class="flex flex-col gap-8 p-4">
        
        <!-- DIV SUPERIOR: Información y Acciones -->
        <div class="flex justify-between items-end border-b border-slate-800/40 pb-6">
          <div class="space-y-3">
            @if (team.format.toLowerCase().includes('doubles')) {
              <span class="inline-flex px-2 py-1 bg-orange-500/10 text-orange-400 text-[10px] font-black rounded uppercase tracking-[0.15em] border border-orange-500/20 shadow-sm shadow-orange-500/5">
                Combates Dobles
              </span>
            } @else {
              <span class="inline-flex px-2 py-1 bg-cyan-500/10 text-cyan-400 text-[10px] font-black rounded uppercase tracking-[0.15em] border border-cyan-500/20 shadow-sm shadow-cyan-500/5">
                Combates Individuales
              </span>
            }
            <h3 class="text-3xl font-black text-white group-hover:text-indigo-400 transition-colors truncate tracking-tight">
              {{ team.name || 'Equipo sin nombre' }}
            </h3>
          </div>

          <div class="flex items-center gap-6">
             <div class="text-right">
                <p class="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Última edición</p>
                <p class="text-sm font-bold text-slate-400">Hace 2h</p>
             </div>
             <div class="flex gap-2">
               <button (click)="handleDuplicate($event)" class="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-900/50 text-slate-400 hover:bg-indigo-600 hover:text-white transition-all border border-slate-800 group/btn">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 group-hover/btn:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                  </svg>
               </button>
               <button (click)="handleDelete($event)" class="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-900/50 text-slate-400 hover:bg-red-600 hover:text-white transition-all border border-slate-800 group/btn">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 group-hover/btn:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
               </button>
             </div>
          </div>
        </div>

        <!-- DIV INFERIOR: Resumen de Pokémon -->
        <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          @for (p of team.pokemon; track $index) {
            <div (click)="editPokemon($event, $index)" class="flex flex-col bg-slate-900/20 rounded-[24px] border border-slate-800/30 p-4 hover:bg-indigo-600/10 transition-all group/pkmn cursor-pointer">
              <!-- Pokemon Sprite & Item -->
              <div class="relative w-full aspect-square flex items-center justify-center mb-4 bg-slate-950/40 rounded-2xl border border-slate-800/50 overflow-hidden">
                <div class="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover/pkmn:opacity-100 transition-opacity"></div>
                <img [src]="getSprite(p.species)" class="w-20 h-20 object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] group-hover/pkmn:scale-110 transition-transform duration-500" [alt]="p.species">
                @if (p.item) {
                  <div class="absolute bottom-2 right-2 w-8 h-8 bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-700/50 flex items-center justify-center p-1 shadow-2xl">
                    <img [src]="getItemSprite(p.item)" class="w-full h-full object-contain" [title]="p.item">
                  </div>
                }
              </div>
              
              <!-- Characteristics -->
              <div class="space-y-3">
                <h4 class="text-sm font-black text-white truncate">{{ p.species || 'Vacío' }}</h4>
                <div class="space-y-2">
                   <div class="flex items-center gap-1.5">
                      <span class="text-[8px] font-black text-slate-600 uppercase tracking-tighter w-8">ABI:</span>
                      <span class="text-[9px] font-bold text-slate-400 truncate">{{ p.ability || '---' }}</span>
                   </div>
                    <!-- Naturaleza y Efectos -->
                    <div class="space-y-1 pt-3 border-t border-slate-800/50">
                       <div class="flex items-center gap-2 mb-2">
                          <p class="text-[9px] font-black text-indigo-400 uppercase tracking-widest">{{ p.nature }}</p>
                          <div class="flex gap-2">
                             @if (getNatureInfo(p).up) {
                               <span class="text-[8px] font-black text-emerald-400 px-1.5 py-0.5 bg-emerald-500/10 rounded border border-emerald-500/20">▲ {{ getNatureInfo(p).up }}</span>
                             }
                             @if (getNatureInfo(p).down) {
                               <span class="text-[8px] font-black text-rose-500 px-1.5 py-0.5 bg-rose-500/10 rounded border border-rose-500/20">▼ {{ getNatureInfo(p).down }}</span>
                             }
                          </div>
                       </div>
                       <div class="grid grid-cols-1 gap-1">
                         @for (stat of ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe']; track stat) {
                           <div class="flex items-center justify-between">
                              <div class="flex items-center gap-1">
                                 <span class="text-[8px] font-black text-slate-500 uppercase w-5">{{ formatStat(stat) }}</span>
                                 @if (getNatureEffect(p, stat) === 'up') {
                                   <span class="text-[9px] font-black text-emerald-400 drop-shadow-[0_0_3px_rgba(52,211,153,0.4)]">▲</span>
                                 } @else if (getNatureEffect(p, stat) === 'down') {
                                   <span class="text-[9px] font-black text-rose-500 drop-shadow-[0_0_3px_rgba(244,63,94,0.4)]">▼</span>
                                 }
                              </div>
                              <div class="flex items-center gap-1.5">
                                 <span class="text-[10px] font-black text-white">{{ calculateStat(p, stat) }}</span>
                                 @if (p.evs[stat.toLowerCase()] > 0) {
                                   <span class="text-[8px] font-bold text-indigo-400 opacity-80">(+{{ p.evs[stat.toLowerCase()] }})</span>
                                 }
                              </div>
                           </div>
                         }
                      </div>
                   </div>
                </div>
              </div>
            </div>
          }
          @for (empty of [].constructor(6 - team.pokemon.length); track $index) {
            <div class="flex flex-col items-center justify-center aspect-[1/1.4] bg-slate-950/20 border border-dashed border-slate-800/30 rounded-[24px]">
              <div class="w-1.5 h-1.5 bg-slate-800 rounded-full mb-2"></div>
              <span class="text-[9px] font-bold text-slate-700 uppercase tracking-[0.2em]">Slot Vacío</span>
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
  private natureMap: Record<string, string> = {
    'firme': 'Adamant', 'audaz': 'Brave', 'fuerte': 'Hardy', 'huraña': 'Lonely', 'pícara': 'Naughty',
    'osada': 'Bold', 'dócil': 'Docile', 'agitada': 'Impish', 'floja': 'Lax', 'relajada': 'Relaxed',
    'modesta': 'Modest', 'afable': 'Mild', 'tímida': 'Bashful', 'alocada': 'Rash', 'mansa': 'Quiet',
    'serena': 'Calm', 'gentil': 'Gentle', 'amable': 'Careful', 'rara': 'Quirky', 'grosera': 'Sassy',
    'miedosa': 'Timid', 'activa': 'Hasty', 'alegre': 'Jolly', 'ingenua': 'Naive', 'seria': 'Serious'
  };

  ngOnInit() {
    this.calcService.getNatures().subscribe(data => this.natures = data);
  }

  getSprite(species: string) {
    if (!species) return 'assets/placeholder.png';
    let id = species.toLowerCase()
      .replace(' de alola', '-alola')
      .replace(' de galar', '-galar')
      .replace(' de hisui', '-hisui')
      .replace('(', '-')
      .replace(')', '')
      .replace(/\s+/g, '-');
    
    // Formas de Rotom para Showdown
    if (id.includes('calor')) id = 'rotom-heat';
    if (id.includes('lavado')) id = 'rotom-wash';
    if (id.includes('frío')) id = 'rotom-frost';
    if (id.includes('corte')) id = 'rotom-mow';
    if (id.includes('ventilador')) id = 'rotom-fan';
    
    return `https://play.pokemonshowdown.com/sprites/dex/${id}.png`;
  }

  getItemSprite(item: string) {
    if (!item || item === 'Ninguno') return 'assets/items/none.png';
    const cleanItem = item.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    return `https://play.pokemonshowdown.com/sprites/itemicons/${cleanItem}.png`;
  }

  formatStat(stat: string): string {
    const map: any = { 'hp': 'HP', 'atk': 'Atk', 'def': 'Def', 'spa': 'SpA', 'spd': 'SpD', 'spe': 'Spe' };
    return map[stat.toLowerCase()] || stat;
  }

  getBaseStat(species: string, stat: string): number {
    const p = this.teambuilder.pokemonList().find(p => p.name === species);
    return p?.baseStats?.[stat.toLowerCase()] || 0;
  }

  calculateStat(member: any, statName: string): number {
    const base = this.getBaseStat(member.species, statName);
    const ev = member.evs[statName.toLowerCase()] || 0;
    const iv = member.ivs[statName.toLowerCase()] || 31;
    const level = member.level || 50;
    
    let natureMod = 1;
    const natureName = member.nature.toLowerCase();
    const translatedName = this.natureMap[natureName] || member.nature;
    const nature = this.natures.find(n => n.name.toLowerCase() === translatedName.toLowerCase());
    
    if (nature && nature.increasedStat !== nature.decreasedStat) {
      if (nature.increasedStat.toLowerCase() === statName.toLowerCase()) natureMod = 1.1;
      if (nature.decreasedStat.toLowerCase() === statName.toLowerCase()) natureMod = 0.9;
    }

    if (statName.toLowerCase() === 'hp') {
      return Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + level + 10;
    } else {
      return Math.floor((Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5) * natureMod);
    }
  }

  getNatureEffect(member: any, stat: string): 'up' | 'down' | 'neutral' {
    if (!member || !member.nature || !this.natures.length) return 'neutral';
    
    const natureName = member.nature.toLowerCase();
    const translatedName = this.natureMap[natureName] || member.nature;
    
    const nature = this.natures.find(n => n.name.toLowerCase() === translatedName.toLowerCase());
    if (!nature || nature.increasedStat === nature.decreasedStat) return 'neutral';
    if (nature.increasedStat.toLowerCase() === stat.toLowerCase()) return 'up';
    if (nature.decreasedStat.toLowerCase() === stat.toLowerCase()) return 'down';
    return 'neutral';
  }

  getNatureInfo(member: any): { up: string, down: string } {
    if (!member || !member.nature || !this.natures.length) return { up: '', down: '' };
    
    const natureName = member.nature.toLowerCase();
    const translatedName = this.natureMap[natureName] || member.nature;
    
    const nature = this.natures.find(n => n.name.toLowerCase() === translatedName.toLowerCase());
    if (!nature || nature.increasedStat === nature.decreasedStat) return { up: '', down: '' };
    return { 
      up: this.formatStat(nature.increasedStat), 
      down: this.formatStat(nature.decreasedStat) 
    };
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
