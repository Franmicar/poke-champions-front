import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeambuilderService } from '../../teambuilder.service';
import { AppCardComponent } from '../../../../shared/components/card/card.component';
import { FormsModule } from '@angular/forms';
import { CalculatorService, Nature, Move } from '../../../../core/services/calculator.service';

@Component({
  selector: 'app-team-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, AppCardComponent],
  template: `
    <div class="max-w-[1600px] mx-auto px-8 py-10">
      <!-- Header -->
      <div class="flex items-center justify-between mb-10">
        <div class="flex items-center gap-6">
          <button (click)="teambuilder.setViewMode('overview')" class="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-900/50 border border-slate-800 text-slate-400 hover:text-white hover:border-indigo-500 transition-all shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div class="h-8 w-px bg-slate-800"></div>
          <div>
            <h2 class="text-2xl font-black text-white tracking-tight">Constructor de Pokémon</h2>
            <p class="text-xs text-slate-500 uppercase tracking-widest mt-1">Personalizando a {{ member.nickname || member.species || 'Nuevo Miembro' }}</p>
          </div>
        </div>
      </div>

      <!-- Top Tabs -->
      <div class="flex gap-3 mb-10 bg-slate-900/40 p-3 rounded-[32px] border border-slate-800/50 backdrop-blur-md overflow-x-auto no-scrollbar">
        @for (m of teambuilder.currentTeam(); track $index) {
          <button
            (click)="setPokemonIndex($index)"
            [ngClass]="[
              'flex items-center gap-3 px-6 py-3 rounded-[24px] transition-all duration-300 min-w-[180px] relative group border',
              selectedPokemonIndex === $index ? 'bg-indigo-600 border-indigo-400 text-white shadow-xl shadow-indigo-900/40' : 'bg-slate-950/40 border-slate-800/50 text-slate-500 hover:border-slate-600 hover:text-slate-300'
            ]"
          >
            <div class="w-10 h-10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <img [src]="getSprite(m.species)" class="w-full h-full object-contain filter drop-shadow-lg" [alt]="m.species">
            </div>
            <div class="flex flex-col items-start">
               <span class="font-black text-[10px] uppercase tracking-tighter opacity-60">Slot {{ $index + 1 }}</span>
               <span class="font-bold truncate text-sm leading-tight">{{ m.nickname || m.species || 'Vacío' }}</span>
            </div>
          </button>
        }
        @if (teambuilder.currentTeam().length < 6) {
          <button
            (click)="addMember()"
            class="flex items-center justify-center w-14 h-14 rounded-[24px] bg-slate-950/50 border-2 border-dashed border-slate-800 text-slate-600 hover:border-indigo-500 hover:text-indigo-400 hover:bg-indigo-500/5 transition-all group"
          >
            <span class="text-2xl font-light group-hover:rotate-90 transition-transform">+</span>
          </button>
        }
      </div>

      <!-- Main Editor -->
      @if (member) {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <!-- COLUMN 1: Identity -->
          <div class="lg:col-span-3 space-y-6">
            <app-card padding="md" class="bg-slate-900/40 border-slate-800 overflow-hidden relative group">
              <div class="space-y-6 relative z-10">
                <div>
                   <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Seleccionar Pokémon</label>
                   <input 
                     [(ngModel)]="member.species" 
                     (ngModelChange)="onSpeciesChange()" 
                     list="pokemon-list"
                     placeholder="Buscar Pokémon..."
                     class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500 transition-all"
                   >
                   <datalist id="pokemon-list">
                      <option *ngFor="let p of pokemonList" [value]="p.name"></option>
                   </datalist>
                </div>

                 <!-- Imagen Pokémon con Overlays -->
                 <div class="relative group mx-auto w-fit">
                    <img [src]="getPokemonImage(member.species)" [alt]="member.species" class="w-48 h-48 object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.1)] group-hover:scale-110 transition-transform duration-500">
                    
                    <!-- Overlays: Tipos y Sexo -->
                    <div class="absolute top-0 left-0 flex flex-col gap-2 p-2">
                       <div class="flex gap-1">
                          @for (type of getPokemonTypes(member.species); track type) {
                            <img [src]="'assets/types/' + type.toLowerCase() + '.png'" [alt]="type" class="w-6 h-6 drop-shadow-md" (error)="$event.target.src = 'assets/types/unknown.png'">
                          }
                       </div>
                       <div class="bg-slate-900/60 backdrop-blur-md rounded-full p-1.5 w-fit border border-white/10 shadow-lg">
                          @if (member.gender === 'M') {
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-blue-400" viewBox="0 0 24 24" fill="currentColor"><path d="M21 9V3h-6v2h2.59L13.5 9.09a7 7 0 1 0 1.41 1.41L19 6.41V9h2zM7 19a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"/></svg>
                          } @else if (member.gender === 'F') {
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-pink-400" viewBox="0 0 24 24" fill="currentColor"><path d="M11 15.17A7 7 0 1 1 13 15.17V18h3v2h-3v3h-2v-3H8v-2h3v-2.83zM12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z"/></svg>
                          } @else {
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
                          }
                       </div>
                    </div>

                    <!-- Objeto (Bottom Right) -->
                    <div class="absolute bottom-2 right-2 w-12 h-12 bg-slate-900/80 backdrop-blur-md rounded-xl border border-white/10 flex items-center justify-center p-2 shadow-2xl group-hover:border-indigo-500/50 transition-colors overflow-hidden">
                       <img [src]="getItemImage(member.item)" class="w-full h-full object-contain" (error)="$event.target.src = 'assets/items/none.png'">
                    </div>
                 </div>
                  
                  <div class="w-full">
                     <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Apodo (Nickname)</label>
                     <input 
                       [(ngModel)]="member.nickname"
                       (ngModelChange)="saveChanges()"
                       placeholder="Escribe un apodo..."
                       class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-black text-lg outline-none focus:border-indigo-600 transition-all placeholder:text-slate-800"
                     >
                  </div>

                <div class="space-y-4 pt-6 border-t border-slate-800">
                   <div>
                      <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Objeto Equipado</label>
                      <input 
                        [(ngModel)]="member.item"
                        (ngModelChange)="saveChanges()"
                        list="items-list"
                        placeholder="Buscar objeto..."
                        class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500 transition-all text-sm"
                      >
                      <datalist id="items-list">
                        <option *ngFor="let item of itemList" [value]="item.name"></option>
                      </datalist>
                   </div>
                   <div>
                      <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Habilidad</label>
                      <select [(ngModel)]="member.ability" (ngModelChange)="saveChanges()" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500 transition-all text-sm cursor-pointer">
                         <option value="">Elegir habilidad...</option>
                         <option *ngFor="let abi of getPokemonAbilities(member.species)" [value]="abi">{{ abi }}</option>
                      </select>
                   </div>
                </div>
              </div>
            </app-card>
          </div>

          <!-- COLUMN 2: Stats & Nature -->
          <div class="lg:col-span-6">
            <app-card padding="none" class="bg-slate-900/40 border-slate-800 overflow-hidden">
              <div class="p-8 bg-slate-900/20 border-b border-slate-800/50 flex justify-between items-center">
                 <div>
                    <h3 class="text-xl font-black text-white tracking-tighter uppercase">Reparto de Puntos (EVs)</h3>
                    <p class="text-xs text-slate-500">Sistema Pokémon Champions (66 Totales / 32 Máx)</p>
                 </div>
                 <div class="text-right">
                    <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Puntos Usados</p>
                    <div class="text-3xl font-black" [class.text-indigo-400]="getRemainingEVs(member) >= 0" [class.text-red-500]="getRemainingEVs(member) < 0">
                       {{ 66 - getRemainingEVs(member) }} <span class="text-slate-700 text-xl mx-1">/</span> <span class="text-slate-500 text-xl">66</span>
                    </div>
                 </div>
              </div>

              <div class="p-8 space-y-8 min-h-[480px]">
                @for (stat of stats; track stat) {
                  <div class="grid grid-cols-12 gap-6 items-center group">
                    <div class="col-span-2 flex flex-col justify-center">
                       <div class="flex items-center gap-1.5">
                         <p class="text-sm font-black text-slate-400 uppercase tracking-tighter group-hover:text-white transition-colors">{{ stat }}</p>
                       </div>
                       <p class="text-[9px] font-bold text-slate-600">Base: {{ getBaseStat(member.species, stat) }}</p>
                    </div>
                    
                    <div class="col-span-6 px-4">
                        <input 
                          type="range" 
                          min="0" 
                          max="32"
                          step="1"
                          [value]="member.evs[stat.toLowerCase()]"
                          (input)="onEVInput($event, member, stat.toLowerCase())"
                          class="w-full h-1.5 bg-slate-800/50 rounded-full appearance-none cursor-pointer accent-indigo-500 transition-all"
                          [style.background]="'linear-gradient(to right, #6366f1 0%, #6366f1 ' + (member.evs[stat.toLowerCase()] / 32 * 100) + '%, #1e293b ' + (member.evs[stat.toLowerCase()] / 32 * 100) + '%, #1e293b 100%)'"
                        >
                    </div>

                     <div class="col-span-2 text-center">
                        <div class="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 flex items-center justify-center focus-within:border-indigo-600 transition-all shadow-inner">
                           <input 
                             type="text" 
                             [value]="member.evs[stat.toLowerCase()]"
                             (input)="onEVInput($event, member, stat.toLowerCase())"
                             (change)="onEVTextChange($event, member, stat.toLowerCase())"
                             class="bg-transparent border-none text-white font-black text-lg outline-none w-full text-center p-0"
                           >
                        </div>
                     </div>

                    <div class="col-span-2 text-right">
                       <p class="text-[8px] font-black text-slate-600 uppercase mb-0.5">Total</p>
                       <p class="text-2xl font-black text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]">{{ calculateStat(member, stat) }}</p>
                    </div>
                  </div>
                }
              </div>

              <div class="p-8 bg-indigo-500/5 border-t border-indigo-500/10 flex items-center gap-6">
                 <div class="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                 </div>
                 <div class="flex-1">
                    <label class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-1 block">Naturaleza</label>
                    <select [(ngModel)]="member.nature" (ngModelChange)="saveChanges()" class="bg-transparent border-none text-lg font-black text-white outline-none cursor-pointer p-0 w-full appearance-none">
                       <option *ngFor="let n of natures" [value]="n.name" class="bg-slate-900">
                         {{ n.name }} {{ n.increasedStat !== n.decreasedStat ? '(+' + formatStat(n.increasedStat) + ' -' + formatStat(n.decreasedStat) + ')' : '' }}
                       </option>
                    </select>
                 </div>
              </div>
            </app-card>
          </div>

          <!-- COLUMN 3: Moves -->
          <div class="lg:col-span-3 space-y-6">
             <div class="flex items-center justify-between mb-2">
                <h3 class="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Movimientos</h3>
             </div>
             
             <div class="space-y-4">
                @for (mSlot of [0,1,2,3]; track $index) {
                   <div class="p-6 bg-slate-900/40 border border-slate-800 rounded-[24px] hover:border-indigo-500/50 transition-all group relative overflow-hidden">
                      <div class="relative z-10 space-y-3">
                         <label class="text-[9px] font-black text-slate-600 uppercase tracking-widest block">Movimiento {{ $index + 1 }}</label>
                         <input 
                           [(ngModel)]="member.moves[$index]"
                           (ngModelChange)="saveChanges()"
                           list="moves-list"
                           placeholder="Elegir ataque..."
                           class="bg-transparent border-none text-white font-bold text-lg w-full outline-none placeholder:text-slate-800"
                         >
                      </div>
                   </div>
                }
                <datalist id="moves-list">
                  <option *ngFor="let move of moveList" [value]="move.name"></option>
                </datalist>
             </div>

             <div class="p-6 bg-indigo-500/5 border border-indigo-500/10 rounded-3xl">
                <p class="text-[10px] text-indigo-300 leading-relaxed font-medium">
                   <span class="font-black text-indigo-400 uppercase mr-1">Info:</span> 
                   Los cambios se guardan al instante. Usa el buscador nativo para encontrar objetos y ataques más rápido.
                </p>
             </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    
    input[type=number]::-webkit-inner-spin-button, 
    input[type=number]::-webkit-outer-spin-button { 
      -webkit-appearance: none; margin: 0; 
    }
  `]
})
export class TeamEditorComponent implements OnInit {
  teambuilder = inject(TeambuilderService);
  calcService = inject(CalculatorService);

