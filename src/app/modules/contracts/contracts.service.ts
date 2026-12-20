import { Injectable, signal } from '@angular/core';

export type ContractStatus = 'active' | 'expiring' | 'renewing' | 'closed';

export interface ContractAmendment {
  code: string;
  description: string;
  date: string;
  value?: number;
}

export interface Contract {
  id: string;
  code: string;
  company: string;
  unit: string;
  modality: string;
  lines: number;
  passengers: number;
  start: string;
  end: string;
  monthlyValue: number;
  sla: number;
  status: ContractStatus;
  services: string[];
  pricingRules: string[];
  amendments: ContractAmendment[];
}

export const CONTRACT_COMPANIES = [
  'BioFarma Labs Ltda',
  'Metalúrgica Sul S.A.',
  'Grupo Logística Paulista',
  'TechPark Corporativo',
  'Indústrias Têxteis Vale',
  'Alimentos Serra Verde'
];

export const CONTRACT_UNITS = ['SP Capital', 'ABC Paulista', 'Campinas'];
export const CONTRACT_MODALITIES = ['Fretamento contínuo', 'Turno industrial', 'Executivo'];

const INITIAL_CONTRACTS: Contract[] = [
  {
    id: '1',
    code: 'CTR-2026-014',
    company: 'BioFarma Labs Ltda',
    unit: 'SP Capital',
    modality: 'Fretamento contínuo',
    lines: 4,
    passengers: 160,
    start: '01/01/2026',
    end: '31/12/2026',
    monthlyValue: 142800,
    sla: 98.5,
    status: 'active',
    services: ['Fretamento contínuo de 4 linhas', 'Transporte de colaboradores Barra Funda ↔ Jaguaré', 'Cobertura de turnos Manhã e Tarde'],
    pricingRules: ['Valor fixo mensal por linha contratada', 'Reajuste anual pelo IPCA', 'Glosa por descumprimento de SLA abaixo de 97%'],
    amendments: [
      { code: 'ADT-2026-002', description: 'Inclusão da linha L-108 (Metrô Pinheiros → Unidade Jaguaré)', date: '04/12/2026', value: 18400 }
    ]
  },
  {
    id: '2',
    code: 'CTR-2025-008',
    company: 'Metalúrgica Sul S.A.',
    unit: 'ABC Paulista',
    modality: 'Turno industrial',
    lines: 6,
    passengers: 248,
    start: '06/01/2026',
    end: '05/01/2027',
    monthlyValue: 218500,
    sla: 97.2,
    status: 'expiring',
    services: ['Turno industrial em 3 turnos', '6 linhas vinculadas à unidade SBC', 'Gestão de embarque por lista de presença'],
    pricingRules: ['Valor fixo mensal por veículo/turno', 'Hora extra adicional por viagem avulsa'],
    amendments: []
  },
  {
    id: '3',
    code: 'CTR-2026-019',
    company: 'Grupo Logística Paulista',
    unit: 'Campinas',
    modality: 'Fretamento contínuo',
    lines: 3,
    passengers: 112,
    start: '01/10/2026',
    end: '30/09/2027',
    monthlyValue: 96400,
    sla: 99.1,
    status: 'active',
    services: ['Fretamento contínuo de 3 linhas', 'Atendimento ao CD Viracopos'],
    pricingRules: ['Valor fixo mensal', 'Reajuste anual pelo IPCA'],
    amendments: []
  },
  {
    id: '4',
    code: 'CTR-2025-011',
    company: 'Indústrias Têxteis Vale',
    unit: 'Campinas',
    modality: 'Turno industrial',
    lines: 2,
    passengers: 84,
    start: '13/01/2026',
    end: '12/01/2027',
    monthlyValue: 74200,
    sla: 96.8,
    status: 'renewing',
    services: ['Turno industrial em 2 linhas', 'Transporte de colaboradores da planta Campinas'],
    pricingRules: ['Valor por passageiro transportado', 'Valor fixo mensal de disponibilidade'],
    amendments: []
  },
  {
    id: '5',
    code: 'CTR-2026-022',
    company: 'TechPark Corporativo',
    unit: 'SP Capital',
    modality: 'Executivo',
    lines: 5,
    passengers: 195,
    start: '16/11/2026',
    end: '15/11/2027',
    monthlyValue: 189000,
    sla: 99.4,
    status: 'active',
    services: ['Serviço executivo em 5 linhas', 'Atendimento ao Campus Berrini'],
    pricingRules: ['Valor fixo mensal por linha', 'Adicional de disponibilidade executiva'],
    amendments: [
      { code: 'ADT-2026-004', description: 'Ajuste de itinerário da linha L-315', date: '10/12/2026' }
    ]
  },
  {
    id: '6',
    code: 'CTR-2024-003',
    company: 'Alimentos Serra Verde',
    unit: 'ABC Paulista',
    modality: 'Fretamento contínuo',
    lines: 2,
    passengers: 76,
    start: '01/12/2025',
    end: '30/11/2026',
    monthlyValue: 62100,
    sla: 98.0,
    status: 'closed',
    services: ['Fretamento contínuo de 2 linhas', 'Encerrado em 30/11/2026'],
    pricingRules: ['Valor fixo mensal'],
    amendments: []
  }
];

@Injectable({ providedIn: 'root' })
export class ContractsService {
  private readonly STORAGE_KEY = 'tavri_contracts';

  contracts = signal<Contract[]>(this.load());

  private load(): Contract[] {
    if (typeof localStorage === 'undefined') return [...INITIAL_CONTRACTS];
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Contract[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { /* ignore */ }
    return [...INITIAL_CONTRACTS];
  }

  private persist(items: Contract[]) {
    this.contracts.set(items);
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
    } catch { /* ignore */ }
  }

  getById(id: string): Contract | undefined {
    return this.contracts().find(c => c.id === id || c.code === id);
  }

  save(data: Omit<Contract, 'id' | 'code' | 'status' | 'amendments'> & { id?: string; code?: string; status?: ContractStatus }, editId?: string): Contract {
    const items = [...this.contracts()];
    const now = new Date();
    const dateStr = now.toLocaleDateString('pt-BR');

    if (editId) {
      const index = items.findIndex(c => c.id === editId);
      if (index >= 0) {
        const updated: Contract = {
          ...items[index],
          ...data,
          id: items[index].id,
          code: items[index].code,
          status: data.status ?? items[index].status,
          amendments: items[index].amendments
        };
        items[index] = updated;
        this.persist(items);
        return updated;
      }
    }

    const nextNumber = 23 + items.length;
    const code = data.code || `CTR-2026-0${nextNumber}`;
    const created: Contract = {
      id: String(Date.now()),
      code,
      company: data.company,
      unit: data.unit,
      modality: data.modality,
      lines: data.lines,
      passengers: data.passengers,
      start: data.start || dateStr,
      end: data.end || dateStr,
      monthlyValue: data.monthlyValue,
      sla: data.sla,
      status: data.status ?? 'active',
      services: data.services ?? [`${data.modality} em ${data.lines} linhas`],
      pricingRules: data.pricingRules ?? ['Valor fixo mensal'],
      amendments: []
    };
    items.unshift(created);
    this.persist(items);
    return created;
  }

  addAmendment(contractId: string, amendment: ContractAmendment): void {
    const items = this.contracts().map(contract => {
      if (contract.id !== contractId) return contract;
      return { ...contract, amendments: [amendment, ...contract.amendments] };
    });
    this.persist(items);
  }

  reset() {
    this.persist([...INITIAL_CONTRACTS]);
  }
}
