import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-travel-admin-dashboard',
  standalone: false,
  templateUrl: './travel-admin-dashboard.html',
  styleUrl: './travel-admin-dashboard.css',
})
export class TravelAdminDashboard implements OnInit {
  requests: any[] = [];
  filteredRequests: any[] = [];

  loading = true;

  searchText = '';

  loggedInUser: any = null;

  selectedRequest: any = null;
  showDetailModal = false;

  ticketFile: File | null = null;
  hotelFile: File | null = null;

  actionForm = {
    comment: '',
  };

  constructor(
    private authService: Auth,
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loggedInUser = this.authService.getUser();
    this.loadRequests();
  }

  loadRequests() {
    this.loading = true;

    this.http
      .get('http://localhost:5000/api/travelrequests')
      .subscribe({
        next: (response: any) => {
          this.requests = (
            response.requests || []
          ).filter(
            (r: any) =>
              r.status === 'Approved By Manager' ||
              r.status === 'Travel Arranged' ||
              r.status === 'Completed' ||
              r.status === 'Returned By Travel Admin'
          );

          this.filteredRequests = [
            ...this.requests,
          ];

          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.log(error);
          this.loading = false;
          this.cdr.detectChanges();
        },
      });
  }

  searchRequests() {
    const search = this.searchText.toLowerCase();

    this.filteredRequests = this.requests.filter(
      (r) =>
        r.requestId?.toLowerCase().includes(search) ||
        r.employeeName?.toLowerCase().includes(search) ||
        r.projectName?.toLowerCase().includes(search)
    );
  }

  openDetail(request: any) {
    this.selectedRequest = request;
    this.showDetailModal = true;
    this.actionForm = { comment: '' };
    this.ticketFile = null;
    this.hotelFile = null;
  }

  closeDetail() {
    this.selectedRequest = null;
    this.showDetailModal = false;
    this.actionForm = { comment: '' };
    this.ticketFile = null;
    this.hotelFile = null;
  }

  onTicketFileChange(event: any) {
    this.ticketFile = event.target.files[0];
  }

  onHotelFileChange(event: any) {
    this.hotelFile = event.target.files[0];
  }

  uploadAndArrange() {
    if (!this.actionForm.comment) {
      alert('Please add a comment');
      return;
    }

    const formData = new FormData();

    formData.append('status', 'Travel Arranged');
    formData.append(
      'comments',
      JSON.stringify([
        ...this.selectedRequest.comments,
        {
          commentedBy:
            this.loggedInUser.firstName +
            ' ' +
            this.loggedInUser.lastName,
          role: 'TravelAdmin',
          comment: this.actionForm.comment,
          commentedAt: new Date(),
        },
      ])
    );

    if (this.ticketFile) {
      formData.append('ticket', this.ticketFile);
    }

    if (this.hotelFile) {
      formData.append('hotel', this.hotelFile);
    }

    this.http
      .put(
        `http://localhost:5000/api/travelrequests/${this.selectedRequest._id}/arrange`,
        formData
      )
      .subscribe({
        next: () => {
          alert('Travel Arranged Successfully');
          this.closeDetail();
          this.loadRequests();
        },
        error: (error) => {
          alert(
            error.error?.message || 'Something went wrong'
          );
        },
      });
  }

  completeRequest() {
    if (!this.actionForm.comment) {
      alert('Please add a comment');
      return;
    }

    const updateData = {
      status: 'Completed',
      comments: [
        ...this.selectedRequest.comments,
        {
          commentedBy:
            this.loggedInUser.firstName +
            ' ' +
            this.loggedInUser.lastName,
          role: 'TravelAdmin',
          comment: this.actionForm.comment,
          commentedAt: new Date(),
        },
      ],
    };

    this.http
      .put(
        `http://localhost:5000/api/travelrequests/${this.selectedRequest._id}`,
        updateData
      )
      .subscribe({
        next: () => {
          alert('Request Completed Successfully');
          this.closeDetail();
          this.loadRequests();
        },
        error: (error) => {
          alert(
            error.error?.message || 'Something went wrong'
          );
        },
      });
  }

  returnToEmployee() {
    if (!this.actionForm.comment) {
      alert('Please add a comment');
      return;
    }

    const updateData = {
      status: 'Returned By Travel Admin',
      comments: [
        ...this.selectedRequest.comments,
        {
          commentedBy:
            this.loggedInUser.firstName +
            ' ' +
            this.loggedInUser.lastName,
          role: 'TravelAdmin',
          comment: this.actionForm.comment,
          commentedAt: new Date(),
        },
      ],
    };

    this.http
      .put(
        `http://localhost:5000/api/travelrequests/${this.selectedRequest._id}`,
        updateData
      )
      .subscribe({
        next: () => {
          alert('Request Returned To Employee');
          this.closeDetail();
          this.loadRequests();
        },
        error: (error) => {
          alert(
            error.error?.message || 'Something went wrong'
          );
        },
      });
  }

  getApprovedCount() {
    return this.requests.filter(
      (r) => r.status === 'Approved By Manager'
    ).length;
  }

  getArrangedCount() {
    return this.requests.filter(
      (r) => r.status === 'Travel Arranged'
    ).length;
  }

  getCompletedCount() {
    return this.requests.filter(
      (r) => r.status === 'Completed'
    ).length;
  }

  getReturnedCount() {
    return this.requests.filter(
      (r) => r.status === 'Returned By Travel Admin'
    ).length;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}