  get selectedPokemonIndex() {
    return this.teambuilder.selectedPokemonIndex();
  }

  get member() {
    return this.teambuilder.currentTeam()[this.selectedPokemonIndex];
  }

  setPokemonIndex(index: number) {
    this.teambuilder.selectedPokemonIndex.set(index);
  }

  stats = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
  pokemonList: any[] = [];
  natures: Nature[] = [];
  itemList: any[] = [];
  moveList: Move[] = [];

  ngOnInit() {
    this.teambuilder.getPokemonList().subscribe((data: any) => this.pokemonList = data);
    this.calcService.getNatures().subscribe((data: any) => this.natures = data);
    
    this.calcService.getItems().subscribe((data: any[]) => {
      const uniqueNames = new Set();
      this.itemList = data
        .map(item => ({ ...item, name: item.name.split('/')[0].trim() }))
        .filter(item => {
          if (!uniqueNames.has(item.name)) {
            uniqueNames.add(item.name);
            return true;
          }
          return false;
        });
    });

    this.calcService.getMoves().subscribe((data: Move[]) => {
      const uniqueNames = new Set();
      this.moveList = data
        .map(move => ({ ...move, name: move.name.split('/')[0].trim() }))
        .filter(move => {
          if (!uniqueNames.has(move.name)) {
            uniqueNames.add(move.name);
            return true;
          }
          return false;
        });
    });
  }

