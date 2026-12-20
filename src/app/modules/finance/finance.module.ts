import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FinanceDashboardComponent } from './finance-dashboard/finance-dashboard.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FinanceDashboardComponent
  ]
})
export class FinanceModule {}