import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ClientsService } from '../../services/client.service';
import { Client } from '../../models/client.model';
import { SidebarComponent } from '../../components/sidebar/sidebar.component'; // <-- ajout

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, SidebarComponent], // <-- sidebar ajouté
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss']
})
export class ClientsComponent implements OnInit {
  clients: Client[] = [];
  form: Client = { id: '', fullName: '', email: '', phone: '' };

  constructor(private clientsService: ClientsService) {}

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients() {
    this.clientsService.getAll().subscribe(c => this.clients = c);
  }

  createClient() {
    if (!this.form.fullName) return;
    this.clientsService.create(this.form).subscribe(() => {
      this.resetForm();
      this.loadClients();
    });
  }

  deleteClient(id: string) {
    if (confirm('Voulez-vous vraiment supprimer ce client ?')) {
      this.clientsService.delete(id).subscribe(() => this.loadClients());
    }
  }

  resetForm() {
    this.form = { id: '', fullName: '', email: '', phone: '' };
  }
}
