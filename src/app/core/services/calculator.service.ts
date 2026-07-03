import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Pokemon {
  name: string;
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
}

export interface Move {
  name: string;
  type: string;
  category: string;
  power: number;
  accuracy: number;
  flags: any;
}

export interface Nature {
  name: string;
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

  getAbilities(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/pokedex/abilities`);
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
