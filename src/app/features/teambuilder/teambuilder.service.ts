import { Injectable, signal, inject, computed, effect, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { PokemonData, TeamMember, Team } from '../../core/models/pokemon.model';
import { AuthService } from '../../core/services/auth.service';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TeambuilderService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private auth = inject(AuthService);
  private apiUrl = 'http://localhost:3000/api/teams';

  private teamsSignal = signal<Team[]>([]);
  private selectedTeamIdSignal = signal<string | null>(null);
  selectedPokemonIndex = signal<number>(0);
  viewMode = signal<'list' | 'overview' | 'editor'>('list');

  teams = this.teamsSignal.asReadonly();
  selectedTeamId = this.selectedTeamIdSignal.asReadonly();

  activeTeam = computed(() => {
    return this.teamsSignal().find(t => t.id === this.selectedTeamIdSignal()) || null;
  });

  currentTeam = computed(() => this.activeTeam()?.pokemon || []);

  private pokemonListSignal = signal<PokemonData[]>([]);
  pokemonList = this.pokemonListSignal.asReadonly();

  constructor() {
    this.getPokemonList().subscribe(data => {
      this.pokemonListSignal.set(data);
    });

    // Initial Load
    this.initializeTeams();

    // Auto-save effect (LocalStorage - Always backup)
    if (isPlatformBrowser(this.platformId)) {
      effect(() => {
        const teams = this.teamsSignal();
        localStorage.setItem('pokemon_teams', JSON.stringify(teams));
      });
    }
  }

  private async initializeTeams() {
    if (isPlatformBrowser(this.platformId)) {
      // 1. Cargar SIEMPRE primero de LocalStorage para respuesta inmediata
      const saved = localStorage.getItem('pokemon_teams');
      if (saved) {
        try {
          this.teamsSignal.set(JSON.parse(saved));
        } catch (e) {
          console.error('Error al parsear equipos locales', e);
        }
      }

      // 2. Si hay usuario, intentar sincronizar con el servidor
      const user = this.auth.user();
      if (user) {
        this.http.get<Team[]>(`${this.apiUrl}?userId=${user.id}`).subscribe({
          next: (teams) => {
            if (teams && teams.length > 0) {
              this.teamsSignal.set(teams);
            }
          },
          error: (err) => {
            console.warn('Servidor no disponible, usando copia local segura.');
          }
        });
      }
    }
  }

  async saveToDB(team: Team) {
    const user = this.auth.user();
    if (!user) return;

    try {
      const teamData = { ...team, userId: user.id };
      
      if (team._id) {
        return await firstValueFrom(this.http.put(`${this.apiUrl}/${team._id}`, teamData));
      } else {
        const saved = await firstValueFrom(this.http.post<Team>(this.apiUrl, teamData));
        this.teamsSignal.update(teams => teams.map(t => t.id === team.id ? saved : t));
        return saved;
      }
    } catch (error) {
      console.warn('Fallo en sincronización con el servidor, guardando en local...', error);
      return null;
    }
  }

  getPokemonSprites(species: string) {
    if (!species) return { sprite3d: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png', spriteIcon: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png' };
    
    // La especie es la clave completa 'pokemon.pikachu'
    const p = this.pokemonListSignal().find(p => p.key === species || p.name === species);
    
    if (p && (p.sprite3d || p.spriteIcon)) {
      return {
        sprite3d: p.sprite3d || p.spriteIcon || '',
        spriteIcon: p.spriteIcon || p.sprite3d || ''
      };
    }

    // Fallback si no está en la lista o no tiene sprites
    const id = species.includes('.') ? species.split('.')[1] : species;
    const cleanId = id.toLowerCase().replace(/_/g, '-');
    
    return {
      sprite3d: `https://play.pokemonshowdown.com/sprites/ani/${cleanId}.gif`,
      spriteIcon: `https://play.pokemonshowdown.com/sprites/dex/${cleanId}.png`
    };
  }

  getItemSprite(itemKey: string) {
    if (!itemKey) return '';
    const id = itemKey.includes('.') ? itemKey.split('.')[1] : itemKey;
    const cleanItem = id.replace(/_/g, '');
    return `https://play.pokemonshowdown.com/sprites/itemicons/${cleanItem}.png`;
  }

  getPokemonList() {
    return this.http.get<PokemonData[]>('http://localhost:3000/api/pokedex/pokemon');
  }

  selectTeam(id: string | null) {
    this.selectedTeamIdSignal.set(id);
    this.viewMode.set(id ? 'overview' : 'list');
    if (id) this.selectedPokemonIndex.set(0);
  }

  selectPokemon(index: number) {
    this.selectedPokemonIndex.set(index);
    this.viewMode.set('editor');
  }

  selectPokemonAndEdit(teamId: string, index: number) {
    this.selectedTeamIdSignal.set(teamId);
    this.selectedPokemonIndex.set(index);
    this.viewMode.set('editor');
  }

  setViewMode(mode: 'list' | 'overview' | 'editor') {
    this.viewMode.set(mode);
  }

  createTeam(name: string = 'Nuevo Equipo', format: string = 'Combates Individuales'): Team {
    const newTeam: Team = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      format,
      pokemon: [{
        species: '',
        nickname: '',
        item: '',
        ability: '',
        nature: 'Neutral',
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        moves: [],
        gender: 'M'
      }]
    };
    
    this.teamsSignal.update(teams => [newTeam, ...teams]);
    this.saveToDB(newTeam);

    // Salto directo al editor del primer Pokémon
    setTimeout(() => {
      this.selectPokemonAndEdit(newTeam.id!, 0);
    }, 0);

    return newTeam;
  }

  deleteTeam(id: string) {
    const team = this.teamsSignal().find(t => t.id === id);
    this.teamsSignal.update(teams => teams.filter(t => t.id !== id));
    
    if (this.selectedTeamIdSignal() === id) {
      this.selectedTeamIdSignal.set(null);
      this.viewMode.set('list');
    }

    // Delete from DB if it has a DB ID
    if (team?._id) {
      this.http.delete(`${this.apiUrl}/${team._id}`).subscribe();
    }
  }

  duplicateTeam(id: string) {
    const team = this.teamsSignal().find(t => t.id === id);
    if (team) {
      const newTeam = {
        ...team,
        id: Math.random().toString(36).substring(2, 9),
        _id: undefined, // Clear MongoDB ID for duplication
        name: `${team.name} (Copia)`
      };
      this.teamsSignal.update(teams => [...teams, newTeam]);
      this.saveToDB(newTeam);
    }
  }

  addMember(member: TeamMember) {
    const activeId = this.selectedTeamIdSignal();
    if (!activeId) return;
    this.teamsSignal.update(teams => teams.map(t => {
      if (t.id === activeId && t.pokemon.length < 6) {
        const updated = { ...t, pokemon: [...t.pokemon, member] };
        this.saveToDB(updated);
        return updated;
      }
      return t;
    }));
  }

  updateTeamName(id: string, name: string) {
    this.teamsSignal.update(teams => teams.map(t => {
      if (t.id === id) {
        const updated = { ...t, name };
        this.saveToDB(updated);
        return updated;
      }
      return t;
    }));
  }

  updateTeamFormat(id: string, format: string) {
    this.teamsSignal.update(teams => teams.map(t => {
      if (t.id === id) {
        const updated = { ...t, format };
        this.saveToDB(updated);
        return updated;
      }
      return t;
    }));
  }
  
  updateMember(index: number, member: TeamMember) {
    const activeId = this.selectedTeamIdSignal();
    if (!activeId) return;

    this.teamsSignal.update(teams => teams.map(t => {
      if (t.id === activeId) {
        const newPokemon = [...t.pokemon];
        newPokemon[index] = member;
        const updated = { ...t, pokemon: newPokemon };
        this.saveToDB(updated);
        return updated;
      }
      return t;
    }));
  }
}
