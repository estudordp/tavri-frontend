import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { Tenant, TenantService } from '../../core/services/tenant.service';

@Component({
  selector: 'app-tenant-selector',
  standalone: true,
  imports: [CommonModule, FormsModule, DropdownModule],
  template: `
    <div class="tenant-switch" *ngIf="tenants.length > 1">
      <p-dropdown
        id="tenant-select"
        [options]="tenants"
        [(ngModel)]="selectedTenant"
        optionLabel="name"
        [showClear]="false"
        [style]="{ minWidth: '188px' }"
        (onChange)="onTenantChange($event)"
        styleClass="tenant-dropdown"
        ariaLabel="Selecionar transportadora"
      >
        <ng-template let-tenant pTemplate="selectedItem">
          <span class="tenant-selected">
            <span class="material-symbols-outlined">apartment</span>
            <span class="tenant-selected-name">{{ tenant.name }}</span>
          </span>
        </ng-template>
        <ng-template let-tenant pTemplate="item">
          <div class="tenant-item">
            <div class="tenant-item-info">
              <span class="tenant-item-name">{{ tenant.name }}</span>
              <span class="tenant-item-plan">{{ tenant.plan }}</span>
            </div>
            <span class="tenant-item-branches">{{ tenant.branches }} filial(is)</span>
          </div>
        </ng-template>
      </p-dropdown>
    </div>
  `,
  styles: [`
    .tenant-switch {
      display: flex;
      align-items: center;
    }
    .tenant-selected {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    .tenant-selected .material-symbols-outlined {
      font-size: 18px;
      color: var(--tavri-color-on-surface-variant);
    }
    .tenant-selected-name {
      font-family: var(--tavri-font-sans);
      font-size: 12px;
      font-weight: 600;
      color: var(--tavri-color-on-surface);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tenant-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-width: 230px;
    }
    .tenant-item-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .tenant-item-name {
      font-family: var(--tavri-font-sans);
      font-size: 12px;
      font-weight: 600;
      color: var(--tavri-color-on-surface);
    }
    .tenant-item-plan {
      font-family: var(--tavri-font-sans);
      font-size: 10px;
      color: var(--tavri-color-on-surface-variant);
    }
    .tenant-item-branches {
      font-family: var(--tavri-font-mono);
      font-size: 10px;
      font-weight: 500;
      color: var(--tavri-color-on-surface-variant);
      white-space: nowrap;
    }
    :host ::ng-deep .tenant-dropdown.p-dropdown {
      height: 38px;
      border: 1px solid var(--tavri-color-outline-variant);
      border-radius: var(--tavri-radius-md);
      background-color: var(--tavri-color-surface);
      display: inline-flex;
      align-items: center;
    }
    :host ::ng-deep .tenant-dropdown.p-dropdown:hover {
      border-color: var(--tavri-color-outline);
    }
    :host ::ng-deep .tenant-dropdown.p-dropdown.p-focus,
    :host ::ng-deep .tenant-dropdown.p-dropdown:focus-within {
      border-color: var(--tavri-color-primary);
      box-shadow: 0 0 0 3px rgba(43, 58, 74, 0.1);
    }
    :host ::ng-deep .tenant-dropdown .p-dropdown-label {
      padding: 0 10px;
      display: flex;
      align-items: center;
      font-family: var(--tavri-font-sans);
      font-size: 12px;
    }
    :host ::ng-deep .tenant-dropdown .p-dropdown-trigger {
      width: 32px;
      color: var(--tavri-color-on-surface-variant);
    }
    @media (max-width: 1180px) {
      .tenant-switch { display: none; }
    }
  `]
})
export class TenantSelectorComponent implements OnInit {
  private tenantService = inject(TenantService);

  selectedTenant: Tenant | null = null;
  tenants: Tenant[] = [];

  ngOnInit() {
    this.tenants = this.tenantService.tenants();
    this.selectedTenant = this.tenantService.currentTenant() ?? this.tenants[0] ?? null;
  }

  onTenantChange(event: { value: Tenant | null }) {
    if (event.value) {
      this.tenantService.setTenant(event.value.id);
    }
  }
}
