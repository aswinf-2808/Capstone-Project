import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { TravelRequest } from '../../services/travel-request';
import { Auth } from '../../services/auth';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-employee-dashboard',
  standalone: false,
  templateUrl: './employee-dashboard.html',
  styleUrl: './employee-dashboard.css',
})
export class EmployeeDashboard implements OnInit {
  requests: any[] = [];
  filteredRequests: any[] = [];

  loading = true;

  isEditMode = false;
  editingRequestId = '';
  editingRequestStatus = '';

  searchText = '';

  loggedInUser: any = null;

  showRequestList = false;

  selectedRequest: any = null;
  showDetailModal = false;

  aadharFile: File | null = null;
  panFile: File | null = null;
  passportFile: File | null = null;

  requestForm = {
    employeeId: '',
    employeeName: '',
    department: '',
    managerName: '',
    projectName: '',
    reasonForTravel: '',
    bookingType: '',
    travelType: '',
    aadharNumber: '',
    passportNumber: '',
    travelDate: '',
    daysOfStay: null as any,
    mealRequired: '',
    mealPreference: '',
  };

  constructor(
    private travelRequestService: TravelRequest,
    private authService: Auth,
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loggedInUser = this.authService.getUser();

    if (this.loggedInUser) {
      this.requestForm.employeeId =
        this.loggedInUser.employeeId;
      this.requestForm.employeeName =
        this.loggedInUser.firstName +
        ' ' +
        this.loggedInUser.lastName;
      this.requestForm.department =
        this.loggedInUser.department;
      this.requestForm.managerName =
        this.loggedInUser.managerName;
    }

    this.loadRequests();
  }

  toggleView() {
    this.showRequestList = !this.showRequestList;
  }

  openDetail(request: any) {
    this.selectedRequest = request;
    this.showDetailModal = true;
  }

  closeDetail() {
    this.selectedRequest = null;
    this.showDetailModal = false;
  }

  getManagerComments(request: any) {
    return (request.comments || []).filter(
      (c: any) => c.role === 'Manager'
    );
  }

  getTravelAdminDocuments(request: any) {
    return (request.documents || []).filter(
      (d: any) =>
        d.documentType === 'Flight Ticket' ||
        d.documentType === 'Hotel Booking'
    );
  }

