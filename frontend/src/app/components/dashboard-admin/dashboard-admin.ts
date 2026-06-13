import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../../services/user';
import { Auth } from '../../services/auth';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-dashboard-admin',
  standalone: false,
  templateUrl: './dashboard-admin.html',
  styleUrl: './dashboard-admin.css',
})
export class DashboardAdmin implements OnInit {
  users: any[] = [];
  filteredUsers: any[] = [];
  managers: any[] = [];

  travelRequests: any[] = [];
  filteredTravelRequests: any[] = [];
  showTravelRequests = false;
  travelRequestsLoading = false;
  travelSearchText = '';

  loading = true;

  isEditMode = false;
  editingUserId = '';

  searchText = '';

  hardcodedManagerName = 'Raj Kumar';

  departments = [
    'Information Technology',
    'Human Resources',
    'Finance',
    'Operations',
    'Marketing',
    'Sales',
  ];

  managerDepartments = [
    'Information Technology',
    'Human Resources',
    'Finance',
    'Operations',
    'Marketing',
    'Sales',
  ];

  userForm = {
    firstName: '',
    lastName: '',
    department: '',
    email: '',
    password: '',
    role: '',
    managerName: '',
  };

  constructor(
    private userService: User,
    private authService: Auth,
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadManagers();
  }

  loadManagers() {
    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        this.managers = (response.users || []).filter(
          (u: any) => u.role === 'Manager'
        );
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.log(error);
      },
    });
  }

  loadUsers() {
    this.loading = true;

    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        this.users = (response.users || []).filter(
          (u: any) =>
            u.role === 'Employee' ||
            u.role === 'TravelAdmin' ||
            u.role === 'Manager'
        );
        this.filteredUsers = [...this.users];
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

  toggleTravelRequests() {
    this.showTravelRequests = !this.showTravelRequests;

    if (this.showTravelRequests) {
      this.loadTravelRequests();
    }
  }

  loadTravelRequests() {
    this.travelRequestsLoading = true;

    this.http
      .get('http://localhost:5000/api/travelrequests')
      .subscribe({
        next: (response: any) => {
          this.travelRequests = response.requests || [];
          this.filteredTravelRequests = [
            ...this.travelRequests,
          ];
          this.travelRequestsLoading = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.log(error);
          this.travelRequestsLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  searchTravelRequests() {
    const search = this.travelSearchText.toLowerCase();

    this.filteredTravelRequests = this.travelRequests.filter(
      (r) =>
        r.requestId?.toLowerCase().includes(search) ||
        r.employeeName?.toLowerCase().includes(search) ||
        r.projectName?.toLowerCase().includes(search) ||
        r.status?.toLowerCase().includes(search)
    );
  }

  searchUsers() {
    const search = this.searchText.toLowerCase();

    this.filteredUsers = this.users.filter(
      (user) =>
        user.firstName.toLowerCase().includes(search) ||
        user.lastName.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search) ||
        user.employeeId.toLowerCase().includes(search)
    );
  }

  onRoleChange() {
    if (this.userForm.role === 'TravelAdmin') {
      this.userForm.department = 'Travel Desk';
      this.userForm.managerName = this.hardcodedManagerName;
    } else if (this.userForm.role === 'Manager') {
      this.userForm.department = '';
      this.userForm.managerName = this.hardcodedManagerName;
    } else if (this.userForm.role === 'Employee') {
      this.userForm.department = '';
      this.userForm.managerName = '';
    }
  }

  addUser() {
    this.userService.addUser(this.userForm).subscribe({
      next: () => {
        alert('User Added Successfully');
        this.resetForm();
        this.loadUsers();
        this.loadManagers();
      },
      error: (error) => {
        alert(error.error.message);
      },
    });
  }

  editUser(user: any) {
    this.isEditMode = true;
    this.editingUserId = user._id;

    this.userForm = {
      firstName: user.firstName,
      lastName: user.lastName,
      department: user.department,
      email: user.email,
      password: '',
      role: user.role,
      managerName: user.managerName || '',
    };
  }

  updateUser() {
    const updateData = {
      firstName: this.userForm.firstName,
      lastName: this.userForm.lastName,
      department: this.userForm.department,
      email: this.userForm.email,
      role: this.userForm.role,
      managerName: this.userForm.managerName,
    };

    this.userService
      .updateUser(this.editingUserId, updateData)
      .subscribe({
        next: () => {
          alert('User Updated Successfully');
          this.resetForm();
          this.loadUsers();
          this.loadManagers();
        },
        error: (error) => {
          alert(error.error.message);
        },
      });
  }

  cancelEdit() {
    this.resetForm();
  }

  resetForm() {
    this.isEditMode = false;
    this.editingUserId = '';

    this.userForm = {
      firstName: '',
      lastName: '',
      department: '',
      email: '',
      password: '',
      role: '',
      managerName: '',
    };
  }

  deleteUser(id: string) {
    const confirmDelete = confirm(
      'Are you sure you want to delete this user?'
    );

    if (!confirmDelete) return;

    this.userService.deleteUser(id).subscribe({
      next: () => {
        alert('User Deleted Successfully');
        this.loadUsers();
        this.loadManagers();
      },
      error: (error) => {
        alert(error.error.message);
      },
    });
  }

  getTotalUsers() {
    return this.users.length;
  }

  getEmployees() {
    return this.users.filter(
      (u) => u.role === 'Employee'
    ).length;
  }

  getManagers() {
    return this.users.filter(
      (u) => u.role === 'Manager'
    ).length;
  }

  getTravelAdmins() {
    return this.users.filter(
      (u) => u.role === 'TravelAdmin'
    ).length;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}