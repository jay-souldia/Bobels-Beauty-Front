import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../core/config/environment.config';

@Pipe({ name: 'imageUrl', standalone: true })
export class ImageUrlPipe implements PipeTransform {
  transform(value: string | null | undefined): string | null {
    if (!value) return null;
    if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('data:')) {
      return value;
    }
    return `${environment.apiBase}${value}`;
  }
}
