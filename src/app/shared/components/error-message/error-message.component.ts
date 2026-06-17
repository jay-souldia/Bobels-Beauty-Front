import { Component, input, computed } from '@angular/core';
import { MessageModule } from 'primeng/message';

@Component({
  selector: 'app-error-message',
  standalone: true,
  imports: [MessageModule],
  templateUrl: './error-message.component.html'
})
export class ErrorMessageComponent {
  message = input<string>('');
  type = input<'error' | 'warning' | 'info'>('error');
  severity = computed((): 'error' | 'warn' | 'info' | 'success' | 'secondary' | 'contrast' => {
    const map = { error: 'error' as const, warning: 'warn' as const, info: 'info' as const };
    return map[this.type()];
  });
}
