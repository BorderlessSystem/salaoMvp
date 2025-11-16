import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { users, clients } from "../drizzle/schema";
import { eq } from "drizzle-orm";

// Helper to check if user is salon owner
const salonOwnerProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "salon_owner" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Only salon owners can access this resource" });
  }
  return next({ ctx });
});

// Helper to check if user is professional
const professionalProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "professional" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Only professionals can access this resource" });
  }
  return next({ ctx });
});

// Helper to check if user is client
const clientProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "client" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Only clients can access this resource" });
  }
  return next({ ctx });
});

// Helper to check if user is admin
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Only admins can access this resource" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    
    // Complete user registration based on role
    completeRegistration: protectedProcedure
      .input(z.discriminatedUnion("role", [
        z.object({
          role: z.literal("salon_owner"),
          salonName: z.string(),
          address: z.string(),
          phone: z.string(),
          maxCltProfessionals: z.number(),
          maxMeiProfessionals: z.number(),
          planType: z.enum(["annual", "monthly"]),
          installments: z.number().optional(),
        }),
        z.object({
          role: z.literal("professional"),
          salonCode: z.string(),
          professionalType: z.enum(["clt", "mei"]),
          cpf: z.string(),
          cnpjMei: z.string().optional(),
          phone: z.string(),
        }),
        z.object({
          role: z.literal("client"),
          phone: z.string(),
        }),
      ]))
      .mutation(async ({ ctx, input }) => {
        const userId = ctx.user.id;
        
        // Update user role
        await db.getDb().then(database => 
          database?.update(users).set({ role: input.role }).where(eq(users.id, userId))
        );
        
        if (input.role === "salon_owner") {
          // Create salon
          const salonResult = await db.createSalon({
            ownerId: userId,
            name: input.salonName,
            address: input.address,
            phone: input.phone,
            maxCltProfessionals: input.maxCltProfessionals,
            maxMeiProfessionals: input.maxMeiProfessionals,
          });
          
          const salonId = Number((salonResult as any).insertId);
          
          // Generate unique code
          const code = `SALON-${salonId}-${Date.now().toString(36).toUpperCase()}`;
          await db.createSalonCode({
            salonId,
            code,
            maxCltSlots: input.maxCltProfessionals,
            maxMeiSlots: input.maxMeiProfessionals,
            isActive: true,
            isIncrement: false,
          });
          
          // Create subscription
          const amountCents = input.planType === "annual" ? 150000 : 20000;
          const startDate = new Date();
          const endDate = new Date();
          endDate.setFullYear(endDate.getFullYear() + 1);
          
          await db.createSubscription({
            salonId,
            planType: input.planType,
            amountCents,
            installments: input.installments || 1,
            status: "pending",
            startDate,
            endDate,
          });
          
          return { success: true, salonId, code };
        }
        
        if (input.role === "professional") {
          // Verify salon code
          const salonCode = await db.getSalonCodeByCode(input.salonCode);
          if (!salonCode || !salonCode.isActive) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or inactive salon code" });
          }
          
          // Check if there are available slots
          const slotsAvailable = input.professionalType === "clt"
            ? salonCode.usedCltSlots < salonCode.maxCltSlots
            : salonCode.usedMeiSlots < salonCode.maxMeiSlots;
          
          if (!slotsAvailable) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "No available slots for this professional type" });
          }
          
          // Create professional profile
          await db.createProfessional({
            userId,
            salonId: salonCode.salonId,
            professionalType: input.professionalType,
            cpf: input.cpf,
            cnpjMei: input.cnpjMei,
            phone: input.phone,
            isActive: true,
          });
          
          // Update used slots
          const updateData = input.professionalType === "clt"
            ? { usedCltSlots: salonCode.usedCltSlots + 1 }
            : { usedMeiSlots: salonCode.usedMeiSlots + 1 };
          
          await db.updateSalonCode(salonCode.id, updateData);
          
          // Update salon current professionals count
          const salon = await db.getSalonById(salonCode.salonId);
          if (salon) {
            const salonUpdateData = input.professionalType === "clt"
              ? { currentCltProfessionals: salon.currentCltProfessionals + 1 }
              : { currentMeiProfessionals: salon.currentMeiProfessionals + 1 };
            await db.updateSalon(salon.id, salonUpdateData);
          }
          
          return { success: true, salonId: salonCode.salonId };
        }
        
        if (input.role === "client") {
          // Create client profile
          await db.createClient({
            userId,
            phone: input.phone,
          });
          
          return { success: true };
        }
        
        return { success: true };
      }),
  }),
  
  // Salon management
  salon: router({
    getMySalons: salonOwnerProcedure.query(async ({ ctx }) => {
      return await db.getSalonsByOwnerId(ctx.user.id);
    }),
    
    getSalonById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getSalonById(input.id);
      }),
    
    getAllSalons: publicProcedure.query(async () => {
      return await db.getAllSalons();
    }),
    
    updateSalon: salonOwnerProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        openingTime: z.string().optional(),
        closingTime: z.string().optional(),
        operatingDays: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateSalon(id, data);
        return { success: true };
      }),
    
    getCodes: salonOwnerProcedure
      .input(z.object({ salonId: z.number() }))
      .query(async ({ input }) => {
        return await db.getSalonCodesBySalonId(input.salonId);
      }),
    
    requestIncrement: salonOwnerProcedure
      .input(z.object({
        salonId: z.number(),
        additionalClt: z.number(),
        additionalMei: z.number(),
      }))
      .mutation(async ({ input }) => {
        const salon = await db.getSalonById(input.salonId);
        if (!salon) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Salon not found" });
        }
        
        // Calculate 15% increment cost
        const subscription = await db.getSubscriptionBySalonId(input.salonId);
        const baseCost = subscription?.amountCents || 150000;
        const incrementCost = Math.floor(baseCost * 0.15);
        
        // Generate new code with increment
        const code = `SALON-${input.salonId}-INC-${Date.now().toString(36).toUpperCase()}`;
        await db.createSalonCode({
          salonId: input.salonId,
          code,
          maxCltSlots: input.additionalClt,
          maxMeiSlots: input.additionalMei,
          isActive: true,
          isIncrement: true,
          incrementCost,
        });
        
        // Update salon max professionals
        await db.updateSalon(input.salonId, {
          maxCltProfessionals: salon.maxCltProfessionals + input.additionalClt,
          maxMeiProfessionals: salon.maxMeiProfessionals + input.additionalMei,
        });
        
        return { success: true, code, incrementCost };
      }),
    
    getProfessionals: salonOwnerProcedure
      .input(z.object({ salonId: z.number() }))
      .query(async ({ input }) => {
        return await db.getProfessionalsBySalonId(input.salonId);
      }),
  }),
  
  // Professional management
  professional: router({
    getMyProfile: professionalProcedure.query(async ({ ctx }) => {
      return await db.getProfessionalByUserId(ctx.user.id);
    }),
    
    updateProfile: professionalProcedure
      .input(z.object({
        phone: z.string().optional(),
        workingSchedule: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const professional = await db.getProfessionalByUserId(ctx.user.id);
        if (!professional) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Professional profile not found" });
        }
        await db.updateProfessional(professional.id, input);
        return { success: true };
      }),
    
    getSchedules: professionalProcedure.query(async ({ ctx }) => {
      const professional = await db.getProfessionalByUserId(ctx.user.id);
      if (!professional) return [];
      return await db.getProfessionalSchedules(professional.id);
    }),
    
    setSchedule: professionalProcedure
      .input(z.object({
        dayOfWeek: z.number().min(0).max(6),
        startTime: z.string(),
        endTime: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const professional = await db.getProfessionalByUserId(ctx.user.id);
        if (!professional) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Professional profile not found" });
        }
        await db.createProfessionalSchedule({
          professionalId: professional.id,
          ...input,
          isActive: true,
        });
        return { success: true };
      }),
    
    getTimeOff: professionalProcedure.query(async ({ ctx }) => {
      const professional = await db.getProfessionalByUserId(ctx.user.id);
      if (!professional) return [];
      return await db.getProfessionalTimeOff(professional.id);
    }),
    
    addTimeOff: professionalProcedure
      .input(z.object({
        startDate: z.date(),
        endDate: z.date(),
        reason: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const professional = await db.getProfessionalByUserId(ctx.user.id);
        if (!professional) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Professional profile not found" });
        }
        await db.createProfessionalTimeOff({
          professionalId: professional.id,
          ...input,
        });
        return { success: true };
      }),
    
    getMyServices: professionalProcedure.query(async ({ ctx }) => {
      const professional = await db.getProfessionalByUserId(ctx.user.id);
      if (!professional) return [];
      return await db.getProfessionalServices(professional.id);
    }),
    
    addService: professionalProcedure
      .input(z.object({
        serviceId: z.number(),
        customPrice: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const professional = await db.getProfessionalByUserId(ctx.user.id);
        if (!professional) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Professional profile not found" });
        }
        await db.addProfessionalService({
          professionalId: professional.id,
          ...input,
        });
        return { success: true };
      }),
    
    getMyAppointments: professionalProcedure.query(async ({ ctx }) => {
      const professional = await db.getProfessionalByUserId(ctx.user.id);
      if (!professional) return [];
      return await db.getAppointmentsByProfessionalId(professional.id);
    }),
  }),
  
  // Client management
  clientRouter: router({
    getMyProfile: clientProcedure.query(async ({ ctx }) => {
      return await db.getClientByUserId(ctx.user.id);
    }),
    
    getMySalons: clientProcedure.query(async ({ ctx }) => {
      const client = await db.getClientByUserId(ctx.user.id);
      if (!client) return [];
      return await db.getClientSalons(client.id);
    }),
    
    addSalon: clientProcedure
      .input(z.object({ salonId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const client = await db.getClientByUserId(ctx.user.id);
        if (!client) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Client profile not found" });
        }
        await db.addClientSalon({
          clientId: client.id,
          salonId: input.salonId,
        });
        return { success: true };
      }),
    
    removeSalon: clientProcedure
      .input(z.object({ salonId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const client = await db.getClientByUserId(ctx.user.id);
        if (!client) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Client profile not found" });
        }
        await db.removeClientSalon(client.id, input.salonId);
        return { success: true };
      }),
    
    getMyAppointments: clientProcedure.query(async ({ ctx }) => {
      const client = await db.getClientByUserId(ctx.user.id);
      if (!client) return [];
      return await db.getAppointmentsByClientId(client.id);
    }),
  }),
  
  // Service management
  service: router({
    getCategories: protectedProcedure
      .input(z.object({ salonId: z.number() }))
      .query(async ({ input }) => {
        return await db.getServiceCategoriesBySalonId(input.salonId);
      }),
    
    createCategory: salonOwnerProcedure
      .input(z.object({
        salonId: z.number(),
        name: z.string(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createServiceCategory(input);
        return { success: true };
      }),
    
    getBySalon: protectedProcedure
      .input(z.object({ salonId: z.number() }))
      .query(async ({ input }) => {
        return await db.getServicesBySalonId(input.salonId);
      }),
    
    create: salonOwnerProcedure
      .input(z.object({
        salonId: z.number(),
        categoryId: z.number().optional(),
        name: z.string(),
        description: z.string().optional(),
        pricingType: z.enum(["fixed", "range"]),
        fixedPrice: z.number().optional(),
        minPrice: z.number().optional(),
        maxPrice: z.number().optional(),
        durationMinutes: z.number(),
      }))
      .mutation(async ({ input }) => {
        await db.createService(input);
        return { success: true };
      }),
    
    update: salonOwnerProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        pricingType: z.enum(["fixed", "range"]).optional(),
        fixedPrice: z.number().optional(),
        minPrice: z.number().optional(),
        maxPrice: z.number().optional(),
        durationMinutes: z.number().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateService(id, data);
        return { success: true };
      }),
  }),
  
  // Appointment management
  appointment: router({
    create: clientProcedure
      .input(z.object({
        salonId: z.number(),
        professionalId: z.number(),
        serviceId: z.number(),
        appointmentDate: z.date(),
        durationMinutes: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const client = await db.getClientByUserId(ctx.user.id);
        if (!client) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Client profile not found" });
        }
        
        await db.createAppointment({
          ...input,
          clientId: client.id,
          status: "scheduled",
        });
        
        return { success: true };
      }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getAppointmentById(input.id);
      }),
    
    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["scheduled", "confirmed", "completed", "cancelled", "no_show"]),
        priceCharged: z.number().optional(),
        paymentStatus: z.enum(["pending", "paid", "discounted", "credit"]).optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateAppointment(id, data);
        return { success: true };
      }),
    
    cancel: protectedProcedure
      .input(z.object({
        id: z.number(),
        reason: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateAppointment(input.id, {
          status: "cancelled",
          cancelledAt: new Date(),
          cancelledBy: ctx.user.id,
          cancellationReason: input.reason,
        });
        return { success: true };
      }),
    
    reschedule: protectedProcedure
      .input(z.object({
        id: z.number(),
        newDate: z.date(),
      }))
      .mutation(async ({ input }) => {
        const appointment = await db.getAppointmentById(input.id);
        if (!appointment) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Appointment not found" });
        }
        
        // Create new appointment
        await db.createAppointment({
          salonId: appointment.salonId,
          clientId: appointment.clientId,
          professionalId: appointment.professionalId,
          serviceId: appointment.serviceId,
          appointmentDate: input.newDate,
          durationMinutes: appointment.durationMinutes,
          status: "scheduled",
          rescheduledFrom: appointment.id,
        });
        
        // Cancel old appointment
        await db.updateAppointment(input.id, {
          status: "cancelled",
          cancelledAt: new Date(),
          cancellationReason: "Rescheduled",
        });
        
        return { success: true };
      }),
    
    getAvailableSlots: publicProcedure
      .input(z.object({
        professionalId: z.number(),
        date: z.date(),
      }))
      .query(async ({ input }) => {
        // Get professional schedule for the day
        const professional = await db.getProfessionalById(input.professionalId);
        if (!professional) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Professional not found" });
        }
        
        const dayOfWeek = input.date.getDay();
        const schedules = await db.getProfessionalSchedules(input.professionalId);
        const daySchedule = schedules.find(s => s.dayOfWeek === dayOfWeek && s.isActive);
        
        if (!daySchedule) {
          return { availableSlots: [] };
        }
        
        // Get existing appointments for the day
        const startOfDay = new Date(input.date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(input.date);
        endOfDay.setHours(23, 59, 59, 999);
        
        const appointments = await db.getAppointmentsByDateRange(input.professionalId, startOfDay, endOfDay);
        
        // Generate available slots (simplified - in production, would need more complex logic)
        return { 
          availableSlots: [],
          schedule: daySchedule,
          bookedAppointments: appointments.filter(a => a.status !== "cancelled"),
        };
      }),
  }),
  
  // Report management
  report: router({
    generate: salonOwnerProcedure
      .input(z.object({
        salonId: z.number(),
        reportType: z.enum(["daily", "weekly", "biweekly", "monthly", "semiannual", "annual"]),
        startDate: z.date(),
        endDate: z.date(),
      }))
      .mutation(async ({ input }) => {
        // Get appointments in date range
        const appointments = await db.getAppointmentsBySalonId(input.salonId);
        const filteredAppointments = appointments.filter(a => 
          a.appointmentDate >= input.startDate && 
          a.appointmentDate <= input.endDate &&
          a.status === "completed"
        );
        
        // Calculate totals
        const totalRevenue = filteredAppointments.reduce((sum, a) => sum + (a.priceCharged || 0), 0);
        const totalAppointments = filteredAppointments.length;
        
        const reportData = JSON.stringify({
          totalRevenue,
          totalAppointments,
          appointments: filteredAppointments,
        });
        
        await db.createReport({
          salonId: input.salonId,
          reportType: input.reportType,
          startDate: input.startDate,
          endDate: input.endDate,
          reportData,
        });
        
        return { success: true, totalRevenue, totalAppointments };
      }),
    
    getReports: salonOwnerProcedure
      .input(z.object({ salonId: z.number() }))
      .query(async ({ input }) => {
        return await db.getReportsBySalonId(input.salonId);
      }),
    
    getById: salonOwnerProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getReportById(input.id);
      }),
  }),
  
  // Payment management
  payment: router({
    getMyPayments: protectedProcedure.query(async ({ ctx }) => {
      const salons = await db.getSalonsByOwnerId(ctx.user.id);
      if (!salons.length) return [];
      return await db.getPaymentsBySalonId(salons[0].id);
    }),
  }),

  // Admin panel
  admin: router({
    getStats: adminProcedure.query(async () => {
      const allPayments = await db.getAllPayments();
      const activeSubscriptions = await db.getAllActiveSubscriptions();
      const database = await db.getDb();
      const allClients = database ? await database.select().from(clients) : [];
      
      const totalRevenue = allPayments
        .filter(p => p.status === "succeeded")
        .reduce((sum, p) => sum + p.amountCents, 0);
      
      return {
        totalRevenue,
        activeSubscriptions: activeSubscriptions.length,
        totalPayments: allPayments.length,
        totalClients: allClients.length,
      };
    }),
    
    getStripeKey: adminProcedure.query(async () => {
      const config = await db.getSystemConfig("stripe_api_key");
      return { key: config?.configValue || "" };
    }),
    
    setStripeKey: adminProcedure
      .input(z.object({ key: z.string() }))
      .mutation(async ({ input }) => {
        await db.setSystemConfig("stripe_api_key", input.key);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
