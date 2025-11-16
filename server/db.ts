import { eq, and, gte, lte, desc, asc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  salons,
  InsertSalon,
  salonCodes,
  InsertSalonCode,
  professionals,
  InsertProfessional,
  clients,
  InsertClient,
  clientSalons,
  InsertClientSalon,
  serviceCategories,
  InsertServiceCategory,
  services,
  InsertService,
  professionalServices,
  InsertProfessionalService,
  appointments,
  InsertAppointment,
  professionalSchedules,
  InsertProfessionalSchedule,
  professionalTimeOff,
  InsertProfessionalTimeOff,
  subscriptions,
  InsertSubscription,
  payments,
  InsertPayment,
  reports,
  InsertReport,
  systemConfig,
  InsertSystemConfig,
  emailNotifications,
  InsertEmailNotification,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER OPERATIONS ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ SALON OPERATIONS ============

export async function createSalon(salon: InsertSalon) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(salons).values(salon);
  return result;
}

export async function getSalonById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(salons).where(eq(salons.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getSalonsByOwnerId(ownerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(salons).where(eq(salons.ownerId, ownerId));
}

export async function updateSalon(id: number, data: Partial<InsertSalon>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(salons).set(data).where(eq(salons.id, id));
}

export async function getAllSalons() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(salons);
}

// ============ SALON CODE OPERATIONS ============

export async function createSalonCode(code: InsertSalonCode) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(salonCodes).values(code);
}

