import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  menuItems: MenuItem[] = [
    { label: 'Dashboard', icon: '📊', route: '/dashboard' },
    { label: 'Réservations', icon: '📅', route: '/reservations' },
    { label: 'Clients', icon: '👤', route: '/clients' },
    { label: 'Chambres', icon: '🛏', route: '/rooms' },
    { label: 'Factures', icon: '💰', route: '/invoices' },
  ];
}
