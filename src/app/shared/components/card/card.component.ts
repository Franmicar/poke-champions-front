import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      [ngClass]="[
        'bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden transition-all duration-300',
        paddingClasses[padding],
        hoverable ? 'hover:border-indigo-500/50 hover:bg-slate-800/50 cursor-pointer' : '',
        shadow ? 'shadow-xl shadow-black/20' : ''
      ]"
    >
      <ng-content></ng-content>
    </div>
  `
})
export class AppCardComponent {
  @Input() padding: 'none' | 'sm' | 'md' | 'lg' = 'md';
  @Input() hoverable = false;
  @Input() shadow = true;

  paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };
}
