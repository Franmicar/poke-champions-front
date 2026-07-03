export interface StatPoints {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
  [key: string]: number;
}

export interface PokemonData {
  id: string;
  name: string;
  types: string[];
  baseStats: StatPoints;
  abilities: string[];
  forms?: string[];
  sprite3d?: string;
  spriteIcon?: string;
}

export interface TeamMember {
  species: string;
  nickname?: string;
  item: string;
  ability: string;
  nature: string;
  evs: StatPoints;
  ivs: StatPoints;
  moves: string[];
  teraType: string;
  gender?: string;
  level?: number;
}

export interface Team {
  _id?: string;
  id?: string;
  userId?: string;
  name: string;
  format: string;
  pokemon: TeamMember[];
}
