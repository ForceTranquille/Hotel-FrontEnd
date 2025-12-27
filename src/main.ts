import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { importProvidersFrom } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppComponent } from './app/app.component';
import { LoginComponent } from './app/auth/login/login.component';
import { SignupComponent } from './app/auth/signup/signup.component';
import { DashboardComponent } from './app/pages/dashboard/dashboard.component';
import { ReservationsComponent } from './app/pages/reservations/reservations.component';
import { InvoicesComponent } from './app/pages/invoices/invoices.component';
import { RoomsComponent } from './app/pages/rooms/rooms.component';
import { ClientsComponent } from './app/pages/clients/clients.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter([
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: LoginComponent },
      { path: 'signup', component: SignupComponent },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'reservations', component: ReservationsComponent },
      { path: 'invoices', component: InvoicesComponent },
      { path: 'rooms', component: RoomsComponent },
      { path: 'clients', component: ClientsComponent },
    ]),

    importProvidersFrom(HttpClientModule, FormsModule, ReactiveFormsModule),
  ],
}).catch((err) => console.error(err));
