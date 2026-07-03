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

    // Auto-save effect (LocalStorage fallback)
    if (isPlatformBrowser(this.platformId)) {
      effect(() => {
        const user = this.auth.user();
        if (!user) {
          localStorage.setItem('pokemon_teams', JSON.stringify(this.teamsSignal()));
        }
      });
    }
  }

  private async initializeTeams() {
    if (isPlatformBrowser(this.platformId)) {
      const user = this.auth.user();
      if (user) {
        // Load from DB
        this.http.get<Team[]>(`${this.apiUrl}?userId=${user.id}`).subscribe(teams => {
          this.teamsSignal.set(teams);
        });
      } else {
        // Load from LocalStorage
        const saved = localStorage.getItem('pokemon_teams');
        if (saved) {
          try {
            this.teamsSignal.set(JSON.parse(saved));
          } catch (e) {
            this.teamsSignal.set([]);
          }
        }
      }
    }
  }

  async saveToDB(team: Team) {
    const user = this.auth.user();
    if (!user) return;

    const teamData = { ...team, userId: user.id };
    
    // If it has a MongoDB ID, update. Otherwise, create.
    if (team._id) {
      return firstValueFrom(this.http.put(`${this.apiUrl}/${team._id}`, teamData));
    } else {
      const saved = await firstValueFrom(this.http.post<Team>(this.apiUrl, teamData));
      // Update local signal with the new ID from DB
      this.teamsSignal.update(teams => teams.map(t => t.id === team.id ? saved : t));
      return saved;
    }
  }

  getPokemonSprites(species: string) {
    const p = this.pokemonListSignal().find(p => p.name === species);
    const id = species.toLowerCase().replace(/[^a-z0-9]/g, '');
    return {
      sprite3d: p?.sprite3d || `https://play.pokemonshowdown.com/sprites/ani/${id}.gif`,
      spriteIcon: p?.spriteIcon || `https://play.pokemonshowdown.com/sprites/dex/${id}.png`
    };
  }

  getItemSprite(item: string) {
    if (!item) return '';
    const cleanItem = item.toLowerCase().replace(/[^a-z0-9]/g, '');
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

  createTeam(name: string = 'Nuevo Equipo', format: string = '[gen9] championships') {
    const newTeam: Team = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      format,
      pokemon: []
    };
    this.teamsSignal.update(teams => [...teams, newTeam]);
    this.selectTeam(newTeam.id!);
    
    // Save to DB if logged in
    this.saveToDB(newTeam);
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
