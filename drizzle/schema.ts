import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with role field to differentiate between admin, salon_owner, professional, and client.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["admin", "salon_owner", "professional", "client"]).default("client").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Salons table - stores salon information
 */
export const salons = mysqlTable("salons", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(), // references users.id
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address").notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: 320 }),
  // Number of registered professionals allowed (CLT)
  maxCltProfessionals: int("maxCltProfessionals").notNull().default(0),
  // Number of outsourced professionals allowed (MEI)
  maxMeiProfessionals: int("maxMeiProfessionals").notNull().default(0),
  // Current count of professionals
  currentCltProfessionals: int("currentCltProfessionals").notNull().default(0),
  currentMeiProfessionals: int("currentMeiProfessionals").notNull().default(0),
  // Working hours configuration
  openingTime: varchar("openingTime", { length: 5 }), // HH:MM format
  closingTime: varchar("closingTime", { length: 5 }), // HH:MM format
  // Days of week the salon operates (JSON array: [0,1,2,3,4,5,6] where 0=Sunday)
  operatingDays: text("operatingDays"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Salon = typeof salons.$inferSelect;
export type InsertSalon = typeof salons.$inferInsert;

/**
 * Unique codes for professional registration
 */
export const salonCodes = mysqlTable("salonCodes", {
  id: int("id").autoincrement().primaryKey(),
  salonId: int("salonId").notNull(), // references salons.id
  code: varchar("code", { length: 64 }).notNull().unique(),
  maxCltSlots: int("maxCltSlots").notNull().default(0),
  maxMeiSlots: int("maxMeiSlots").notNull().default(0),
  usedCltSlots: int("usedCltSlots").notNull().default(0),
  usedMeiSlots: int("usedMeiSlots").notNull().default(0),
  isActive: boolean("isActive").notNull().default(true),
  // If this is an increment code, reference the additional cost
  isIncrement: boolean("isIncrement").notNull().default(false),
  incrementCost: int("incrementCost").default(0), // in cents
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt"), // optional expiration
});

export type SalonCode = typeof salonCodes.$inferSelect;
export type InsertSalonCode = typeof salonCodes.$inferInsert;

/**
 * Professional profiles - extends user with professional-specific data
 */
export const professionals = mysqlTable("professionals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(), // references users.id
  salonId: int("salonId").notNull(), // references salons.id
  professionalType: mysqlEnum("professionalType", ["clt", "mei"]).notNull(),
  cpf: varchar("cpf", { length: 14 }).notNull(), // Format: XXX.XXX.XXX-XX
  cnpjMei: varchar("cnpjMei", { length: 18 }), // Format: XX.XXX.XXX/XXXX-XX (only for MEI)
  phone: varchar("phone", { length: 20 }).notNull(),
  // Working schedule (JSON format with days and hours)
  workingSchedule: text("workingSchedule"),
  isActive: boolean("isActive").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Professional = typeof professionals.$inferSelect;
export type InsertProfessional = typeof professionals.$inferInsert;

/**
 * Client profiles - extends user with client-specific data
 */
export const clients = mysqlTable("clients", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(), // references users.id
  phone: varchar("phone", { length: 20 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Client = typeof clients.$inferSelect;
export type InsertClient = typeof clients.$inferInsert;

/**
 * Client's favorite salons
 */
export const clientSalons = mysqlTable("clientSalons", {
  id: int("id").autoincrement().primaryKey(),
  clientId: int("clientId").notNull(), // references clients.id
  salonId: int("salonId").notNull(), // references salons.id
  addedAt: timestamp("addedAt").defaultNow().notNull(),
});

export type ClientSalon = typeof clientSalons.$inferSelect;
export type InsertClientSalon = typeof clientSalons.$inferInsert;

/**
 * Service categories
 */
export const serviceCategories = mysqlTable("serviceCategories", {
  id: int("id").autoincrement().primaryKey(),
  salonId: int("salonId").notNull(), // references salons.id
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ServiceCategory = typeof serviceCategories.$inferSelect;
export type InsertServiceCategory = typeof serviceCategories.$inferInsert;

/**
 * Services offered by salon
 */
export const services = mysqlTable("services", {
  id: int("id").autoincrement().primaryKey(),
  salonId: int("salonId").notNull(), // references salons.id
  categoryId: int("categoryId"), // references serviceCategories.id
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  // Pricing model: fixed or range
  pricingType: mysqlEnum("pricingType", ["fixed", "range"]).notNull().default("fixed"),
  fixedPrice: int("fixedPrice"), // in cents
  minPrice: int("minPrice"), // in cents (for range pricing)
  maxPrice: int("maxPrice"), // in cents (for range pricing)
  // Estimated duration in minutes
  durationMinutes: int("durationMinutes").notNull().default(60),
  isActive: boolean("isActive").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Service = typeof services.$inferSelect;
export type InsertService = typeof services.$inferInsert;

/**
 * Services that each professional can perform
 */
export const professionalServices = mysqlTable("professionalServices", {
  id: int("id").autoincrement().primaryKey(),
  professionalId: int("professionalId").notNull(), // references professionals.id
  serviceId: int("serviceId").notNull(), // references services.id
  // Professional can override price within allowed range
  customPrice: int("customPrice"), // in cents
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProfessionalService = typeof professionalServices.$inferSelect;
export type InsertProfessionalService = typeof professionalServices.$inferInsert;

/**
 * Appointments/bookings
 */
export const appointments = mysqlTable("appointments", {
  id: int("id").autoincrement().primaryKey(),
  salonId: int("salonId").notNull(), // references salons.id
  clientId: int("clientId").notNull(), // references clients.id
  professionalId: int("professionalId").notNull(), // references professionals.id
  serviceId: int("serviceId").notNull(), // references services.id
  // Appointment date and time
  appointmentDate: timestamp("appointmentDate").notNull(),
  // Duration in minutes
  durationMinutes: int("durationMinutes").notNull(),
  // Status of appointment
  status: mysqlEnum("status", ["scheduled", "confirmed", "completed", "cancelled", "no_show"]).notNull().default("scheduled"),
  // Price charged (may differ from service price)
  priceCharged: int("priceCharged"), // in cents
  // Payment status
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "paid", "discounted", "credit"]).default("pending"),
  // Notes from professional
  notes: text("notes"),
  // Cancellation/rescheduling info
  cancelledAt: timestamp("cancelledAt"),
  cancelledBy: int("cancelledBy"), // references users.id
  cancellationReason: text("cancellationReason"),
  // Original appointment if rescheduled
  rescheduledFrom: int("rescheduledFrom"), // references appointments.id
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;

/**
 * Professional working hours and availability
 */
export const professionalSchedules = mysqlTable("professionalSchedules", {
  id: int("id").autoincrement().primaryKey(),
  professionalId: int("professionalId").notNull(), // references professionals.id
  // Day of week (0=Sunday, 6=Saturday)
  dayOfWeek: int("dayOfWeek").notNull(),
  startTime: varchar("startTime", { length: 5 }).notNull(), // HH:MM format
  endTime: varchar("endTime", { length: 5 }).notNull(), // HH:MM format
  isActive: boolean("isActive").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProfessionalSchedule = typeof professionalSchedules.$inferSelect;
export type InsertProfessionalSchedule = typeof professionalSchedules.$inferInsert;

/**
 * Professional time off / breaks
 */
export const professionalTimeOff = mysqlTable("professionalTimeOff", {
  id: int("id").autoincrement().primaryKey(),
  professionalId: int("professionalId").notNull(), // references professionals.id
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate").notNull(),
  reason: text("reason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProfessionalTimeOff = typeof professionalTimeOff.$inferSelect;
export type InsertProfessionalTimeOff = typeof professionalTimeOff.$inferInsert;

/**
 * Subscription plans and payments
 */
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  salonId: int("salonId").notNull(), // references salons.id
  planType: mysqlEnum("planType", ["annual", "monthly"]).notNull(),
  // Payment info
  amountCents: int("amountCents").notNull(), // in cents
  installments: int("installments").default(1), // 1 for annual, up to 12 for monthly
  // Stripe payment info
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  // Status
  status: mysqlEnum("status", ["pending", "active", "cancelled", "expired"]).notNull().default("pending"),
  // Dates
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate").notNull(),
  nextBillingDate: timestamp("nextBillingDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * Payment history
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  subscriptionId: int("subscriptionId").notNull(), // references subscriptions.id
  salonId: int("salonId").notNull(), // references salons.id
  amountCents: int("amountCents").notNull(), // in cents
  paymentType: mysqlEnum("paymentType", ["subscription", "increment"]).notNull(),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  status: mysqlEnum("status", ["pending", "succeeded", "failed"]).notNull().default("pending"),
  paidAt: timestamp("paidAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * Generated reports
 */
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  salonId: int("salonId").notNull(), // references salons.id
  reportType: mysqlEnum("reportType", ["daily", "weekly", "biweekly", "monthly", "semiannual", "annual"]).notNull(),
  // Date range covered by report
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate").notNull(),
  // Report data (JSON format)
  reportData: text("reportData").notNull(),
  // File storage
  pdfUrl: varchar("pdfUrl", { length: 512 }),
  generatedAt: timestamp("generatedAt").defaultNow().notNull(),
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;

/**
 * System configuration (for admin panel)
 */
export const systemConfig = mysqlTable("systemConfig", {
  id: int("id").autoincrement().primaryKey(),
  configKey: varchar("configKey", { length: 255 }).notNull().unique(),
  configValue: text("configValue"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SystemConfig = typeof systemConfig.$inferSelect;
export type InsertSystemConfig = typeof systemConfig.$inferInsert;

/**
 * Email notification log
 */
export const emailNotifications = mysqlTable("emailNotifications", {
  id: int("id").autoincrement().primaryKey(),
  recipientEmail: varchar("recipientEmail", { length: 320 }).notNull(),
  recipientUserId: int("recipientUserId"), // references users.id
  notificationType: mysqlEnum("notificationType", [
    "appointment_created",
    "appointment_confirmed",
    "appointment_cancelled",
    "appointment_rescheduled",
    "appointment_reminder",
    "professional_new_appointment",
    "professional_cancellation"
  ]).notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  body: text("body").notNull(),
  status: mysqlEnum("status", ["pending", "sent", "failed"]).notNull().default("pending"),
  sentAt: timestamp("sentAt"),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EmailNotification = typeof emailNotifications.$inferSelect;
export type InsertEmailNotification = typeof emailNotifications.$inferInsert;
