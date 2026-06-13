import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = '';
  password = '';
  errorMessage = '';
  showPassword = false;

  constructor(
    private authService: Auth,
    private router: Router
  ) {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  login() {
    const loginData = {
      email: this.email,
      password: this.password,
    };

    this.authService.login(loginData).subscribe({
      next: (response: any) => {
        this.authService.saveToken(response.token);
        this.authService.saveRole(response.role);
        this.authService.saveUser(response.user);

        if (response.role === 'Admin') {
          this.router.navigate([
            '/admin-dashboard',
          ]);
        }

        else if (
          response.role === 'Employee'
        ) {
          this.router.navigate([
            '/employee-dashboard',
          ]);
        }

        else if (
          response.role === 'Manager'
        ) {
          this.router.navigate([
            '/manager-dashboard',
          ]);
        }

        else if (
          response.role === 'TravelAdmin'
        ) {
          this.router.navigate([
            '/travel-admin-dashboard',
          ]);
        }

        else {
          alert('Login Successful');
        }
      },

      error: (error) => {
        this.errorMessage =
          error.error.message ||
          'Login Failed';
      },
    });
  }
}