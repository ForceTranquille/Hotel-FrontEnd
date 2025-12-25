import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { SignupComponent } from './auth/signup/signup.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ReservationsComponent } from './pages/reservations/reservations.component';
import { InvoicesComponent } from './pages/invoices/invoices.component';
import { RoomsComponent } from './pages/rooms/rooms.component';
import { ClientsComponent } from './pages/clients/clients.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'reservations', component: ReservationsComponent },
  { path: 'invoices', component: InvoicesComponent },
  { path: 'rooms', component: RoomsComponent },
  { path: 'clients', component: ClientsComponent },
];  

