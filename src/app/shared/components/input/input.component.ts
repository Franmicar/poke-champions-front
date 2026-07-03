import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppInputComponent),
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
        @if (icon) {
          <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-500 transition-colors">
            <ng-content select="[icon]"></ng-content>
          </div>
        }
        <input
          [id]="id"
          [type]="type"
          [placeholder]="placeholder"
          [disabled]="disabled"
          [(ngModel)]="value"
          (blur)="onTouched()"
          (input)="handleInput($event)"
          [ngClass]="[
            'w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm outline-none transition-all',
            'hover:border-slate-700 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 text-white placeholder-slate-600',
            icon ? 'pl-11' : ''
          ]"
        />
      </div>
    </div>
  `
})
export class AppInputComponent implements ControlValueAccessor {
  @Input() label?: string;
  @Input() placeholder = '';
  @Input() type: 'text' | 'number' | 'password' | 'search' = 'text';
  @Input() icon = false;
  @Input() id = 'input-' + Math.random().toString(36).substring(2, 9);
  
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

  handleInput(event: any) {
    this.onChange(event.target.value);
  }
}