  loadRequests() {
    this.loading = true;

    this.travelRequestService
      .getAllTravelRequests()
      .subscribe({
        next: (response: any) => {
          const user = this.authService.getUser();

          this.requests = (
            response.requests || []
          ).filter(
            (r: any) =>
              r.employeeId === user.employeeId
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
      (request) =>
        request.requestId?.toLowerCase().includes(search) ||
        request.employeeName?.toLowerCase().includes(search) ||
        request.projectName?.toLowerCase().includes(search)
    );
  }

  onAadharFileChange(event: any) {
    this.aadharFile = event.target.files[0];
  }

  onPanFileChange(event: any) {
    this.panFile = event.target.files[0];
  }

  onPassportFileChange(event: any) {
    this.passportFile = event.target.files[0];
  }

  canEdit(request: any): boolean {
    return (
      request.status === 'Returned By Manager' ||
      request.status === 'Returned By Travel Admin'
    );
  }

  canDelete(request: any): boolean {
    return (
      request.status === 'Pending Manager Approval' ||
      request.status === 'Returned By Manager' ||
      request.status === 'Returned By Travel Admin'
    );
  }

  validateForm(): boolean {
    if (!this.requestForm.projectName) {
      alert('Please enter Project Name');
      return false;
    }

    if (!this.requestForm.bookingType) {
      alert('Please select Booking Type');
      return false;
    }

    if (!this.requestForm.travelType) {
      alert('Please select Travel Type');
      return false;
    }

    if (!this.requestForm.travelDate) {
      alert('Please select Travel Date');
      return false;
    }

    if (!this.requestForm.reasonForTravel) {
      alert('Please enter Reason For Travel');
      return false;
    }

    const aadhar = this.requestForm.aadharNumber.replace(
      /\s/g,
      ''
    );
    if (!aadhar || !/^\d{12}$/.test(aadhar)) {
      alert('Aadhar Number must be exactly 12 digits');
      return false;
    }

    if (this.requestForm.travelType === 'International') {
      const passport =
        this.requestForm.passportNumber.toUpperCase();
      if (!passport || !/^[A-Z]\d{7}$/.test(passport)) {
        alert(
          'Passport Number must be 1 letter followed by 7 digits. Example: A1234567'
        );
        return false;
      }
    }

    if (
      this.requestForm.travelType === 'Domestic' &&
      !this.aadharFile &&
      !this.isEditMode
    ) {
      alert('Please upload your Aadhar Card document');
      return false;
    }

    if (
      this.requestForm.travelType === 'International' &&
      !this.isEditMode
    ) {
      if (!this.aadharFile) {
        alert('Please upload your Aadhar Card document');
        return false;
      }
      if (!this.panFile) {
        alert('Please upload your PAN Card document');
        return false;
      }
      if (!this.passportFile) {
        alert('Please upload your Passport document');
        return false;
      }
    }

    return true;
  }

  createRequest() {
    if (!this.validateForm()) return;

    const formData = new FormData();

    formData.append('employeeId', this.requestForm.employeeId);
    formData.append('employeeName', this.requestForm.employeeName);
    formData.append('department', this.requestForm.department);
    formData.append('managerName', this.requestForm.managerName);
    formData.append('projectName', this.requestForm.projectName);
    formData.append('reasonForTravel', this.requestForm.reasonForTravel);
    formData.append('bookingType', this.requestForm.bookingType);
    formData.append('travelType', this.requestForm.travelType);
    formData.append('aadharNumber', this.requestForm.aadharNumber);
    formData.append('passportNumber', this.requestForm.passportNumber);
    formData.append('travelDate', this.requestForm.travelDate);
    formData.append('daysOfStay', this.requestForm.daysOfStay || 0);
    formData.append('mealRequired', this.requestForm.mealRequired);
    formData.append('mealPreference', this.requestForm.mealPreference);
    formData.append('status', 'Pending Manager Approval');

    if (this.aadharFile) {
      formData.append('aadhar', this.aadharFile);
    }
    if (this.panFile) {
      formData.append('pan', this.panFile);
    }
    if (this.passportFile) {
      formData.append('passport', this.passportFile);
    }

    this.http
      .post(
        'http://localhost:5000/api/travelrequests',
        formData
      )
      .subscribe({
        next: () => {
          alert('Travel Request Submitted Successfully');
          this.resetForm();
          this.loadRequests();
        },
        error: (error) => {
          alert(
            error.error?.message || 'Something went wrong'
          );
        },
      });
  }

  editRequest(request: any) {
    this.showRequestList = false;
    this.showDetailModal = false;
    this.isEditMode = true;
    this.editingRequestId = request._id;
    this.editingRequestStatus = request.status;

    this.requestForm = {
      employeeId: request.employeeId || '',
      employeeName: request.employeeName || '',
      department: request.department || '',
      managerName: request.managerName || '',
      projectName: request.projectName || '',
      reasonForTravel: request.reasonForTravel || '',
      bookingType: request.bookingType || '',
      travelType: request.travelType || '',
      aadharNumber: request.aadharNumber || '',
      passportNumber: request.passportNumber || '',
      travelDate: request.travelDate
        ? request.travelDate.split('T')[0]
        : '',
      daysOfStay: request.daysOfStay || null,
      mealRequired: request.mealRequired || '',
      mealPreference: request.mealPreference || '',
    };
  }

  updateRequest() {
    if (!this.validateForm()) return;

    const formData = new FormData();

    formData.append('employeeId', this.requestForm.employeeId);
    formData.append('employeeName', this.requestForm.employeeName);
    formData.append('department', this.requestForm.department);
    formData.append('managerName', this.requestForm.managerName);
    formData.append('projectName', this.requestForm.projectName);
    formData.append('reasonForTravel', this.requestForm.reasonForTravel);
    formData.append('bookingType', this.requestForm.bookingType);
    formData.append('travelType', this.requestForm.travelType);
    formData.append('aadharNumber', this.requestForm.aadharNumber);
    formData.append('passportNumber', this.requestForm.passportNumber);
    formData.append('travelDate', this.requestForm.travelDate);
    formData.append('daysOfStay', this.requestForm.daysOfStay || 0);
    formData.append('mealRequired', this.requestForm.mealRequired);
    formData.append('mealPreference', this.requestForm.mealPreference);
    formData.append('status', 'Pending Manager Approval');

    if (this.aadharFile) {
      formData.append('aadhar', this.aadharFile);
    }
    if (this.panFile) {
      formData.append('pan', this.panFile);
    }
    if (this.passportFile) {
      formData.append('passport', this.passportFile);
    }

    this.http
      .put(
        `http://localhost:5000/api/travelrequests/${this.editingRequestId}`,
        formData
      )
      .subscribe({
        next: () => {
          alert('Travel Request Updated Successfully');
          this.resetForm();
          this.loadRequests();
        },
        error: (error) => {
          alert(
            error.error?.message || 'Something went wrong'
          );
        },
      });
  }

  deleteRequest(id: string) {
    const confirmDelete = confirm(
      'Delete this travel request?'
    );

    if (!confirmDelete) return;

    this.travelRequestService
      .deleteTravelRequest(id)
      .subscribe({
        next: () => {
          alert('Travel Request Deleted Successfully');
          this.loadRequests();
        },
      });
  }

  resetForm() {
    this.isEditMode = false;
    this.editingRequestId = '';
    this.editingRequestStatus = '';
    this.aadharFile = null;
    this.panFile = null;
    this.passportFile = null;

    const user = this.authService.getUser();

    this.requestForm = {
      employeeId: user ? user.employeeId : '',
      employeeName: user
        ? user.firstName + ' ' + user.lastName
        : '',
      department: user ? user.department : '',
      managerName: user ? user.managerName : '',
      projectName: '',
      reasonForTravel: '',
      bookingType: '',
      travelType: '',
      aadharNumber: '',
      passportNumber: '',
      travelDate: '',
      daysOfStay: null,
      mealRequired: '',
      mealPreference: '',
    };
  }

  cancelEdit() {
    this.resetForm();
  }

  getTotalRequests() {
    return this.requests.length;
  }

  getPendingRequests() {
    return this.requests.filter((r) =>
      r.status?.includes('Pending')
    ).length;
  }

  getApprovedRequests() {
    return this.requests.filter(
      (r) => r.status === 'Approved By Manager'
    ).length;
  }

  getRejectedRequests() {
    return this.requests.filter(
      (r) => r.status === 'Rejected'
    ).length;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}