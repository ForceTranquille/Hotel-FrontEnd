import { environment } from '../../../environments/environment';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {

  isRegister = false;

  userName = '';
  email = '';
  password = '';
  confirmPassword = '';
  role = 'user';

  error: string | null = null;
  loading = false;

  private API = `${environment.apiUrl}/Auth`;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  toggle() {
    this.isRegister = !this.isRegister;
    this.error = null;
    this.userName = '';
    this.email = '';
    this.password = '';
    this.confirmPassword = '';
  }

  submit() {
    this.error = null;
    this.loading = true;

    const email = this.email.trim().toLowerCase();
    const userName = this.userName.trim();

    if (!email || !this.password || (this.isRegister && !userName)) {
      this.error = 'Veuillez remplir tous les champs';
      this.loading = false;
      return;
    }

    if (this.isRegister) {
      if (this.password !== this.confirmPassword) {
        this.error = 'Les mots de passe ne correspondent pas';
        this.loading = false;
        return;
      }

      if (this.password.length < 6) {
        this.error = 'Mot de passe minimum 6 caractères';
        this.loading = false;
        return;
      }

      // 🔐 SIGNUP
      this.http.post(`${this.API}/signup`, {
        userName,
        email,
        password: this.password,
        role: 'user'
      }).subscribe({
        next: () => {
          alert('Inscription réussie !');
          this.toggle();
          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.error = err.error?.message || 'Erreur inscription';
          this.loading = false;
        }
      });

    } else {

      // 🔑 LOGIN
      this.http.post<{ token: string }>(`${this.API}/login`, {
        email,
        password: this.password
      }).subscribe({
        next: (res) => {
          localStorage.setItem('token', res.token);
          this.router.navigate(['/dashboard']);
          this.loading = false;
        },
        error: () => {
          this.error = 'Email ou mot de passe incorrect';
          this.loading = false;
        }
      });
    }
  }
}