  getItemImage(itemName: string): string {
    if (!itemName || itemName === 'Ninguno') return 'assets/items/none.png';
    const formattedName = itemName.toLowerCase().replace(/\s+/g, '-');
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${formattedName}.png`;
  }

  getPokemonTypes(species: string): string[] {
    const pokemon = this.pokemonList.find(p => p.name === species);
    return pokemon?.types || [];
  }

  getSprite(name: string, isBig = false) {
    if (!name) return '';
    const sprites = this.teambuilder.getPokemonSprites(name);
    return isBig ? sprites.sprite3d : sprites.spriteIcon;
  }

  getPokemonImage(species: string): string {
    if (!species) return 'assets/placeholder.png';
    const p = this.pokemonList.find(p => p.name === species);
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p?.id || 1}.png`;
  }

  addMember() {
    this.teambuilder.addMember({
      species: '',
      nickname: '',
      item: '',
      ability: '',
      nature: 'Neutral',
      evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: [],
      teraType: '',
      gender: 'M',
      level: 50
    });
    this.setPokemonIndex(this.teambuilder.currentTeam().length - 1);
  }

  onSpeciesChange() {
    if (this.member && this.member.species) {
      const abilities = this.getPokemonAbilities(this.member.species);
      if (abilities.length > 0) this.member.ability = abilities[0];
      this.saveChanges();
    }
  }

