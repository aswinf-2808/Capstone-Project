import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class User {
  private apiUrl = 'http://localhost:5000/api/users';

  constructor(private http: HttpClient) {}

  getAllUsers() {
    return this.http.get(this.apiUrl);
  }

  addUser(userData: any) {
    return this.http.post(this.apiUrl, userData);
  }

  updateUser(id: string, userData: any) {
    return this.http.put(`${this.apiUrl}/${id}`, userData);
  }

  deleteUser(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}