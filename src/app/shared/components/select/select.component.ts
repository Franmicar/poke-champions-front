import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppSelectComponent),
      multi: true
    }
  ],
  template: `
    <div class="w-full">
      @if (label) {
        <label [for]="id" class="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-wider ml-1">
          {{ label }}
        </label>
      }
      <div class="relative group">
        <select
          [id]="id"
          [disabled]="disabled"
          [(ngModel)]="value"
          (blur)="onTouched()"
          (change)="handleChange($event)"
          [ngClass]="[
            'w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm outline-none transition-all appearance-none',
            'hover:border-slate-700 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 text-white cursor-pointer'
          ]"
        >
          <ng-content></ng-content>
        </select>
        <div class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 group-focus-within:text-indigo-500 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  `
})
export class AppSelectComponent implements ControlValueAccessor {
  @Input() label?: string;
  @Input() id = 'select-' + Math.random().toString(36).substring(2, 9);
  
  disabled = false;
  value: any = '';

  onChange: any = () => {};
  onTouched: any = () => {};

  writeValue(value: any): void {
    this.value = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  handleChange(event: any) {
    this.onChange(event.target.value);
  }
}
