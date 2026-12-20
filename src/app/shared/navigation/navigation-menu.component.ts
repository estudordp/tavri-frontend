import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd, ActivatedRoute, Data } from '@angular/router';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { MenuItem } from 'primeng/api';
import { Subscription, filter } from 'rxjs';

@Component({
  selector: 'app-navigation-menu',
  standalone: true,
  imports: [CommonModule, RouterModule, BreadcrumbModule],
  template: `
    <section class="page-header">
      <nav aria-label="Breadcrumb" class="breadcrumb-nav">
        <p-breadcrumb [model]="breadcrumbItems" [home]="homeItem"></p-breadcrumb>
      </nav>
    </section>
  `,
  styles: [`
    .page-header {
      margin-bottom: var(--tavri-space-md);
    }
    .breadcrumb-nav {
      margin-bottom: var(--tavri-space-xs);
    }
    :host ::ng-deep .p-breadcrumb {
      background: transparent;
      padding: 0;
    }
    :host ::ng-deep .p-breadcrumb-item {
      font-family: var(--tavri-font-sans);
      font-size: 12px;
      line-height: 18px;
    }
    :host ::ng-deep .p-breadcrumb-item-link {
      color: var(--tavri-color-on-surface-variant);
    }
    :host ::ng-deep .p-breadcrumb-item-link:hover {
      color: var(--tavri-color-on-surface);
    }
    :host ::ng-deep .p-breadcrumb-chevron {
      color: var(--tavri-color-on-surface-variant);
    }
    :host ::ng-deep .p-breadcrumb-item:last-child .p-breadcrumb-item-link {
      color: var(--tavri-color-on-surface);
      font-weight: 500;
    }
  `]
})
export class NavigationMenuComponent implements OnInit, OnDestroy {
  homeItem: MenuItem = { icon: 'pi pi-home', routerLink: '/dashboard' };
  breadcrumbItems: MenuItem[] = [];
  currentPageTitle = 'Dashboard';

  private subscription?: Subscription;

  constructor(private router: Router, private activatedRoute: ActivatedRoute) {}

  ngOnInit() {
    this.updateFromRoute();
    this.subscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.updateFromRoute());
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  private updateFromRoute() {
    let route: ActivatedRoute | null = this.activatedRoute;
    const trail: string[] = [];

    while (route) {
      const data: Data = route.snapshot?.data ?? {};
      const label = data['breadcrumb'];
      if (typeof label === 'string' && label.length > 0) {
        trail.push(label);
      }
      route = route.firstChild;
    }

    // Remove the outer layout route breadcrumb if duplicated
    const unique: string[] = [];
    for (const label of trail) {
      if (unique[unique.length - 1] !== label) {
        unique.push(label);
      }
    }

    this.currentPageTitle = unique[unique.length - 1] ?? 'Dashboard';
    this.breadcrumbItems = unique.map(label => ({ label }));
  }
}