  saveChanges() {
    if (this.member) {
      this.teambuilder.updateMember(this.selectedPokemonIndex, this.member);
    }
  }

  getPokemonAbilities(name: string): string[] {
    const poke = this.pokemonList.find(p => p.name === name);
    return poke?.abilities || [];
  }

  getBaseStat(species: string, stat: string): number {
    const p = this.pokemonList.find(p => p.name === species);
    return p?.baseStats?.[stat.toLowerCase()] || 0;
  }

  getRemainingEVs(member: any): number {
    if (!member || !member.evs) return 66;
    const used = Object.values(member.evs).reduce((a: any, b: any) => (a as number) + (b as number), 0);
    return 66 - (used as number);
  }

  onEVInput(event: any, member: any, stat: string) {
    const newValue = parseInt(event.target.value);
    const usedExcludingCurrent = Object.keys(member.evs)
      .filter(s => s !== stat)
      .reduce((acc, s) => acc + member.evs[s], 0);
    
    const maxAllowed = Math.min(32, 66 - usedExcludingCurrent);
    
    if (newValue > maxAllowed) {
      member.evs[stat] = maxAllowed;
      event.target.value = maxAllowed;
    } else {
      member.evs[stat] = newValue;
    }
    this.saveChanges();
  }

  onEVTextChange(event: any, member: any, stat: string) {
    let val = event.target.value as string;
    if (val.includes('+')) {
      val = val.replace('+', '');
      this.setIncreasedStat(stat);
    } else if (val.includes('-')) {
      val = val.replace('-', '');
      this.setDecreasedStat(stat);
    }

    const numericVal = parseInt(val) || 0;
    this.onManualEVChange(numericVal, member, stat);
    event.target.value = member.evs[stat];
  }

