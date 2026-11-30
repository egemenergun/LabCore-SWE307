import { LeastLoadedAssignmentStrategy } from './assignment/LeastLoadedAssignmentStrategy.js';
import { AuditLogSubscriber } from './domain/AuditLogSubscriber.js';
import { DomainEventBus } from './domain/events.js';
import { ReservationEligibilityPolicy } from './domain/ReservationEligibilityPolicy.js';
import { ReservationStateMachine } from './domain/ReservationStateMachine.js';
import { TicketStateMachine } from './domain/TicketStateMachine.js';
import { AuditLogRepository } from './repositories/AuditLogRepository.js';
import { EquipmentRepository } from './repositories/EquipmentRepository.js';
import { FaultTicketRepository } from './repositories/FaultTicketRepository.js';
import { ReservationRepository } from './repositories/ReservationRepository.js';
import { UserRepository } from './repositories/UserRepository.js';
import { AuditLogService } from './services/AuditLogService.js';
import { AuthService } from './services/AuthService.js';
import { DashboardService } from './services/DashboardService.js';
import { EquipmentService } from './services/EquipmentService.js';
import { FaultTicketService } from './services/FaultTicketService.js';
import { ReservationService } from './services/ReservationService.js';
import { UserService } from './services/UserService.js';

/** Composition root: wires repositories, domain objects and services together (constructor dependency injection). */
export function buildContainer() {
  const users = new UserRepository();
  const equipment = new EquipmentRepository();
  const reservations = new ReservationRepository();
  const tickets = new FaultTicketRepository();
  const auditLogs = new AuditLogRepository();

  const bus = new DomainEventBus();
  new AuditLogSubscriber(auditLogs).register(bus);

  return {
    users,
    services: {
      auth: new AuthService(users),
      equipment: new EquipmentService(equipment, reservations, tickets, bus),
      reservations: new ReservationService(
        reservations,
        equipment,
        tickets,
        users,
        new ReservationStateMachine(),
        new ReservationEligibilityPolicy(),
        new LeastLoadedAssignmentStrategy(users),
        bus,
      ),
      tickets: new FaultTicketService(tickets, equipment, users, new TicketStateMachine(), bus),
      dashboard: new DashboardService(equipment, reservations, tickets),
      users: new UserService(users, bus),
      audit: new AuditLogService(auditLogs),
    },
  };
}

export type Container = ReturnType<typeof buildContainer>;
