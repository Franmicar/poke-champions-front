import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-type-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      [ngClass]="[
        'px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider shadow-sm border border-white/10',
        getTypeClasses(type)
      ]"
    >
      {{ type }}
    </span>
  `
})
export class TypeBadgeComponent {
  @Input() type: string = 'Normal';

  getTypeClasses(type: string): string {
    const typeColors: { [key: string]: string } = {
      Normal: 'bg-[#A8A77A] text-white',
      Fire: 'bg-[#EE8130] text-white',
      Water: 'bg-[#6390F0] text-white',
      Electric: 'bg-[#F7D02C] text-black',
      Grass: 'bg-[#7AC74C] text-white',
      Ice: 'bg-[#96D9D6] text-black',
      Fighting: 'bg-[#C22E28] text-white',
      Poison: 'bg-[#A33EA1] text-white',
      Ground: 'bg-[#E2BF65] text-black',
      Flying: 'bg-[#A98FF3] text-white',
      Psychic: 'bg-[#F95587] text-white',
      Bug: 'bg-[#A6B91A] text-white',
      Rock: 'bg-[#B6A136] text-white',
      Ghost: 'bg-[#705746] text-white',
      Dragon: 'bg-[#6F35FC] text-white',
      Steel: 'bg-[#B7B7CE] text-black',
      Fairy: 'bg-[#D685AD] text-white',
      Dark: 'bg-[#705746] text-white'
    };
    return typeColors[type] || 'bg-slate-500 text-white';
  }
}
