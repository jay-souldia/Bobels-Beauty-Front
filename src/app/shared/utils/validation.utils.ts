import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

// ─── Validators simples ───────────────────────────────────────────────────────

/**
 * Valide le format email (plus permissif que Validators.email d'Angular).
 * Retourne la même clé d'erreur `email` pour rester compatible avec les templates existants.
 */
export const emailValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const valid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(control.value);
  return valid ? null : { email: { value: control.value } };
};

/**
 * Valide un numéro de téléphone français.
 * Formats acceptés : 0612345678, 06 12 34 56 78, 06.12.34.56.78, +33612345678…
 * Erreur : { phone: { value } }
 */
export const phoneValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const cleaned = control.value.replace(/[\s.-]/g, '');
  const valid = /^(?:(?:\+|00)33|0)[1-9](?:\d{8})$/.test(cleaned);
  return valid ? null : { phone: { value: control.value } };
};

/**
 * Valide qu'un mot de passe contient au moins une lettre et un chiffre.
 * Erreur : { weakPassword: true }
 */
export const passwordStrengthValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const value: string = control.value;
  const valid = /[0-9]/.test(value) && /[a-zA-Z]/.test(value);
  return valid ? null : { weakPassword: true };
};

/**
 * Valide un mot de passe fort (8+ car., majuscule, minuscule, chiffre, caractère spécial).
 * Erreur : { strongPassword: { minLength?, uppercase?, lowercase?, digit?, specialChar? } }
 */
export const strongPasswordValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const pw: string = control.value;
  const errors: Record<string, boolean> = {};
  if (pw.length < 8)                              errors['minLength']    = true;
  if (!/[A-Z]/.test(pw))                         errors['uppercase']    = true;
  if (!/[a-z]/.test(pw))                         errors['lowercase']    = true;
  if (!/[0-9]/.test(pw))                         errors['digit']        = true;
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(pw))        errors['specialChar']  = true;
  return Object.keys(errors).length > 0 ? { strongPassword: errors } : null;
};

/**
 * Validateur de groupe : vérifie que deux champs correspondent.
 * Place l'erreur `passwordMismatch` directement sur le champ de confirmation.
 * Usage : fb.group({ ... }, { validators: passwordMatchValidator('password', 'confirmPassword') })
 */
export function passwordMatchValidator(passwordField: string, confirmPasswordField: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const password        = group.get(passwordField);
    const confirmPassword = group.get(confirmPasswordField);
    if (!password || !confirmPassword) return null;

    if (password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ ...confirmPassword.errors, passwordMismatch: true });
      return { passwordMismatch: true };
    }

    // Retirer uniquement l'erreur passwordMismatch si les mots de passe correspondent
    if (confirmPassword.errors) {
      const { passwordMismatch, ...rest } = confirmPassword.errors;
      confirmPassword.setErrors(Object.keys(rest).length > 0 ? rest : null);
    }
    return null;
  };
}

/**
 * Vérifie que la date est dans le futur. Erreur : { futureDate: { value } }
 */
export const futureDateValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const input = new Date(control.value);
  const now   = new Date();
  now.setHours(0, 0, 0, 0);
  input.setHours(0, 0, 0, 0);
  return input >= now ? null : { futureDate: { value: control.value } };
};

/**
 * Vérifie que la date est dans le passé. Erreur : { pastDate: { value } }
 */
export const pastDateValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const input = new Date(control.value);
  const now   = new Date();
  now.setHours(0, 0, 0, 0);
  input.setHours(0, 0, 0, 0);
  return input <= now ? null : { pastDate: { value: control.value } };
};

/**
 * Vérifie que la date est dans une plage donnée.
 */
export function dateRangeValidator(minDate: Date, maxDate: Date): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const input = new Date(control.value);
    if (input < minDate) return { minDate: { min: minDate, actual: input } };
    if (input > maxDate) return { maxDate: { max: maxDate, actual: input } };
    return null;
  };
}

/**
 * Valide un code postal français (5 chiffres). Erreur : { postalCode: { value } }
 */
export const postalCodeValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  return /^[0-9]{5}$/.test(control.value) ? null : { postalCode: { value: control.value } };
};

/**
 * Valide un numéro SIRET (14 chiffres + clé de Luhn). Erreur : { siret: { value } }
 */
export const siretValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const cleaned = control.value.replace(/\s/g, '');
  if (!/^[0-9]{14}$/.test(cleaned)) return { siret: { value: control.value } };
  let sum = 0, isEven = false;
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i], 10);
    if (isEven) { digit *= 2; if (digit > 9) digit -= 9; }
    sum += digit;
    isEven = !isEven;
  }
  return sum % 10 === 0 ? null : { siret: { value: control.value } };
};

/**
 * Valide une URL. Erreur : { url: { value } }
 */
export const urlValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  try { new URL(control.value); return null; }
  catch { return { url: { value: control.value } }; }
};

// ─── Presets : combinaisons réutilisables ─────────────────────────────────────
//
// Ces tableaux rassemblent les combinaisons de validators les plus répétées
// à travers les formulaires du projet. Importez-les directement dans fb.group().
//
// Exemple : fb.group({ firstName: ['', nameValidators] })

/** Prénom / Nom — requis + min. 2 caractères */
export const nameValidators: ValidatorFn[] = [
  Validators.required,
  Validators.minLength(2),
];

/** Email — requis + format email */
export const emailRequiredValidators: ValidatorFn[] = [
  Validators.required,
  emailValidator,
];

/** Téléphone optionnel — format français uniquement */
export const phoneOptionalValidators: ValidatorFn[] = [
  phoneValidator,
];

/** Téléphone obligatoire — requis + format français */
export const phoneRequiredValidators: ValidatorFn[] = [
  Validators.required,
  phoneValidator,
];

/** Mot de passe — requis + min. 6 caractères + lettres ET chiffres */
export const passwordValidators: ValidatorFn[] = [
  Validators.required,
  Validators.minLength(6),
  passwordStrengthValidator,
];
