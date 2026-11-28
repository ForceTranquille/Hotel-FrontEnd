import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface MenuItem {
  label: string;
  icon: string; // nom d'icône Material Icons
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  menuItems: MenuItem[] = [
    { label: 'Tableau de bord', icon: 'space_dashboard', route: '/dashboard' },
    { label: 'Réservations', icon: 'event_available', route: '/reservations' },
    { label: 'Clients', icon: 'groups', route: '/clients' },
    { label: 'Chambres', icon: 'bed', route: '/rooms' },
    { label: 'Factures', icon: 'receipt_long', route: '/invoices' },
  ];

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
