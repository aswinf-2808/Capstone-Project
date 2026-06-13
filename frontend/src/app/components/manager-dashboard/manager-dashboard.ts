import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-manager-dashboard',
  standalone: false,
  templateUrl: './manager-dashboard.html',
  styleUrl: './manager-dashboard.css',
})
export class ManagerDashboard implements OnInit {
  requests: any[] = [];
  filteredRequests: any[] = [];

  loading = true;

  searchText = '';

  loggedInUser: any = null;

  selectedRequest: any = null;
  showDetailModal = false;

  actionForm = {
    comment: '',
    action: '',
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
          const managerFullName =
            this.loggedInUser.firstName +
            ' ' +
            this.loggedInUser.lastName;

          this.requests = (
            response.requests || []
          ).filter(
            (r: any) =>
              r.managerName === managerFullName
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
    this.actionForm = {
      comment: '',
      action: '',
    };
  }

  closeDetail() {
    this.selectedRequest = null;
    this.showDetailModal = false;
    this.actionForm = {
      comment: '',
      action: '',
    };
  }

  takeAction(action: string) {
    if (!this.actionForm.comment) {
      alert('Please add a comment before taking action');
      return;
    }

    let newStatus = '';

    if (action === 'Approve') {
      newStatus = 'Approved By Manager';
    } else if (action === 'Reject') {
      newStatus = 'Rejected';
    } else if (action === 'Return') {
      newStatus = 'Returned By Manager';
    }

    const updateData = {
      status: newStatus,
      comments: [
        ...this.selectedRequest.comments,
        {
          commentedBy:
            this.loggedInUser.firstName +
            ' ' +
            this.loggedInUser.lastName,
          role: 'Manager',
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
          alert(`Request ${action}d Successfully`);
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

  getPendingCount() {
    return this.requests.filter(
      (r) => r.status === 'Pending Manager Approval'
    ).length;
  }

  getApprovedCount() {
    return this.requests.filter(
      (r) => r.status === 'Approved By Manager'
    ).length;
  }

  getRejectedCount() {
    return this.requests.filter(
      (r) => r.status === 'Rejected'
    ).length;
  }

  getReturnedCount() {
    return this.requests.filter(
      (r) => r.status === 'Returned By Manager'
    ).length;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}