  onManualEVChange(value: number, member: any, stat: string) {
    let newValue = value || 0;
    const usedExcludingCurrent = Object.keys(member.evs)
      .filter(s => s !== stat)
      .reduce((acc, s) => acc + member.evs[s], 0);
    const maxAllowed = Math.min(32, 66 - usedExcludingCurrent);
    if (newValue > maxAllowed) newValue = maxAllowed;
    if (newValue < 0) newValue = 0;
    member.evs[stat] = newValue;
    this.saveChanges();
  }

  setIncreasedStat(statName: string) {
    if (!this.member) return;
    const currentNature = this.natures.find(n => n.name === this.member?.nature);
    let currentDecreased = currentNature?.decreasedStat || 'atk';
    if (currentDecreased.toLowerCase() === statName.toLowerCase()) {
      currentDecreased = statName.toLowerCase() === 'atk' ? 'spa' : 'atk';
    }
    const newNature = this.natures.find(n => 
      n.increasedStat.toLowerCase() === statName.toLowerCase() && 
      n.decreasedStat.toLowerCase() === currentDecreased.toLowerCase()
    );
    if (newNature) {
      this.member.nature = newNature.name;
      this.saveChanges();
    }
  }

  setDecreasedStat(statName: string) {
    if (!this.member) return;
    const currentNature = this.natures.find(n => n.name === this.member?.nature);
    let currentIncreased = currentNature?.increasedStat || 'atk';
    if (currentIncreased.toLowerCase() === statName.toLowerCase()) {
      currentIncreased = statName.toLowerCase() === 'atk' ? 'spa' : 'atk';
    }
    const newNature = this.natures.find(n => 
      n.decreasedStat.toLowerCase() === statName.toLowerCase() && 
      n.increasedStat.toLowerCase() === currentIncreased.toLowerCase()
    );
    if (newNature) {
      this.member.nature = newNature.name;
      this.saveChanges();
    }
  }

  formatStat(stat: string): string {
    const map: any = { 'hp': 'HP', 'atk': 'Atk', 'def': 'Def', 'spa': 'SpA', 'spd': 'SpD', 'spe': 'Spe' };
    return map[stat.toLowerCase()] || stat;
  }

  calculateStat(member: any, statName: string): number {
    const base = this.getBaseStat(member.species, statName);
    const ev = member.evs[statName.toLowerCase()] || 0;
    const iv = member.ivs[statName.toLowerCase()] || 31;
    const level = member.level || 50;
    
    let natureMod = 1;
    const nature = this.natures.find(n => n.name === member.nature);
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

  getNatureEffect(stat: string): 'up' | 'down' | 'neutral' {
    const nature = this.natures.find(n => n.name === this.member?.nature);
    if (!nature || nature.increasedStat === nature.decreasedStat) return 'neutral';
    if (nature.increasedStat.toLowerCase() === stat.toLowerCase()) return 'up';
    if (nature.decreasedStat.toLowerCase() === stat.toLowerCase()) return 'down';
    return 'neutral';
  }

  getNatureInfo(member: any): { up: string, down: string } {
    if (!member || !this.natures.length) return { up: '', down: '' };
    const nature = this.natures.find(n => n.name === member.nature);
    if (!nature || nature.increasedStat === nature.decreasedStat) return { up: '', down: '' };
    return { 
      up: this.formatStat(nature.increasedStat), 
      down: this.formatStat(nature.decreasedStat) 
    };
  }
}
