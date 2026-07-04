import { Component, OnInit, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { TeambuilderService } from '../../teambuilder.service';
import { AppCardComponent } from '../../../../shared/components/card/card.component';
import { FormsModule } from '@angular/forms';
import { CalculatorService, Nature, Move } from '../../../../core/services/calculator.service';
import { TranslationService } from '../../../../core/services/translation.service';

@Component({
  selector: 'app-team-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, AppCardComponent, TranslatePipe],
  template: `
    <div class="max-w-[1600px] mx-auto px-2 py-10">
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
            <h2 class="text-2xl font-black text-white tracking-tight">{{ 'ui.teambuilder.title' | translate }}</h2>
            <p class="text-xs text-slate-500 uppercase tracking-widest mt-1">
              {{ 'ui.teambuilder.editing' | translate }} {{ member.nickname || (member.species | translate) || ('ui.common.new_member' | translate) }}
            </p>
          </div>
        </div>
      </div>

      <!-- Top Tabs -->
      <div class="flex items-center gap-3 mb-10 bg-slate-900/40 p-3 rounded-[32px] border border-slate-800/50 backdrop-blur-md overflow-x-auto no-scrollbar">
        @for (m of teambuilder.currentTeam(); track $index) {
          <button
            (click)="setPokemonIndex($index)"
            [ngClass]="[
              'flex items-center gap-2 px-4 py-2.5 rounded-[24px] transition-all duration-300 flex-1 min-w-0 relative group border',
              selectedPokemonIndex === $index ? 'bg-indigo-600 border-indigo-400 text-white shadow-xl shadow-indigo-900/40' : 'bg-slate-950/40 border-slate-800/50 text-slate-500 hover:border-slate-600 hover:text-slate-300'
            ]"
          >
            <div class="w-10 h-10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <img [src]="getSprite(m.species)" class="w-full h-full object-contain filter drop-shadow-lg" [alt]="m.species">
            </div>
            <div class="flex flex-col items-start">
               <span class="font-black text-[10px] uppercase tracking-tighter opacity-60">Slot {{ $index + 1 }}</span>
               <span class="font-bold truncate text-sm leading-tight">{{ m.nickname || (m.species | translate) || ('ui.common.empty' | translate) }}</span>
            </div>
          </button>
        }
        @if (teambuilder.currentTeam().length < 6) {
          <button 
            (click)="addMember()"
            class="w-12 h-12 rounded-full border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-600 hover:border-indigo-500 hover:text-indigo-500 transition-all group"
            title="Añadir Pokémon"
          >
            <span class="material-symbols-outlined group-hover:scale-110 transition-transform">add</span>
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
                   <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">{{ 'ui.teambuilder.select_pokemon' | translate }}</label>
                   <input 
                     #pokemonInput
                     [ngModel]="getLabel(member.species, getNameFromList(pokemonList, member.species))" 
                     (ngModelChange)="onSpeciesChange($event)" 
                     (blur)="resetInputOnBlur(pokemonInput, member.species, pokemonList)"
                     list="pokemon-list"
                     [placeholder]="'ui.common.search_pokemon' | translate"
                     class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500 transition-all"
                   >
                   <datalist id="pokemon-list">
                      <option *ngFor="let p of pokemonList" [value]="getLabel(p.key, p.name)">{{ getLabel(p.key, p.name) }}</option>
                   </datalist>
                </div>

                  <!-- Imagen Pokémon con Overlays -->
                  <div class="relative group mx-auto w-fit">
                    <img [src]="getPokemonImage(member.species)" [alt]="member.species" class="w-48 h-48 object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.1)] group-hover:scale-110 transition-transform duration-500">
                    
                    <!-- Género (Arriba Izquierda) -->
                    <div class="absolute top-0 left-0 p-2 z-20">
                       @if (member.species) {
                          <div class="relative bg-slate-900/60 backdrop-blur-md rounded-full border border-white/10 shadow-lg hover:bg-slate-800 transition-colors cursor-pointer group/gender">
                             <select 
                               [(ngModel)]="member.gender" 
                               (ngModelChange)="saveChanges()"
                               class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                             >
                                <option value="M">Macho</option>
                                <option value="F">Hembra</option>
                             </select>
                             <div class="flex items-center gap-1.5 px-2.5 py-1">
                               <span [class]="member.gender === 'M' ? 'text-blue-400' : 'text-pink-400'" class="material-symbols-outlined text-[16px] leading-none">
                                 {{ member.gender === 'M' ? 'male' : 'female' }}
                               </span>
                             </div>
                          </div>
                       }
                    </div>

                    <!-- Tipos (Arriba Derecha) -->
                    <div class="absolute top-0 right-0 p-2 flex gap-1 z-20">
                       @for (type of getPokemonTypes(member.species); track type) {
                         <img [src]="getTypeIcon(type)" [alt]="type" class="h-6 drop-shadow-lg object-contain">
                       }
                    </div>
                  </div>
                  
                  <div class="w-full">
                     <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Apodo (Nickname)</label>
                     <input 
                       [(ngModel)]="member.nickname"
                       (ngModelChange)="saveChanges()"
                       maxlength="12"
                       placeholder="Escribe un apodo..."
                       class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-black text-lg outline-none focus:border-indigo-600 transition-all placeholder:text-slate-800"
                     >
                  </div>

                <div class="space-y-4 pt-6 border-t border-slate-800">
                  <div class="flex-1 relative">
                           <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">{{'ui.teambuilder.item' | translate}}</label>
                           <!-- Input con imagen del item seleccionado a la izquierda -->
                           <div #itemInputRef class="flex items-center bg-slate-950 border rounded-xl px-3 py-2.5 gap-2 transition-all cursor-pointer"
                                [class]="itemDropdownOpen ? 'border-indigo-500' : 'border-slate-800'">
                             @if (member.item && !itemDropdownOpen) {
                               <img [src]="getItemImage(member.item)" class="w-5 h-5 object-contain flex-shrink-0" referrerpolicy="no-referrer" (error)="onItemImgError($event, member.item)">
                             }
                             <input
                               [value]="itemDropdownOpen ? itemSearch : getLabel(member.item, getNameFromList(itemList, member.item))"
                               (focus)="openItemDropdown()"
                               (blur)="closeItemDropdown()"
                               (input)="filterItemsDropdown($any($event.target).value)"
                               [placeholder]="'ui.common.search_item' | translate"
                               class="flex-1 bg-transparent text-white font-bold outline-none text-sm placeholder:text-slate-600"
                             >
                           </div>
                           <!-- Dropdown: fixed para escapar del overflow:hidden del card -->
                           @if (itemDropdownOpen) {
                             <div class="fixed bg-slate-900 border border-slate-700 rounded-xl overflow-hidden z-[9999] max-h-56 overflow-y-auto shadow-2xl"
                                  [style.top.px]="itemDropdownRect.bottom"
                                  [style.left.px]="itemDropdownRect.left"
                                  [style.width.px]="itemDropdownRect.width">
                               @for (item of filteredItemList; track item.key) {
                                 <div class="flex items-center gap-2.5 px-3 py-2 hover:bg-slate-800 cursor-pointer transition-colors"
                                      (mousedown)="selectItemFromDropdown(item)">
                                   <img [src]="getItemImage(item.key)" class="w-5 h-5 object-contain flex-shrink-0" referrerpolicy="no-referrer" (error)="onItemImgError($event, item.key)">
                                   <span class="text-white text-sm font-medium">{{ getLabel(item.key, item.name) }}</span>
                                 </div>
                               }
                               @if (filteredItemList.length === 0) {
                                 <div class="px-3 py-3 text-slate-500 text-sm text-center">Sin resultados</div>
                               }
                             </div>
                           }
                        </div>
                   <div>
                      <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">{{ 'ui.teambuilder.ability' | translate }}</label>
                      <select [(ngModel)]="member.ability" (ngModelChange)="saveChanges()" class="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500 transition-all text-sm cursor-pointer">
                         <option value="">{{ 'ui.common.select_ability' | translate }}</option>
                         <option *ngFor="let abi of getPokemonAbilities(member.species)" [value]="abi">{{ abi | translate }}</option>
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
                    <h3 class="text-xl font-black text-white tracking-tighter uppercase">Reparto de Puntos</h3>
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
                  <div class="grid grid-cols-12 gap-4 items-center group">

                    <!-- Nombre + flecha dentro del mismo bloque -->
                    <div class="col-span-2 flex items-center gap-1">
                      <p class="text-sm font-black text-slate-400 uppercase tracking-tighter group-hover:text-white transition-colors leading-none">{{ ('ui.stats.' + stat.toLowerCase()) | translate }}</p>
                      @if (getNatureEffect(stat) === 'up') {
                        <span class="material-symbols-outlined text-emerald-400 text-base leading-none">keyboard_double_arrow_up</span>
                      } @else if (getNatureEffect(stat) === 'down') {
                        <span class="material-symbols-outlined text-rose-500 text-base leading-none">keyboard_double_arrow_down</span>
                      }
                    </div>

                    <!-- Barra más ancha -->
                    <div class="col-span-6">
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

                    <!-- Total sin label "TOTAL" -->
                    <div class="col-span-2 text-right">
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
                    <label class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-1 block">{{ 'ui.teambuilder.nature' | translate }}</label>
                    <select [(ngModel)]="member.nature" (ngModelChange)="saveChanges()" class="bg-transparent border-none text-lg font-black text-white outline-none cursor-pointer p-0 w-full appearance-none">
                       <option *ngFor="let n of natures" [value]="n.key" class="bg-slate-900">
                         {{ n.key | translate }} 
                         @if (n.increasedStat !== n.decreasedStat) {
                           (+{{ 'ui.stats.' + n.increasedStat.toLowerCase() | translate }} -{{ 'ui.stats.' + n.decreasedStat.toLowerCase() | translate }})
                         }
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
                   @let move = getMoveInfo(member.moves[$index]);
                   <div class="p-4 bg-slate-900/40 border border-slate-800 rounded-[24px] hover:border-indigo-500/50 transition-all group relative overflow-hidden">
                      <div class="relative z-10 flex flex-col gap-2">
                         <div class="flex justify-between items-center">
                            <label class="text-[9px] font-black text-slate-600 uppercase tracking-widest block">Movimiento {{ $index + 1 }}</label>
                            <div class="flex gap-2 items-center">
                               @if (move) {
                                 <img [src]="getTypeIcon(move.type)" class="h-4" [title]="move.type | translate">
                                 <img [src]="getCategoryIcon(move.category)" class="h-4" [title]="move.category | translate">
                               }
                            </div>
                         </div>
                         <input 
                            #moveInput
                            [ngModel]="getLabel(member.moves[$index], getNameFromList(moveList, member.moves[$index]))"
                            (ngModelChange)="onMoveChange($event, $index)"
                            (blur)="resetInputOnBlur(moveInput, member.moves[$index], moveList)"
                            list="moves-list"
                            [placeholder]="'ui.common.select_move' | translate"
                            class="bg-transparent border-none text-white font-bold text-lg w-full outline-none placeholder:text-white/40"
                          >
                         <datalist id="moves-list">
                            <option *ngFor="let move of moveList" [value]="getLabel(move.key, move.name)">{{ getLabel(move.key, move.name) }}</option>
                         </datalist>
                         @if (move) {
                            <div class="flex gap-3 mt-1">
                              <div class="flex items-center gap-1">
                                <span class="text-[8px] font-black text-slate-500 uppercase">{{ 'ui.moves.power' | translate }}:</span>
                                <span class="text-xs font-bold text-white">{{ move.power || '---' }}</span>
                              </div>
                              <div class="flex items-center gap-1">
                                <span class="text-[8px] font-black text-slate-500 uppercase">{{ 'ui.moves.accuracy' | translate }}:</span>
                                <span class="text-xs font-bold text-white">{{ move.accuracy ? move.accuracy + '%' : '---' }}</span>
                              </div>
                              <div class="flex items-center gap-1">
                                <span class="text-[8px] font-black text-slate-500 uppercase">{{ 'ui.moves.pp' | translate }}:</span>
                                <span class="text-xs font-bold text-white">{{ move.pp || '---' }}</span>
                              </div>
                            </div>
                          }
                      </div>
                   </div>
                }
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
  translation = inject(TranslationService);
  translateService = inject(TranslateService);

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

  // Item custom dropdown
  itemDropdownOpen = false;
  itemSearch = '';
  filteredItemList: any[] = [];
  itemDropdownRect = { top: 0, bottom: 0, left: 0, width: 0 };

  @ViewChild('itemInputRef') itemInputRef!: ElementRef;

  openItemDropdown() {
    this.itemDropdownOpen = true;
    this.itemSearch = '';
    this.filteredItemList = [...this.itemList];
    setTimeout(() => {
      if (this.itemInputRef) {
        const rect = this.itemInputRef.nativeElement.getBoundingClientRect();
        this.itemDropdownRect = {
          top: rect.top,
          bottom: rect.bottom + 4,
          left: rect.left,
          width: rect.width
        };
      }
    });
  }

  closeItemDropdown() {
    setTimeout(() => { this.itemDropdownOpen = false; }, 160);
  }

  filterItemsDropdown(query: string) {
    this.itemSearch = query;
    const q = query.toLowerCase();
    this.filteredItemList = this.itemList.filter(item =>
      this.getLabel(item.key, item.name).toLowerCase().includes(q) ||
      (item.name || '').toLowerCase().includes(q)
    );
  }

  selectItemFromDropdown(item: any) {
    this.onItemChange(this.getLabel(item.key, item.name));
    this.itemDropdownOpen = false;
    this.itemSearch = '';
  }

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
      this.filteredItemList = [...this.itemList];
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

  getTypeIcon(typeKey: string): string {
    if (!typeKey) return '';
    const type = typeKey.includes('.') ? typeKey.split('.')[1] : typeKey;

    const typeMap: Record<string, string> = {
      // English
      'normal': '/assets/types/normal.svg',
      'fire': '/assets/types/fire.svg',
      'water': '/assets/types/water.svg',
      'grass': '/assets/types/grass.svg',
      'electric': '/assets/types/electric.svg',
      'ice': '/assets/types/ice.svg',
      'fighting': '/assets/types/fighting.svg',
      'poison': '/assets/types/poison.svg',
      'ground': '/assets/types/ground.svg',
      'flying': '/assets/types/flying.svg',
      'psychic': '/assets/types/psychic.svg',
      'bug': '/assets/types/bug.svg',
      'rock': '/assets/types/rock.svg',
      'ghost': '/assets/types/ghost.svg',
      'dragon': '/assets/types/dragon.svg',
      'dark': '/assets/types/dark.svg',
      'steel': '/assets/types/steel.svg',
      'fairy': '/assets/types/fairy.svg',
      // Spanish con tilde
      'fuego': '/assets/types/fire.svg',
      'agua': '/assets/types/water.svg',
      'planta': '/assets/types/grass.svg',
      'eléctrico': '/assets/types/electric.svg',
      'hielo': '/assets/types/ice.svg',
      'lucha': '/assets/types/fighting.svg',
      'veneno': '/assets/types/poison.svg',
      'tierra': '/assets/types/ground.svg',
      'volador': '/assets/types/flying.svg',
      'psíquico': '/assets/types/psychic.svg',
      'bicho': '/assets/types/bug.svg',
      'roca': '/assets/types/rock.svg',
      'fantasma': '/assets/types/ghost.svg',
      'dragón': '/assets/types/dragon.svg',
      'siniestro': '/assets/types/dark.svg',
      'acero': '/assets/types/steel.svg',
      'hada': '/assets/types/fairy.svg',
      // Spanish SIN tilde (claves reales de la BD)
      'elctrico': '/assets/types/electric.svg',
      'psquico': '/assets/types/psychic.svg',
      'dragn': '/assets/types/dragon.svg',
      // Variantes alternativas en la BD
      'insecto': '/assets/types/bug.svg',
      'pelea': '/assets/types/fighting.svg',
    };

    return typeMap[type.toLowerCase()] ?? '';
  }

  getCategoryIcon(catKey: string): string {
    if (!catKey) return '';
    const category = catKey.includes('.') ? catKey.split('.')[1] : catKey;
    const lowerCat = category.toLowerCase().trim();

    if (['physical', 'físico', 'fisico'].includes(lowerCat)) return '/assets/categories/physical.png';
    if (['special', 'especial'].includes(lowerCat))           return '/assets/categories/special.png';
    if (['status', 'estado'].includes(lowerCat))              return '/assets/categories/status.png';

    return '';
  }

  getMoveInfo(moveKey: string): Move | undefined {
    if (!moveKey) return undefined;
    // Buscar primero por key exacto, luego por nombre como fallback
    return this.moveList.find(m => m.key === moveKey)
      ?? this.moveList.find(m => m.name.toLowerCase().trim() === moveKey.toLowerCase().trim());
  }

  onItemImgError(event: Event, itemKey: string) {
    const img = event.target as HTMLImageElement;
    const id = itemKey.replace('item.', '').replace(/_/g, '');
    const showdownUrl = `https://play.pokemonshowdown.com/sprites/itemicons/${id}.png`;
    if (img.src !== showdownUrl) {
      img.src = showdownUrl;
      img.onerror = () => {
        img.src = 'https://play.pokemonshowdown.com/sprites/itemicons/none.png';
        img.onerror = null;
      };
    }
  }

  getItemImage(itemKey: string): string {
    if (!itemKey || itemKey === 'none') return 'https://play.pokemonshowdown.com/sprites/itemicons/none.png';

    // 1. Si el item tiene sprite propio en la BD, usarlo
    const itemData = this.itemList.find(i => i.key === itemKey);
    if (itemData?.sprite) return itemData.sprite;

    // 2. Clave estándar (item.sitrus_berry): tiene traducción en i18n → PokéAPI
    const translated = this.translateService.instant(itemKey);
    const isStandardKey = translated !== itemKey;
    if (isStandardKey) {
      const slug = itemKey.replace('item.', '').replace(/_/g, '-');
      return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${slug}.png`;
    }

    // 3. Clave no estándar → usar nombre inglés del item para PokéAPI o Showdown
    const dbName = (itemData?.name || '').toLowerCase().trim();
    if (dbName) {
      const pokeApiSlug = dbName.replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${pokeApiSlug}.png`;
    }

    // 4. Último fallback: Showdown
    const itemId = itemKey.includes('.') ? itemKey.split('.')[1] : itemKey;
    return `https://play.pokemonshowdown.com/sprites/itemicons/${itemId.replace(/_/g, '')}.png`;
  }


  getPokemonTypes(species: string): string[] {
    if (!species) return [];
    const pokemon = (this.pokemonList as any[]).find(p => p.key === species);
    return pokemon?.types || [];
  }

  getSprite(pokeKey: string, isBig = false) {
    if (!pokeKey) return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';

    const p = (this.pokemonList as any[]).find(p => p.key === pokeKey);
    if (p) {
      if (isBig && p.sprite3d) return p.sprite3d;
      if (p.spriteIcon) return p.spriteIcon;
    }

    const pokeId = pokeKey.includes('.') ? pokeKey.split('.')[1] : pokeKey;
    const sprites = this.teambuilder.getPokemonSprites(pokeId);
    return isBig ? (sprites.sprite3d || sprites.spriteIcon) : sprites.spriteIcon;
  }

  getPokemonImage(pokeKey: string): string {
    if (!pokeKey) return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';

    const p = (this.pokemonList as any[]).find(p => p.key === pokeKey || p.name === pokeKey);
    if (p) {
      if (p.sprite3d) return p.sprite3d;
      if (p.spriteIcon) return p.spriteIcon;
      if (p.id) return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.id}.png`;
    }

    const pokeId = pokeKey.includes('.') ? pokeKey.split('.')[1] : pokeKey;
    const formattedName = pokeId.toLowerCase().replace(/_/g, '-');
    return `https://play.pokemonshowdown.com/sprites/dex/${formattedName}.png`;
  }

  addMember() {
    // 1. Aseguramos que haya un equipo seleccionado
    let activeId = this.teambuilder.selectedTeamId();

    if (!activeId) {
      const teams = this.teambuilder.teams();
      if (teams.length > 0) {
        activeId = teams[0].id || null;
        this.teambuilder.selectTeam(activeId);
      } else {
        const newTeam = this.teambuilder.createTeam('Mi Equipo');
        activeId = newTeam.id || null;
      }
    }

    const newMember = {
      species: '',
      nickname: '',
      item: '',
      ability: '',
      nature: 'Neutral',
      evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
      moves: [],
      gender: 'M'
    };

    this.teambuilder.addMember(newMember);
    this.teambuilder.setViewMode('editor');

    // 2. Calculamos el índice correcto (longitud - 1)
    const currentIndex = this.teambuilder.currentTeam().length - 1;
    this.setPokemonIndex(currentIndex);
  }

  onSpeciesChange(translatedValue: string) {
    if (this.member) {
      const v = translatedValue.toLowerCase();
      const p = this.pokemonList.find(p =>
        this.translateService.instant(p.key).toLowerCase() === v ||
        (p.name || '').toLowerCase() === v ||
        p.key.toLowerCase() === v
      );
      if (p) {
        this.member.species = p.key;
        const abilities = p.abilities || [];
        if (abilities.length > 0) this.member.ability = abilities[0];
        this.saveChanges();
      }
      // Si no hay match válido, NO guardamos — el blur handler reseteará el input
    }
  }

  onItemChange(translatedValue: string) {
    if (this.member) {
      const v = translatedValue.toLowerCase();
      const item = this.itemList.find(i =>
        this.translateService.instant(i.key).toLowerCase() === v ||
        (i.name || '').toLowerCase() === v ||
        i.key.toLowerCase() === v
      );
      if (item) {
        this.member.item = item.key;
      } else {
        this.member.item = translatedValue;
      }
      this.saveChanges();
    }
  }

  onMoveChange(translatedValue: string, index: number) {
    if (this.member) {
      const v = translatedValue.toLowerCase();
      const move = this.moveList.find(m =>
        this.translateService.instant(m.key).toLowerCase() === v ||
        (m.name || '').toLowerCase() === v ||
        m.key.toLowerCase() === v
      );
      if (move) {
        this.member.moves[index] = move.key;
        this.saveChanges();
      }
      // Si no hay match válido, NO guardamos — el blur handler reseteará el input
    }
  }

  /** Busca el nombre legible de un item/move/pokemon en su lista por clave */
  getNameFromList(list: any[], key: string): string {
    if (!key) return '';
    const found = list.find(i => i.key === key);
    return found?.name || key;
  }

  /** Traduce una clave; si no hay traducción, usa el nombre como fallback */
  getLabel(key: string, fallbackName?: string): string {
    const translated = this.translateService.instant(key);
    // ngx-translate devuelve la propia clave si no encuentra traducción
    if (translated === key && fallbackName) return fallbackName;
    return translated;
  }

  /** Al salir del input sin seleccionar opción válida, restaura el valor previo */
  resetInputOnBlur(inputEl: HTMLInputElement, currentKey: string, list: any[]) {
    setTimeout(() => {
      const currentLabel = this.getLabel(currentKey, this.getNameFromList(list, currentKey));
      inputEl.value = currentLabel || '';
    }, 200); // Esperar a que ngModelChange procese primero
  }

  saveChanges() {
    if (this.member) {
      this.teambuilder.updateMember(this.selectedPokemonIndex, this.member);
    }
  }

  getPokemonAbilities(pokeKey: string): string[] {
    const poke = this.pokemonList.find(p => p.key === pokeKey || p.name === pokeKey);
    return poke?.abilities || [];
  }

  getBaseStat(pokeKey: string, stat: string): number {
    const p = this.pokemonList.find(p => p.key === pokeKey || p.name === pokeKey);
    return p?.baseStats?.[stat.toLowerCase()] || 0;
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
    if (!member || !member.species) return 0;
    const base = this.getBaseStat(member.species, statName) || 0;
    const ev = Number(member.evs[statName.toLowerCase() as keyof typeof member.evs]) || 0;

    let natureMod = 1;
    const nature = this.natures.find(n => n.key === member.nature);

    if (nature && nature.increasedStat !== nature.decreasedStat) {
      if (nature.increasedStat.toLowerCase() === statName.toLowerCase()) natureMod = 1.1;
      if (nature.decreasedStat.toLowerCase() === statName.toLowerCase()) natureMod = 0.9;
    }

    if (statName.toLowerCase() === 'hp') {
      return base === 1 ? 1 : Math.floor(base + ev + 75);
    } else {
      return Math.floor((base + ev + 20) * natureMod);
    }
  }

  getRemainingEVs(member: any): number {
    if (!member || !member.evs) return 66;
    const used = Object.values(member.evs).reduce((acc: number, val: any) => acc + (Number(val) || 0), 0);
    return 66 - used;
  }

  getNatureEffect(stat: string): 'up' | 'down' | 'neutral' {
    if (!this.member || !this.member.nature || !this.natures.length) return 'neutral';

    const nature = this.natures.find(n => n.key === this.member.nature);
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
