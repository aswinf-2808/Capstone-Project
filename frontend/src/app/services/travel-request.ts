import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class TravelRequest {
  private apiUrl =
    'http://localhost:5000/api/travelrequests';

  constructor(private http: HttpClient) {}

  getAllTravelRequests() {
    return this.http.get(this.apiUrl);
  }

  createTravelRequest(requestData: any) {
    return this.http.post(
      this.apiUrl,
      requestData
    );
  }

  updateTravelRequest(
    id: string,
    requestData: any
  ) {
    return this.http.put(
      `${this.apiUrl}/${id}`,
      requestData
    );
  }

  deleteTravelRequest(id: string) {
    return this.http.delete(
      `${this.apiUrl}/${id}`
    );
  }

  getTravelRequestById(id: string) {
    return this.http.get(
      `${this.apiUrl}/${id}`
    );
  }
}