import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})
export class TopbarComponent {
  private router = inject(Router);

  today = new Date();
  title = signal(this.currentTitle());

  email = '';
  role = '';
  initials = '?';

  constructor() {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => this.title.set(this.currentTitle()));

    this.readUserFromToken();
  }

  /** Titre déclaré dans app.routes.ts (data: { title }) */
  private currentTitle(): string {
    let r = this.router.routerState.snapshot.root;
    while (r?.firstChild) r = r.firstChild;
    return r?.data?.['title'] ?? '';
  }

  /** Lit l'email et le rôle dans le jeton JWT (partie centrale, encodée en base64). */
  private readUserFromToken() {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      this.email = payload.email ?? '';
      this.role = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ?? payload.role ?? '';
      this.initials = this.email.slice(0, 2).toUpperCase() || '?';
    } catch {
      // jeton illisible : on affiche simplement l'avatar par défaut
    }
  }
}
