import Dexie, { Table } from 'dexie';

export interface OfflineOrder {
  id?: number; 
  order_id: string; 
  total_amount: number;
  total_cost: number;
  payment_method: string;
  items: any[]; 
  created_at: string;
  sync_status: 'PENDING' | 'SYNCED';
}

export class POSDatabase extends Dexie {
  offlineOrders!: Table<OfflineOrder>;

  constructor() {
    super('POSDatabase');
    this.version(1).stores({
      offlineOrders: '++id, order_id, sync_status'
    });
  }
}

export const db = new POSDatabase();