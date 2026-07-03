import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CalculatorService, Pokemon, Move } from '../../core/services/calculator.service';

export type StatKey = 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe';

@Component({
  selector: 'app-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './calculator.component.html',
  styleUrl: './calculator.component.css'
})
export class CalculatorComponent implements OnInit {
  pokemons: Pokemon[] = [];
  moves: Move[] = [];
  abilities: string[] = [];

  statKeys: string[] = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];

  attacker: any = this.getDefaultPokeState();
  defender: any = this.getDefaultPokeState();
  result: any = null;

  constructor(private calcService: CalculatorService) {}

  ngOnInit() {
    this.calcService.getPokemons().subscribe(data => {
      this.pokemons = data;
      this.onPokemonChange('attacker');
      this.onPokemonChange('defender');
    });

    this.calcService.getMoves().subscribe(data => {
      this.moves = data;
    });

    this.calcService.getAbilities().subscribe(data => {
      this.abilities = data;
    });
  }

  getDefaultPokeState() {
    return {
      name: 'Venusaur',
      level: 100,
      types: ['Grass', 'Poison'],
      evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 } as Record<StatKey, number>,
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 } as Record<StatKey, number>,
      nature: 'Serious',
      ability: '',
      item: '',
      moves: ['', '', '', ''],
      hpPercent: 100,
      boosts: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 } as Record<StatKey, number>
    };
  }

  onPokemonChange(side: 'attacker' | 'defender') {
    const sideData = side === 'attacker' ? this.attacker : this.defender;
    const pokeData = this.pokemons.find(p => p.name === sideData.name);
    if (pokeData) {
      sideData.types = pokeData.types;
      sideData.baseStats = pokeData.baseStats;
      sideData.ability = (pokeData.abilities && pokeData.abilities.length > 0) ? pokeData.abilities[0] : '';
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

  getPokemonSprite(name: string) {
    if (!name) return '';
    let id = name.toLowerCase().replace(/ /g, '-').replace(/'/g, '');
    
    // Convert "mega-charizard-x" to "charizard-megax"
    if (id.startsWith('mega-')) {
      const base = id.replace('mega-', '');
      if (base.endsWith('-x')) id = base.replace('-x', '-megax');
      else if (base.endsWith('-y')) id = base.replace('-y', '-megay');
      else id = base + '-mega';
    }
    // Handle "charizard-mega-x"
    else if (id.includes('-mega-x')) id = id.replace('-mega-x', '-megax');
    else if (id.includes('-mega-y')) id = id.replace('-mega-y', '-megay');
    
    return `https://play.pokemonshowdown.com/sprites/ani/${id}.gif`;
  }

  getFilteredMoves(pokemonName: string): Move[] {
    const poke = this.pokemons.find(p => p.name === pokemonName);
    if (!poke || !poke.learnset) return this.moves;
    
    // Filter moves based on learnset names (case insensitive)
    return this.moves.filter(m => 
      poke.learnset.some((l: string) => l.toLowerCase() === m.name.toLowerCase())
    );
  }

  getFinalStat(poke: any, stat: string): number {
    if (!poke.baseStats) return 0;
    const base = poke.baseStats[stat as StatKey];
    const ev = poke.evs[stat as StatKey];
    
    // Champions formula (from backend service)
    if (stat === 'hp') {
      return base === 1 ? 1 : base + ev + 75;
    }
    return Math.floor(base + ev + 20);
  }

  getStatBarWidth(poke: any, stat: string) {
    const final = this.getFinalStat(poke, stat);
    const max = stat === 'hp' ? 500 : 400; // Arbitrary max for visualization
    return Math.min(100, (final / max) * 100) + '%';
  }
}
