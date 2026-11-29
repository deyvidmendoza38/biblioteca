import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, LoginResponse } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  credentials = {
    login: '',
    passwd: ''
  };
  errorMessage: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  onLogin() {
    if (!this.credentials.login || !this.credentials.passwd) {
      this.errorMessage = 'Por favor complete todos los campos.';
      return;
    }

    this.authService.login(this.credentials.login, this.credentials.passwd).subscribe({
      next: (res: LoginResponse) => {
        if (res.status) {
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage = res.message || 'Credenciales incorrectas';
        }
      },
      error: (err: any) => {
        this.errorMessage = 'Error al conectar con el servidor.';
      }
    });
  }
}