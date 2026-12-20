import { Injectable, signal } from '@angular/core';

export type PassengerStatus = 'active' | 'pending' | 'blocked';

export interface PassengerHistoryEvent {
  date: string;
  title: string;
  description?: string;
}

export interface Passenger {
  id: string;
  name: string;
  cpf: string;
  phone: string;
  matricula: string;
  company: string;
  contract: string;
  unit: string;
  line: string;
  shift: string;
  stop: string;
  status: PassengerStatus;
  history: PassengerHistoryEvent[];
}

export const PASSENGER_COMPANIES = [
  'BioFarma Labs Ltda',
  'Metalúrgica Sul S.A.',
  'TechPark Corporativo',
  'Grupo Logística Paulista'
];

export const PASSENGER_LINES = [
  'L-104 · BioFarma Labs',
  'L-208 · Metalúrgica Sul S.A.',
  'L-315 · TechPark Corporativo',
  'L-402 · Grupo Logística Paulista'
];

export const PASSENGER_STOPS = [
  'L-104 · Metrô Barra Funda (06:00)',
  'L-208 · Terminal Sacomã (13:30)',
  'L-315 · Estação Pinheiros (14:00)',
  'L-402 · Rodoviária Campinas (15:00)'
];

const INITIAL_PASSENGERS: Passenger[] = [
  {
    id: '1', name: 'Camila Ferreira Santos', cpf: '12348291045', phone: '(11) 98765-4321', matricula: 'MAT-10482',
    company: 'BioFarma Labs Ltda', contract: 'CTR-2026-014', unit: 'Planta Jaguaré',
    line: 'L-104', shift: 'Turno 06:00', stop: 'Metrô Barra Funda (Plat. B)', status: 'active',
    history: [
      { date: '18/12/2026', title: 'Embarque confirmado', description: 'Linha L-104 · Metrô Barra Funda (Plat. B)' },
      { date: '17/12/2026', title: 'Viagem concluída', description: 'L-104 · Barra Funda → Planta Jaguaré' },
      { date: '01/12/2026', title: 'Vínculo atualizado', description: 'Ponto de embarque alterado para Plataforma B' }
    ]
  },
  {
    id: '2', name: 'Bruno Henrique Almeida', cpf: '98773120412', phone: '(11) 97654-3210', matricula: 'MAT-20914',
    company: 'Metalúrgica Sul S.A.', contract: 'CTR-2025-008', unit: 'Unidade SBC',
    line: 'L-208', shift: 'Turno 13:30', stop: 'Terminal Sacomã (Baia 04)', status: 'active',
    history: [
      { date: '18/12/2026', title: 'Viagem concluída', description: 'L-208 · Sacomã → Planta SBC' },
      { date: '15/12/2026', title: 'Cadastro validado', description: 'Documentação conferida pelo RH' }
    ]
  },
  {
    id: '3', name: 'Juliana Souza Mendes', cpf: '32111865099', phone: '(11) 96543-2109', matricula: 'MAT-33041',
    company: 'TechPark Corporativo', contract: 'CTR-2026-022', unit: 'Campus Berrini',
    line: 'L-315', shift: 'Turno 14:00', stop: 'Parada pendente de definição', status: 'pending',
    history: [
      { date: '16/12/2026', title: 'Passageiro cadastrado', description: 'Aguardando definição de ponto de embarque' }
    ]
  },
  {
    id: '4', name: 'Rafael Costa Oliveira', cpf: '45690431233', phone: '(19) 99876-5432', matricula: 'MAT-40192',
    company: 'Grupo Logística Paulista', contract: 'CTR-2026-019', unit: 'CD Viracopos',
    line: 'L-402', shift: 'Turno 15:00', stop: 'Rodoviária Campinas (Ponto 2)', status: 'active',
    history: [
      { date: '18/12/2026', title: 'Embarque confirmado', description: 'Linha L-402 · Rodoviária Campinas' },
      { date: '10/12/2026', title: 'Vínculo criado', description: 'Contrato CTR-2026-019' }
    ]
  },
  {
    id: '5', name: 'Fernanda Lima Cardoso', cpf: '78955281966', phone: '(11) 95432-1098', matricula: 'MAT-10519',
    company: 'BioFarma Labs Ltda', contract: 'CTR-2026-014', unit: 'Planta Jaguaré',
    line: 'L-104', shift: 'Turno 06:00', stop: 'Estação Lapa (Acesso Sul)', status: 'blocked',
    history: [
      { date: '12/12/2026', title: 'Vínculo suspenso', description: 'Afastamento informado pelo RH' },
      { date: '05/11/2026', title: 'Cadastro criado', description: 'Importação em lote' }
    ]
  }
];

@Injectable({ providedIn: 'root' })
export class PassengersService {
  private readonly STORAGE_KEY = 'tavri_passengers';

  passengers = signal<Passenger[]>(this.load());

  private load(): Passenger[] {
    if (typeof localStorage === 'undefined') return [...INITIAL_PASSENGERS];
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Passenger[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { /* ignore */ }
    return [...INITIAL_PASSENGERS];
  }

  private persist(items: Passenger[]) {
    this.passengers.set(items);
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
    } catch { /* ignore */ }
  }

  getById(id: string): Passenger | undefined {
    return this.passengers().find(p => p.id === id);
  }

  add(data: Partial<Passenger> & Pick<Passenger, 'name' | 'cpf' | 'matricula' | 'company' | 'contract' | 'line' | 'stop'>): Passenger {
    const created: Passenger = {
      id: String(Date.now() + Math.floor(Math.random() * 1000)),
      name: data.name,
      cpf: data.cpf.replace(/\D/g, ''),
      phone: data.phone ?? '',
      matricula: data.matricula,
      company: data.company,
      contract: data.contract,
      unit: data.unit ?? 'Unidade principal',
      line: data.line.split(' · ')[0],
      shift: data.shift ?? 'Turno 06:00',
      stop: data.stop.split(' · ').slice(-1)[0] ?? data.stop,
      status: data.status ?? 'active',
      history: [{ date: new Date().toLocaleDateString('pt-BR'), title: 'Passageiro cadastrado', description: 'Cadastro realizado na plataforma' }]
    };
    this.persist([created, ...this.passengers()]);
    return created;
  }

  importMany(rows: Partial<Passenger>[]): number {
    const created = rows.map(row => ({
      id: String(Date.now() + Math.floor(Math.random() * 100000)),
      name: row.name ?? 'Novo passageiro',
      cpf: (row.cpf ?? '').replace(/\D/g, ''),
      phone: row.phone ?? '',
      matricula: row.matricula ?? 'MAT-00000',
      company: row.company ?? 'BioFarma Labs Ltda',
      contract: row.contract ?? 'CTR-2026-014',
      unit: row.unit ?? 'Planta Jaguaré',
      line: row.line ?? 'L-104',
      shift: row.shift ?? 'Turno 06:00',
      stop: row.stop ?? 'Metrô Barra Funda (Plat. B)',
      status: (row.status ?? 'active') as PassengerStatus,
      history: [{ date: new Date().toLocaleDateString('pt-BR'), title: 'Importado em lote', description: 'Arquivo passageiros_biofarma_dez2026.csv' }]
    }));
    this.persist([...created, ...this.passengers()]);
    return created.length;
  }

  setStatus(id: string, status: PassengerStatus) {
    const items = this.passengers().map(p => p.id === id ? { ...p, status } : p);
    this.persist(items);
  }

  reset() {
    this.persist([...INITIAL_PASSENGERS]);
  }
}
