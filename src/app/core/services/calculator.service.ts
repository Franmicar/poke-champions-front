import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Pokemon {
  name: string;
  key: string;
  types: string[];
  baseStats: {
    hp: number;
    atk: number;
    def: number;
    spa: number;
    spd: number;
    spe: number;
  };
  abilities: string[];
  learnset: string[];
  sprite3d?: string;
  spriteIcon?: string;
}

export interface Move {
  name: string;       // Spanish name (primary display)
  nameEn?: string;    // English name
  key: string;        // English slug: "flamethrower"
  type: string;       // English type: "fire"
  category: string;   // "physical" | "special" | "status"
  power: number | null;
  powerMin?: number | null;
  powerMax?: number | null;
  accuracy: number | null;
  pp: number | null;
  minHits?: number | null;
  maxHits?: number | null;
  priority?: number;
  available?: boolean;
  moveClass?: string;
  flags: any;
}

export interface Ability {
  name: string;
  key: string;
  description?: string;
  shortDescription?: string;
}

export interface Nature {
  name: string;
  key: string;
  nameEn: string;
  increasedStat: string;
  decreasedStat: string;
}

@Injectable({
  providedIn: 'root'
})
export class CalculatorService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getPokemons(): Observable<Pokemon[]> {
    return this.http.get<Pokemon[]>(`${this.apiUrl}/pokedex/pokemon`);
  }

  getMoves(): Observable<Move[]> {
    return this.http.get<Move[]>(`${this.apiUrl}/pokedex/moves`);
  }

  getAbilities(): Observable<Ability[]> {
    return this.http.get<Ability[]>(`${this.apiUrl}/pokedex/abilities`);
  }

  getNatures(): Observable<Nature[]> {
    return this.http.get<Nature[]>(`${this.apiUrl}/pokedex/natures`);
  }

  getItems(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/pokedex/items`);
  }

  calculateDamage(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/calculator/calculate`, data);
  }
}
