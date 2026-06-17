import { Directive, ElementRef, Input, OnChanges, Renderer2, SimpleChanges } from '@angular/core';

/**
 * Directive pour désactiver un bouton et afficher un état de chargement
 * Usage: <button [appLoadingState]="isLoading">Enregistrer</button>
 * Comportement: désactive le bouton et ajoute un spinner quand isLoading = true
 */
@Directive({
  selector: '[appLoadingState]',
  standalone: true
})
export class LoadingStateDirective implements OnChanges {
  @Input() appLoadingState: boolean = false;
  @Input() loadingText: string = 'Chargement...';

  private originalText: string = '';
  private spinnerElement: HTMLElement | null = null;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {
    this.originalText = this.el.nativeElement.textContent || '';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['appLoadingState']) {
      if (this.appLoadingState) {
        this.setLoadingState();
      } else {
        this.removeLoadingState();
      }
    }
  }

  private setLoadingState(): void {
    const button = this.el.nativeElement as HTMLButtonElement;

    // Désactiver le bouton
    this.renderer.setAttribute(button, 'disabled', 'true');
    this.renderer.addClass(button, 'loading');

    // Sauvegarder le texte original
    if (!this.originalText) {
      this.originalText = button.textContent || '';
    }

    // Créer le spinner
    this.spinnerElement = this.renderer.createElement('span');
    this.renderer.addClass(this.spinnerElement, 'spinner');
    this.renderer.setStyle(this.spinnerElement, 'display', 'inline-block');
    this.renderer.setStyle(this.spinnerElement, 'width', '14px');
    this.renderer.setStyle(this.spinnerElement, 'height', '14px');
    this.renderer.setStyle(this.spinnerElement, 'border', '2px solid rgba(255,255,255,0.3)');
    this.renderer.setStyle(this.spinnerElement, 'border-top-color', '#fff');
    this.renderer.setStyle(this.spinnerElement, 'border-radius', '50%');
    this.renderer.setStyle(this.spinnerElement, 'animation', 'spin 0.8s linear infinite');
    this.renderer.setStyle(this.spinnerElement, 'margin-right', '8px');

    // Ajouter le keyframes animation si pas déjà présent
    this.addSpinAnimation();

    // Changer le texte et ajouter le spinner
    this.renderer.setProperty(button, 'textContent', this.loadingText);
    this.renderer.insertBefore(button, this.spinnerElement, button.firstChild);
  }

  private removeLoadingState(): void {
    const button = this.el.nativeElement as HTMLButtonElement;

    // Réactiver le bouton
    this.renderer.removeAttribute(button, 'disabled');
    this.renderer.removeClass(button, 'loading');

    // Retirer le spinner
    if (this.spinnerElement) {
      this.renderer.removeChild(button, this.spinnerElement);
      this.spinnerElement = null;
    }

    // Restaurer le texte original
    this.renderer.setProperty(button, 'textContent', this.originalText);
  }

  private addSpinAnimation(): void {
    // Vérifier si l'animation existe déjà
    const styleId = 'spin-animation';
    if (document.getElementById(styleId)) return;

    // Créer l'animation CSS
    const style = this.renderer.createElement('style');
    this.renderer.setAttribute(style, 'id', styleId);
    const css = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    this.renderer.appendChild(style, this.renderer.createText(css));
    this.renderer.appendChild(document.head, style);
  }
}
