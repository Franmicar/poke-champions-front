 import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
 import { CalculatorService, Pokemon, Move, Ability, Nature } from '../../core/services/calculator.service';
 import { TranslatePipe } from '@ngx-translate/core';
import { TranslationService } from '../../core/services/translation.service';

export type StatKey = 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe';

@Component({
  selector: 'app-calculator',
  standalone: true,
    imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './calculator.component.html',
  styleUrl: './calculator.component.css'
})
export class CalculatorComponent implements OnInit {
  calcService = inject(CalculatorService);
  translation = inject(TranslationService);

   pokemons: Pokemon[] = [];
  moves: Move[] = [];
  natures: Nature[] = [];
  itemList: any[] = [];

  statKeys: string[] = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];

  attacker: any = this.getDefaultPokeState();
  defender: any = this.getDefaultPokeState();
  result: any = null;

   constructor() {}

   ngOnInit() {
    this.calcService.getPokemons().subscribe(data => {
      this.pokemons = data;
      this.onPokemonChange('attacker');
      this.onPokemonChange('defender');
    });

    this.calcService.getMoves().subscribe(data => {
      this.moves = data;
    });

    this.calcService.getNatures().subscribe(data => {
      this.natures = data;
    });

    this.calcService.getItems().subscribe(data => {
      this.itemList = data;
    });
  }

    getDefaultPokeState() {
    return {
      name: 'pokemon.venusaur',
      level: 100,
      types: ['type.grass', 'type.poison'],
      evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 } as Record<StatKey, number>,
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 } as Record<StatKey, number>,
      nature: 'nature.serious',
      ability: '',
      abilities: [] as string[],
      item: '',
      moves: ['', '', '', ''],
      hpPercent: 100,
      boosts: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 } as Record<StatKey, number>
    };
  }

    onPokemonChange(side: 'attacker' | 'defender') {
    const sideData = side === 'attacker' ? this.attacker : this.defender;
    const pokeData = this.pokemons.find(p => p.key === sideData.name);
    if (pokeData) {
      sideData.types = pokeData.types;
      sideData.baseStats = pokeData.baseStats;
      sideData.abilities = pokeData.abilities || [];
      sideData.ability = (sideData.abilities.length > 0) ? sideData.abilities[0] : '';
    }
    this.recalculate();
  }

  recalculate() {
    const move = this.attacker.moves.find((m: string) => m !== '');
    if (!move) return;

    // Deep copy to ensure no reactivity issues during payload construction
    const payload = JSON.parse(JSON.stringify({
      attacker: this.attacker,
      defender: this.defender,
      moveName: move,
      field: {
        gameType: 'Singles',
        attackerSide: {},
        defenderSide: {}
      }
    }));

    this.calcService.calculateDamage(payload).subscribe(res => {
      this.result = res;
      // Update defender health visualization based on min damage
      if (res.damage && res.damage.length > 0) {
         const avgDamage = res.damage.reduce((a: number, b: number) => a + b, 0) / res.damage.length;
         const hp = this.getFinalStat(this.defender, 'hp');
         this.defender.hpPercent = Math.max(0, 100 - (avgDamage / hp * 100));
      }
    });
  }

    getPokemonSprite(pokeKey: string) {
    if (!pokeKey) return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
    const pokeData = this.pokemons.find(p => p.key === pokeKey);
    if (pokeData && pokeData.sprite3d) return pokeData.sprite3d;
    if (pokeData && pokeData.spriteIcon) return pokeData.spriteIcon;

    const id = pokeKey.includes('.') ? pokeKey.split('.')[1] : pokeKey;
    const formattedId = id.replace(/_/g, '-');
    return `https://play.pokemonshowdown.com/sprites/ani/${formattedId}.gif`;
  }

   getFilteredMoves(pokeKey: string): Move[] {
    const poke = this.pokemons.find(p => p.key === pokeKey);
    if (!poke || !poke.learnset) return this.moves;
    
    return this.moves.filter(m => 
      poke.learnset.some((l: string) => l === m.key || l === m.name)
    );
  }

  getFinalStat(poke: any, stat: string): number {
    if (!poke.baseStats) return 0;
    const base = Number(poke.baseStats[stat as StatKey]) || 0;
    const ev = Number(poke.evs[stat as StatKey]) || 0;
    
    // Champions formula (from backend service)
    if (stat === 'hp') {
      return base === 1 ? 1 : Math.floor(base + ev + 75);
    }
    return Math.floor(base + ev + 20);
  }

  getStatBarWidth(poke: any, stat: string) {
    const final = this.getFinalStat(poke, stat);
    const max = stat === 'hp' ? 500 : 400; // Arbitrary max for visualization
    return Math.min(100, (final / max) * 100) + '%';
  }
}