export async function getSalonCodeByCode(code: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(salonCodes).where(eq(salonCodes.code, code)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getSalonCodesBySalonId(salonId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(salonCodes).where(eq(salonCodes.salonId, salonId));
}

export async function updateSalonCode(id: number, data: Partial<InsertSalonCode>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(salonCodes).set(data).where(eq(salonCodes.id, id));
}

// ============ PROFESSIONAL OPERATIONS ============

export async function createProfessional(professional: InsertProfessional) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(professionals).values(professional);
}

export async function getProfessionalByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(professionals).where(eq(professionals.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProfessionalById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(professionals).where(eq(professionals.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProfessionalsBySalonId(salonId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(professionals).where(eq(professionals.salonId, salonId));
}

export async function updateProfessional(id: number, data: Partial<InsertProfessional>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(professionals).set(data).where(eq(professionals.id, id));
}

// ============ CLIENT OPERATIONS ============

export async function createClient(client: InsertClient) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(clients).values(client);
}

export async function getClientByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(clients).where(eq(clients.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getClientById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(clients).where(eq(clients.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ CLIENT SALON OPERATIONS ============

export async function addClientSalon(clientSalon: InsertClientSalon) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(clientSalons).values(clientSalon);
}

export async function getClientSalons(clientId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(clientSalons).where(eq(clientSalons.clientId, clientId));
}

export async function removeClientSalon(clientId: number, salonId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(clientSalons).where(
    and(eq(clientSalons.clientId, clientId), eq(clientSalons.salonId, salonId))
  );
}

// ============ SERVICE CATEGORY OPERATIONS ============

export async function createServiceCategory(category: InsertServiceCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(serviceCategories).values(category);
}

export async function getServiceCategoriesBySalonId(salonId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(serviceCategories).where(eq(serviceCategories.salonId, salonId));
}

export async function updateServiceCategory(id: number, data: Partial<InsertServiceCategory>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(serviceCategories).set(data).where(eq(serviceCategories.id, id));
}

export async function deleteServiceCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(serviceCategories).where(eq(serviceCategories.id, id));
}

// ============ SERVICE OPERATIONS ============

export async function createService(service: InsertService) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(services).values(service);
}

export async function getServicesBySalonId(salonId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(services).where(eq(services.salonId, salonId));
}

export async function getServiceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(services).where(eq(services.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateService(id: number, data: Partial<InsertService>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(services).set(data).where(eq(services.id, id));
}

export async function deleteService(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(services).where(eq(services.id, id));
}

// ============ PROFESSIONAL SERVICE OPERATIONS ============

export async function addProfessionalService(professionalService: InsertProfessionalService) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(professionalServices).values(professionalService);
}

export async function getProfessionalServices(professionalId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(professionalServices).where(eq(professionalServices.professionalId, professionalId));
}

export async function removeProfessionalService(professionalId: number, serviceId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(professionalServices).where(
    and(eq(professionalServices.professionalId, professionalId), eq(professionalServices.serviceId, serviceId))
  );
}

// ============ APPOINTMENT OPERATIONS ============

export async function createAppointment(appointment: InsertAppointment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(appointments).values(appointment);
}

export async function getAppointmentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(appointments).where(eq(appointments.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAppointmentsByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(appointments).where(eq(appointments.clientId, clientId)).orderBy(desc(appointments.appointmentDate));
}

export async function getAppointmentsByProfessionalId(professionalId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(appointments).where(eq(appointments.professionalId, professionalId)).orderBy(desc(appointments.appointmentDate));
}

export async function getAppointmentsBySalonId(salonId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(appointments).where(eq(appointments.salonId, salonId)).orderBy(desc(appointments.appointmentDate));
}

export async function getAppointmentsByDateRange(professionalId: number, startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(appointments).where(
    and(
      eq(appointments.professionalId, professionalId),
      gte(appointments.appointmentDate, startDate),
      lte(appointments.appointmentDate, endDate)
    )
  ).orderBy(asc(appointments.appointmentDate));
}

export async function updateAppointment(id: number, data: Partial<InsertAppointment>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(appointments).set(data).where(eq(appointments.id, id));
}

// ============ PROFESSIONAL SCHEDULE OPERATIONS ============

export async function createProfessionalSchedule(schedule: InsertProfessionalSchedule) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(professionalSchedules).values(schedule);
}

export async function getProfessionalSchedules(professionalId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(professionalSchedules).where(eq(professionalSchedules.professionalId, professionalId));
}

export async function updateProfessionalSchedule(id: number, data: Partial<InsertProfessionalSchedule>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(professionalSchedules).set(data).where(eq(professionalSchedules.id, id));
}

export async function deleteProfessionalSchedule(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(professionalSchedules).where(eq(professionalSchedules.id, id));
}

// ============ PROFESSIONAL TIME OFF OPERATIONS ============

export async function createProfessionalTimeOff(timeOff: InsertProfessionalTimeOff) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(professionalTimeOff).values(timeOff);
}

export async function getProfessionalTimeOff(professionalId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(professionalTimeOff).where(eq(professionalTimeOff.professionalId, professionalId));
}

export async function deleteProfessionalTimeOff(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(professionalTimeOff).where(eq(professionalTimeOff.id, id));
}

// ============ SUBSCRIPTION OPERATIONS ============

export async function createSubscription(subscription: InsertSubscription) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(subscriptions).values(subscription);
}

export async function getSubscriptionBySalonId(salonId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(subscriptions).where(eq(subscriptions.salonId, salonId)).orderBy(desc(subscriptions.createdAt)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateSubscription(id: number, data: Partial<InsertSubscription>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(subscriptions).set(data).where(eq(subscriptions.id, id));
}

export async function getAllActiveSubscriptions() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(subscriptions).where(eq(subscriptions.status, "active"));
}

// ============ PAYMENT OPERATIONS ============

export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(payments).values(payment);
}

export async function getPaymentsBySalonId(salonId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(payments).where(eq(payments.salonId, salonId)).orderBy(desc(payments.createdAt));
}

export async function getAllPayments() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(payments).orderBy(desc(payments.createdAt));
}

export async function updatePayment(id: number, data: Partial<InsertPayment>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(payments).set(data).where(eq(payments.id, id));
}

// ============ REPORT OPERATIONS ============

export async function createReport(report: InsertReport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(reports).values(report);
}

export async function getReportsBySalonId(salonId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(reports).where(eq(reports.salonId, salonId)).orderBy(desc(reports.generatedAt));
}

export async function getReportById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(reports).where(eq(reports.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ SYSTEM CONFIG OPERATIONS ============

export async function getSystemConfig(key: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(systemConfig).where(eq(systemConfig.configKey, key)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function setSystemConfig(key: string, value: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getSystemConfig(key);
  if (existing) {
    return await db.update(systemConfig).set({ configValue: value }).where(eq(systemConfig.configKey, key));
  } else {
    return await db.insert(systemConfig).values({ configKey: key, configValue: value });
  }
}

// ============ EMAIL NOTIFICATION OPERATIONS ============

export async function createEmailNotification(notification: InsertEmailNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(emailNotifications).values(notification);
}

export async function getPendingEmailNotifications() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(emailNotifications).where(eq(emailNotifications.status, "pending"));
}

export async function updateEmailNotification(id: number, data: Partial<InsertEmailNotification>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(emailNotifications).set(data).where(eq(emailNotifications.id, id));
}
