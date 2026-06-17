import { Directive, ElementRef, OnInit, Input } from '@angular/core';

/**
 * Directive pour focus automatique au chargement
 * Usage: <input appAutoFocus>
 * Usage conditionnel: <input [appAutoFocus]="shouldFocus">
 */
@Directive({
  selector: '[appAutoFocus]',
  standalone: true
})
export class AutoFocusDirective implements OnInit {
  @Input() appAutoFocus: boolean = true;

  constructor(private el: ElementRef) {}

  ngOnInit(): void {
    if (this.appAutoFocus) {
      // Utiliser setTimeout pour s'assurer que le DOM est bien rendu
      setTimeout(() => {
        this.el.nativeElement.focus();
      }, 100);
    }
  }
}
