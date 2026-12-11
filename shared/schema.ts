import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  userType: text("user_type").notNull(), // 'farmer' | 'buyer'
  fullName: text("full_name").notNull(),
  phone: text("phone"),
  location: text("location"),
  profileImage: text("profile_image"),
  rating: decimal("rating").default("0"),
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const farmerProfiles = pgTable("farmer_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  farmSize: decimal("farm_size"), // in acres
  farmLocation: text("farm_location"),
  cropTypes: text("crop_types").array(),
  annualIncome: text("annual_income"),
  experience: integer("experience"), // years
  certifications: text("certifications").array(),
});

export const crops = pgTable("crops", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  farmerId: varchar("farmer_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  category: text("category").notNull(),
  variety: text("variety"),
  quantity: decimal("quantity").notNull(),
  unit: text("unit").notNull(),
  pricePerUnit: decimal("price_per_unit").notNull(),
  grade: text("grade"), // A, B+, B, C
  description: text("description"),
  images: text("images").array(),
  harvestDate: timestamp("harvest_date"),
  expiryDate: timestamp("expiry_date"),
  isOrganic: boolean("is_organic").default(false),
  isAvailable: boolean("is_available").default(true),
  location: text("location"),
  qualityMetrics: jsonb("quality_metrics"), // AI grading data
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  farmerId: varchar("farmer_id").notNull().references(() => users.id),
  cropId: varchar("crop_id").notNull().references(() => crops.id),
  quantity: decimal("quantity").notNull(),
  totalPrice: decimal("total_price").notNull(),
  status: text("status").notNull().default("pending"), // pending, confirmed, shipped, delivered, cancelled
  deliveryAddress: text("delivery_address"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const governmentSchemes = pgTable("government_schemes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  benefits: text("benefits").notNull(),
  eligibilityCriteria: jsonb("eligibility_criteria"),
  applicationDeadline: timestamp("application_deadline"),
  category: text("category").notNull(),
  targetGroup: text("target_group"),
  applicationUrl: text("application_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  response: text("response"),
  language: text("language").default("english"),
  category: text("category"), // pricing, weather, schemes, general
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertFarmerProfileSchema = createInsertSchema(farmerProfiles).omit({
  id: true,
});

export const insertCropSchema = createInsertSchema(crops).omit({
  id: true,
  createdAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type FarmerProfile = typeof farmerProfiles.$inferSelect;
export type InsertFarmerProfile = z.infer<typeof insertFarmerProfileSchema>;
export type Crop = typeof crops.$inferSelect;
export type InsertCrop = z.infer<typeof insertCropSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type GovernmentScheme = typeof governmentSchemes.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
