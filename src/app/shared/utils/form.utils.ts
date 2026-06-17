import { AbstractControl, FormGroup, ValidationErrors } from '@angular/forms';

/**
 * Utilitaires pour la gestion des formulaires
 */

/**
 * Marque tous les contrôles d'un FormGroup comme touchés
 * Utile pour afficher les erreurs de validation après une tentative de soumission
 */
export function markFormGroupTouched(formGroup: FormGroup): void {
  Object.keys(formGroup.controls).forEach(key => {
    const control = formGroup.get(key);
    control?.markAsTouched();

    if (control instanceof FormGroup) {
      markFormGroupTouched(control);
    }
  });
}

/**
 * Récupère tous les messages d'erreur d'un FormGroup
 * @returns Tableau de messages d'erreur formatés
 */
export function getFormErrors(formGroup: FormGroup): string[] {
  const errors: string[] = [];

  Object.keys(formGroup.controls).forEach(key => {
    const control = formGroup.get(key);
    const controlErrors: ValidationErrors | null = control?.errors || null;

    if (controlErrors) {
      Object.keys(controlErrors).forEach(errorKey => {
        errors.push(formatErrorMessage(key, errorKey, controlErrors[errorKey]));
      });
    }

    if (control instanceof FormGroup) {
      errors.push(...getFormErrors(control));
    }
  });

  return errors;
}

/**
 * Formate un message d'erreur en français
 */
function formatErrorMessage(fieldName: string, errorKey: string, errorValue: any): string {
  const fieldLabel = formatFieldName(fieldName);

  switch (errorKey) {
    case 'required':
      return `${fieldLabel} est requis`;
    case 'email':
      return `${fieldLabel} doit être une adresse email valide`;
    case 'min':
      return `${fieldLabel} doit être au minimum ${errorValue.min}`;
    case 'max':
      return `${fieldLabel} doit être au maximum ${errorValue.max}`;
    case 'minlength':
      return `${fieldLabel} doit contenir au moins ${errorValue.requiredLength} caractères`;
    case 'maxlength':
      return `${fieldLabel} ne doit pas dépasser ${errorValue.requiredLength} caractères`;
    case 'pattern':
      return `${fieldLabel} n'a pas le format attendu`;
    default:
      return `${fieldLabel} contient une erreur: ${errorKey}`;
  }
}

/**
 * Formate le nom d'un champ en label lisible
 */
function formatFieldName(fieldName: string): string {
  // Convertir camelCase en mots séparés
  const formatted = fieldName
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .trim();

  // Capitaliser la première lettre
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/**
 * Réinitialise un FormGroup avec des valeurs par défaut
 */
export function resetFormWithDefaults(formGroup: FormGroup, defaults: any = {}): void {
  formGroup.reset(defaults);
  formGroup.markAsUntouched();
  formGroup.markAsPristine();
}

/**
 * Vérifie si un contrôle a une erreur et a été touché
 */
export function hasError(control: AbstractControl | null, errorType: string): boolean {
  return !!(control && control.hasError(errorType) && control.touched);
}

/**
 * Vérifie si un formulaire est valide et a été modifié
 */
export function isFormValidAndDirty(formGroup: FormGroup): boolean {
  return formGroup.valid && formGroup.dirty;
}
