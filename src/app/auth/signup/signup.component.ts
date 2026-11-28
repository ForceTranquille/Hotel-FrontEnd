import { environment } from '../../../environments/environment';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss']
})
export class SignupComponent {
  signupForm: FormGroup;
  error: string | null = null;

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router) {
    this.signupForm = this.fb.group({
      userName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
      role: ['user'] // rôle par défaut
    });
  }

  onSignup() {
    if (this.signupForm.invalid) {
      this.error = 'Veuillez remplir tous les champs correctement';
      return;
    }

    const { userName, email, password, confirmPassword, role } = this.signupForm.value;

    if (password !== confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas';
      return;
    }

    this.http.post(`${environment.apiUrl}/Auth/signup`, { userName, email, password, role })
      .subscribe({
        next: () => {
          console.log('Inscription réussie');
          this.error = null;
          this.signupForm.reset();
          this.router.navigate(['/login']); // redirige vers login
        },
        error: (err) => {
          console.error(err);
          this.error = err.error?.message || 'Erreur lors de l’inscription';
        }
      });
  }
}
