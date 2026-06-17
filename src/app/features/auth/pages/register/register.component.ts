import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { FloatLabelModule } from 'primeng/floatlabel';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { AuthService } from '../../../../core/services/auth.service';
import {
  nameValidators,
  emailRequiredValidators,
  phoneOptionalValidators,
  passwordValidators,
  passwordMatchValidator,
} from '../../../../shared/utils/validation.utils';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    CardModule, InputTextModule, PasswordModule, ButtonModule,
    MessageModule, FloatLabelModule, ProgressSpinnerModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  private fb          = inject(FormBuilder);
  private authService = inject(AuthService);
  private router      = inject(Router);

  loading        = signal(false);
  errorMessage   = signal('');
  successMessage = signal('');

  registerForm: FormGroup = this.fb.group({
    firstName:       ['', nameValidators],
    lastName:        ['', nameValidators],
    email:           ['', emailRequiredValidators],
    password:        ['', passwordValidators],
    confirmPassword: ['', []], // validé par le groupe
    phoneNumber:     ['', phoneOptionalValidators],
  }, { validators: passwordMatchValidator('password', 'confirmPassword') });

  fieldError(name: string): string {
    const c = this.registerForm.get(name);

    if (name === 'confirmPassword' && c?.touched && c.hasError('passwordMismatch')) {
      return 'Les mots de passe ne correspondent pas';
    }

    if (!c?.touched || !c.invalid) return '';
    if (c.hasError('required'))      return 'Ce champ est requis';
    if (c.hasError('minlength'))     return `Minimum ${c.errors?.['minlength']?.requiredLength} caractères`;
    if (c.hasError('email'))         return 'Email invalide';
    if (c.hasError('phone'))         return 'Numéro de téléphone invalide (ex: 0612345678)';
    if (c.hasError('weakPassword'))  return 'Le mot de passe doit contenir lettres et chiffres';
    return '';
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      Object.values(this.registerForm.controls).forEach(c => c.markAsTouched());
      return;
    }
    this.loading.set(true);
    this.errorMessage.set('');
    const f = this.registerForm.value;
    const data = {
      firstName:       f.firstName,
      lastName:        f.lastName,
      email:           f.email,
      password:        f.password,
      confirmPassword: f.confirmPassword,
      phoneNumber:     f.phoneNumber || undefined,
    };
    this.authService.register(data).subscribe({
      next: () => {
        this.loading.set(false);
        this.successMessage.set('Compte créé avec succès ! Redirection...');
        setTimeout(() => this.router.navigate(['/auth/login']), 2000);
      },
      error: (error) => {
        this.loading.set(false);
        if (error.status === 409)      this.errorMessage.set('Un compte avec cet email existe déjà');
        else if (error.status === 0)   this.errorMessage.set('Impossible de se connecter au serveur.');
        else                           this.errorMessage.set(error.error?.message || 'Une erreur est survenue');
      },
    });
  }
}
