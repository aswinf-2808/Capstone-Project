import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Login } from './components/login/login';
import { DashboardAdmin } from './components/dashboard-admin/dashboard-admin';
import { EmployeeDashboard } from './components/employee-dashboard/employee-dashboard';
import { ManagerDashboard } from './components/manager-dashboard/manager-dashboard';
import { TravelAdminDashboard } from './components/travel-admin-dashboard/travel-admin-dashboard';

const routes: Routes = [
  {
    path: '',
    component: Login,
  },
  {
    path: 'admin-dashboard',
    component: DashboardAdmin,
  },
  {
    path: 'employee-dashboard',
    component: EmployeeDashboard,
  },
  {
    path: 'manager-dashboard',
    component: ManagerDashboard,
  },
  {
    path: 'travel-admin-dashboard',
    component: TravelAdminDashboard,
  },
  {
    path: '**',
    redirectTo: '',
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}