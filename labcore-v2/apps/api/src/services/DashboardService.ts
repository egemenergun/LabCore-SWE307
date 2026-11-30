import type { DashboardStatsDTO } from '@labcore/shared';
import { pool } from '../db/pool.js';
import type { EquipmentRepository } from '../repositories/EquipmentRepository.js';
import type { FaultTicketRepository } from '../repositories/FaultTicketRepository.js';
import type { ReservationRepository } from '../repositories/ReservationRepository.js';

const MOST_FAULTY_LIMIT = 5;

/** Aggregates the KPI numbers shown on the dashboard from the three repositories. */
export class DashboardService {
  constructor(
    private readonly equipment: EquipmentRepository,
    private readonly reservations: ReservationRepository,
    private readonly tickets: FaultTicketRepository,
  ) {}

  async getStats(): Promise<DashboardStatsDTO> {
    const [byStatus, reservationCounts, ticketStats, mostFaultyEquipment] = await Promise.all([
      this.equipment.countByStatus(pool),
      this.reservations.countForDashboard(pool),
      this.tickets.stats(pool),
      this.tickets.mostFaultyEquipment(pool, MOST_FAULTY_LIMIT),
    ]);
    return {
      equipment: {
        total: Object.values(byStatus).reduce((sum, n) => sum + n, 0),
        available: byStatus.available,
        reserved: byStatus.reserved,
        checkedOut: byStatus.checked_out,
        underMaintenance: byStatus.under_maintenance,
        retired: byStatus.retired,
      },
      reservations: reservationCounts,
      tickets: ticketStats,
      mostFaultyEquipment,
    };
  }
}
