import { Component, inject, input, output, signal, computed, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from '../../../core/config/environment.config';
import { ImageUrlPipe } from '../../pipes/image-url.pipe';

@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [CommonModule, ImageUrlPipe],
  templateUrl: './image-upload.component.html',
  styleUrl: './image-upload.component.scss'
})
export class ImageUploadComponent implements OnChanges {
  private http = inject(HttpClient);
  private readonly adminApiUrl = API_CONFIG.endpoints.admin;

  // --- Inputs ---
  existingImageUrl = input<string | undefined | null>(null);
  folder = input<string>('services');
  label = input<string>('Image');

  // --- Outputs ---
  imageUploaded = output<string>();
  imageRemoved = output<void>();

  // --- État interne ---
  previewUrl = signal<string | null>(null);
  isUploading = signal(false);
  errorMessage = signal<string | null>(null);
  isDragOver = signal(false);

  private readonly MAX_SIZE_MB = 5;
  private readonly ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  private readonly ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

  /** URL à afficher : preview locale prioritaire, sinon image existante */
  displayUrl = computed(() => this.previewUrl() ?? this.existingImageUrl() ?? null);

  ngOnChanges(changes: SimpleChanges): void {
    // Quand on passe en mode édition ou on annule, on réinitialise la preview locale
    if (changes['existingImageUrl'] && !changes['existingImageUrl'].currentValue) {
      this.previewUrl.set(null);
    }
  }

  // --- Gestion du drag & drop ---
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) this.processFile(file);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.processFile(file);
    input.value = ''; // Permet de re-sélectionner le même fichier
  }

  triggerFileInput(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  removeImage(): void {
    this.previewUrl.set(null);
    this.errorMessage.set(null);
    this.imageRemoved.emit();
  }

  // --- Traitement du fichier ---
  private processFile(file: File): void {
    this.errorMessage.set(null);

    // Validation du type MIME
    if (!this.ALLOWED_TYPES.includes(file.type)) {
      this.errorMessage.set('Format non supporté. Utilisez JPG, PNG, WebP ou GIF.');
      return;
    }

    // Validation de l'extension
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!this.ALLOWED_EXTENSIONS.includes(ext)) {
      this.errorMessage.set('Extension non supportée.');
      return;
    }

    // Validation de la taille
    if (file.size > this.MAX_SIZE_MB * 1024 * 1024) {
      this.errorMessage.set(`Image trop lourde. Maximum ${this.MAX_SIZE_MB} Mo (reçu : ${(file.size / 1024 / 1024).toFixed(1)} Mo).`);
      return;
    }

    // Prévisualisation locale immédiate
    const reader = new FileReader();
    reader.onload = () => this.previewUrl.set(reader.result as string);
    reader.readAsDataURL(file);

    // Upload vers le serveur
    this.uploadFile(file);
  }

  private uploadFile(file: File): void {
    this.isUploading.set(true);
    const formData = new FormData();
    formData.append('file', file);

    this.http
      .post<{ url: string }>(
        `${this.adminApiUrl}/upload/image?folder=${this.folder()}`,
        formData
      )
      .subscribe({
        next: (response) => {
          this.isUploading.set(false);
          this.imageUploaded.emit(response.url);
        },
        error: (error) => {
          this.isUploading.set(false);
          this.previewUrl.set(null);
          this.errorMessage.set(
            error?.error?.message ?? "Erreur lors de l'upload. Veuillez réessayer."
          );
        }
      });
  }

  get fileSizeLabel(): string {
    return `${this.MAX_SIZE_MB} Mo max · JPG, PNG, WebP, GIF`;
  }
}
