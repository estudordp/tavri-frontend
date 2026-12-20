import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../../environments/environment';

export type TagSeverity = 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast';

export interface Trip {
  id: number;
  origin: string;
  destination: string;
  datetime: Date;
  passengers: number;
  status: string;
  statusTag: TagSeverity;
  vehicle?: string;
  driver?: string;
  value?: number;
  company?: string;
}

export interface KpiData {
  tripsThisMonth: number;
  activeContracts: number;
  pendingTrips: number;
  revenueMTD: number;
}

interface MockDashboardFile {
  kpi: {
    trips_this_month: number;
    active_contracts: number;
    pending_trips: number;
    revenue_mtd: number;
  };
}

interface MockTrip {
  id: number;
  company: string;
  origin: string;
  destination: string;
  datetime: string;
  passengers: number;
  value?: number;
  status: string;
  statusTag: string;
  vehicle?: string;
  driver?: string;
}

interface MockTripsFile {
  trips: MockTrip[];
}

const STATUS_LABELS: Record<string, string> = {
  concluded: 'Concluída',
  in_progress: 'Em andamento',
  scheduled: 'Programada',
  cancelled: 'Cancelada',
  incident: 'Em ocorrência'
};

function normalizeSeverity(value: string | undefined): TagSeverity {
  switch (value) {
    case 'success':
    case 'secondary':
    case 'info':
    case 'warn':
    case 'danger':
    case 'contrast':
      return value;
    case 'warning':
      return 'warn';
    case 'error':
      return 'danger';
    default:
      return 'info';
  }
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);

  async getKpis(): Promise<KpiData> {
    if (environment.mockMode) {
      const file = await firstValueFrom(
        this.http.get<MockDashboardFile>(`${environment.mocksPath}/api/dashboard.json`)
      );
      return {
        tripsThisMonth: file.kpi.trips_this_month,
        activeContracts: file.kpi.active_contracts,
        pendingTrips: file.kpi.pending_trips,
        revenueMTD: file.kpi.revenue_mtd
      };
    }
    return firstValueFrom(this.http.get<KpiData>(`${environment.apiUrl}/dashboard/kpis`));
  }

  async getRecentTrips(): Promise<Trip[]> {
    if (environment.mockMode) {
      const file = await firstValueFrom(
        this.http.get<MockTripsFile>(`${environment.mocksPath}/api/trips.json`)
      );
      return file.trips.slice(0, 3).map(trip => ({
        id: trip.id,
        origin: trip.origin,
        destination: trip.destination,
        datetime: new Date(trip.datetime),
        passengers: trip.passengers,
        status: STATUS_LABELS[trip.status] ?? trip.status,
        statusTag: normalizeSeverity(trip.statusTag),
        vehicle: trip.vehicle,
        driver: trip.driver,
        value: trip.value,
        company: trip.company
      }));
    }
    return firstValueFrom(this.http.get<Trip[]>(`${environment.apiUrl}/trips/recent`));
  }
}
