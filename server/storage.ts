import { 
  type User, 
  type InsertUser, 
  type FarmerProfile, 
  type InsertFarmerProfile,
  type Crop, 
  type InsertCrop,
  type Order,
  type InsertOrder,
  type GovernmentScheme,
  type ChatMessage,
  type InsertChatMessage
} from "@shared/schema";
import { randomUUID } from "crypto";

// Insert schemas leave optional columns as `undefined`; stored rows use `null`
type NullOptional<T> = { [K in keyof T]-?: undefined extends T[K] ? Exclude<T[K], undefined> | null : T[K] };
function withNulls<T extends object>(obj: T): NullOptional<T> {
  return Object.fromEntries(
    Object.entries(obj).map(([key, value]) => [key, value === undefined ? null : value]),
  ) as NullOptional<T>;
}

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Farmer Profiles
  getFarmerProfile(userId: string): Promise<FarmerProfile | undefined>;
  createFarmerProfile(profile: InsertFarmerProfile): Promise<FarmerProfile>;
  updateFarmerProfile(userId: string, updates: Partial<FarmerProfile>): Promise<FarmerProfile | undefined>;

  // Crops
  getCrop(id: string): Promise<Crop | undefined>;
  getCropsByFarmer(farmerId: string): Promise<Crop[]>;
  getAllCrops(): Promise<Crop[]>;
  searchCrops(query: string, category?: string, location?: string): Promise<Crop[]>;
  createCrop(crop: InsertCrop): Promise<Crop>;
  updateCrop(id: string, updates: Partial<Crop>): Promise<Crop | undefined>;
  deleteCrop(id: string): Promise<boolean>;

  // Orders
  getOrder(id: string): Promise<Order | undefined>;
  getOrdersByBuyer(buyerId: string): Promise<Order[]>;
  getOrdersByFarmer(farmerId: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;

  // Government Schemes
  getAllSchemes(): Promise<GovernmentScheme[]>;
  getSchemesByCategory(category: string): Promise<GovernmentScheme[]>;
  checkSchemeEligibility(farmSize: number, income: string, cropType: string): Promise<GovernmentScheme[]>;

  // Chat Messages
  getChatHistory(userId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private farmerProfiles: Map<string, FarmerProfile>;
  private crops: Map<string, Crop>;
  private orders: Map<string, Order>;
  private schemes: Map<string, GovernmentScheme>;
  private chatMessages: Map<string, ChatMessage>;

  constructor() {
    this.users = new Map();
    this.farmerProfiles = new Map();
    this.crops = new Map();
    this.orders = new Map();
    this.schemes = new Map();
    this.chatMessages = new Map();
    this.initializeData();
  }

  private initializeData() {
    // Initialize with sample data
    const sampleFarmer: User = {
      id: "farmer-1",
      username: "ramesh_kumar",
      email: "ramesh@example.com",
      password: "password123",
      userType: "farmer",
      fullName: "Ramesh Kumar",
      phone: "+91-9876543210",
      location: "Pune, Maharashtra",
      profileImage: null,
      rating: "4.8",
      isVerified: true,
      createdAt: new Date(),
    };

    const sampleBuyer: User = {
      id: "buyer-1",
      username: "priya_sharma",
      email: "priya@example.com",
      password: "password123",
      userType: "buyer",
      fullName: "Priya Sharma",
      phone: "+91-9876543211",
      location: "Mumbai, Maharashtra",
      profileImage: null,
      rating: "4.6",
      isVerified: true,
      createdAt: new Date(),
    };

    this.users.set(sampleFarmer.id, sampleFarmer);
    this.users.set(sampleBuyer.id, sampleBuyer);

    // Sample crops
    const sampleCrops: Crop[] = [
      {
        id: "crop-1",
        farmerId: "farmer-1",
        name: "Tomatoes",
        category: "Vegetables",
        variety: "Organic",
        quantity: "500",
        unit: "kg",
        pricePerUnit: "45",
        grade: "A",
        description: "Fresh organic tomatoes",
        images: [],
        harvestDate: new Date(),
        expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        isOrganic: true,
        isAvailable: true,
        location: "Pune, Maharashtra",
        qualityMetrics: {
          size: "Uniform (95%)",
          color: "Perfect ripeness",
          blemishes: "Minimal (2%)"
        },
        createdAt: new Date(),
      },
      {
        id: "crop-2",
        farmerId: "farmer-1",
        name: "Red Onions",
        category: "Vegetables",
        variety: "Regular",
        quantity: "200",
        unit: "kg",
        pricePerUnit: "38",
        grade: "B+",
        description: "Fresh red onions",
        images: [],
        harvestDate: new Date(),
        expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        isOrganic: false,
        isAvailable: true,
        location: "Nashik, Maharashtra",
        qualityMetrics: {
          size: "Good (85%)",
          color: "Good",
          blemishes: "Few (5%)"
        },
        createdAt: new Date(),
      },
      {
        id: "crop-3",
        farmerId: "farmer-1",
        name: "Potatoes",
        category: "Vegetables",
        variety: "Regular",
        quantity: "300",
        unit: "kg",
        pricePerUnit: "28",
        grade: "B",
        description: "Fresh potatoes from organic farm",
        images: [],
        harvestDate: new Date(),
        expiryDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        isOrganic: false,
        isAvailable: true,
        location: "Pune, Maharashtra",
        qualityMetrics: {
          size: "Mixed (75%)",
          color: "Good",
          blemishes: "Moderate (10%)"
        },
        createdAt: new Date(),
      },
      {
        id: "crop-4",
        farmerId: "farmer-1",
        name: "Green Chilies",
        category: "Spices",
        variety: "Hot",
        quantity: "50",
        unit: "kg",
        pricePerUnit: "60",
        grade: "A",
        description: "Fresh green chilies, perfect for cooking",
        images: [],
        harvestDate: new Date(),
        expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        isOrganic: true,
        isAvailable: true,
        location: "Pune, Maharashtra",
        qualityMetrics: {
          size: "Uniform (92%)",
          color: "Vibrant green",
          blemishes: "Minimal (3%)"
        },
        createdAt: new Date(),
      },
      {
        id: "crop-5",
        farmerId: "farmer-1",
        name: "Carrots",
        category: "Vegetables",
        variety: "Organic",
        quantity: "150",
        unit: "kg",
        pricePerUnit: "35",
        grade: "A",
        description: "Sweet organic carrots",
        images: [],
        harvestDate: new Date(),
        expiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        isOrganic: true,
        isAvailable: true,
        location: "Nashik, Maharashtra",
        qualityMetrics: {
          size: "Uniform (90%)",
          color: "Bright orange",
          blemishes: "Minimal (5%)"
        },
        createdAt: new Date(),
      },
      {
        id: "crop-6",
        farmerId: "farmer-1",
        name: "Wheat",
        category: "Grains",
        variety: "Organic",
        quantity: "1000",
        unit: "kg",
        pricePerUnit: "25",
        grade: "A",
        description: "Premium quality wheat grains",
        images: [],
        harvestDate: new Date(),
        expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
        isOrganic: true,
        isAvailable: true,
        location: "Pune, Maharashtra",
        qualityMetrics: {
          size: "Uniform (95%)",
          color: "Golden",
          blemishes: "None"
        },
        createdAt: new Date(),
      },
      {
        id: "crop-7",
        farmerId: "farmer-1",
        name: "Mangoes",
        category: "Fruits",
        variety: "Alphonso",
        quantity: "80",
        unit: "kg",
        pricePerUnit: "120",
        grade: "A",
        description: "Premium Alphonso mangoes",
        images: [],
        harvestDate: new Date(),
        expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        isOrganic: false,
        isAvailable: true,
        location: "Ratnagiri, Maharashtra",
        qualityMetrics: {
          size: "Large (85%)",
          color: "Perfect ripeness",
          blemishes: "None"
        },
        createdAt: new Date(),
      },
      {
        id: "crop-8",
        farmerId: "farmer-1",
        name: "Spinach",
        category: "Vegetables",
        variety: "Organic",
        quantity: "40",
        unit: "kg",
        pricePerUnit: "25",
        grade: "B+",
        description: "Fresh leafy spinach",
        images: [],
        harvestDate: new Date(),
        expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        isOrganic: true,
        isAvailable: true,
        location: "Pune, Maharashtra",
        qualityMetrics: {
          size: "Good (80%)",
          color: "Dark green",
          blemishes: "Few (8%)"
        },
        createdAt: new Date(),
      }
    ];

    sampleCrops.forEach(crop => this.crops.set(crop.id, crop));
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...withNulls(insertUser), 
      id,
      rating: "0",
      isVerified: false,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  // Farmer Profiles
  async getFarmerProfile(userId: string): Promise<FarmerProfile | undefined> {
    return Array.from(this.farmerProfiles.values()).find(profile => profile.userId === userId);
  }

  async createFarmerProfile(profile: InsertFarmerProfile): Promise<FarmerProfile> {
    const id = randomUUID();
    const farmerProfile: FarmerProfile = { ...withNulls(profile), id };
    this.farmerProfiles.set(id, farmerProfile);
    return farmerProfile;
  }

  async updateFarmerProfile(userId: string, updates: Partial<FarmerProfile>): Promise<FarmerProfile | undefined> {
    const profile = Array.from(this.farmerProfiles.values()).find(p => p.userId === userId);
    if (!profile) return undefined;
    const updated = { ...profile, ...updates };
    this.farmerProfiles.set(profile.id, updated);
    return updated;
  }

  // Crops
  async getCrop(id: string): Promise<Crop | undefined> {
    return this.crops.get(id);
  }

  async getCropsByFarmer(farmerId: string): Promise<Crop[]> {
    return Array.from(this.crops.values()).filter(crop => crop.farmerId === farmerId);
  }

  async getAllCrops(): Promise<Crop[]> {
    return Array.from(this.crops.values()).filter(crop => crop.isAvailable);
  }

  async searchCrops(query: string, category?: string, location?: string): Promise<Crop[]> {
    let results = Array.from(this.crops.values()).filter(crop => crop.isAvailable);
    
    if (query) {
      results = results.filter(crop => 
        crop.name.toLowerCase().includes(query.toLowerCase()) ||
        crop.category.toLowerCase().includes(query.toLowerCase()) ||
        crop.variety?.toLowerCase().includes(query.toLowerCase())
      );
    }
    
    if (category && category !== "All Categories") {
      results = results.filter(crop => crop.category === category);
    }
    
    if (location && location !== "All Locations") {
      // Simple location filtering - in real app would use geo-distance
      results = results.filter(crop => crop.location?.includes(location));
    }
    
    return results;
  }

  async createCrop(crop: InsertCrop): Promise<Crop> {
    const id = randomUUID();
    const newCrop: Crop = { 
      ...withNulls(crop), 
      id,
      createdAt: new Date()
    };
    this.crops.set(id, newCrop);
    return newCrop;
  }

  async updateCrop(id: string, updates: Partial<Crop>): Promise<Crop | undefined> {
    const crop = this.crops.get(id);
    if (!crop) return undefined;
    const updated = { ...crop, ...updates };
    this.crops.set(id, updated);
    return updated;
  }

  async deleteCrop(id: string): Promise<boolean> {
    return this.crops.delete(id);
  }

  // Orders
  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async getOrdersByBuyer(buyerId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.buyerId === buyerId);
  }

  async getOrdersByFarmer(farmerId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.farmerId === farmerId);
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const newOrder: Order = { 
      ...withNulls(order), 
      status: order.status ?? "pending",
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.orders.set(id, newOrder);
    return newOrder;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    const updated = { ...order, status, updatedAt: new Date() };
    this.orders.set(id, updated);
    return updated;
  }

  // Government Schemes
  async getAllSchemes(): Promise<GovernmentScheme[]> {
    return Array.from(this.schemes.values()).filter(scheme => scheme.isActive);
  }

  async getSchemesByCategory(category: string): Promise<GovernmentScheme[]> {
    return Array.from(this.schemes.values()).filter(scheme => 
      scheme.isActive && scheme.category === category
    );
  }

  async checkSchemeEligibility(farmSize: number, income: string, cropType: string): Promise<GovernmentScheme[]> {
    // Simple eligibility logic - in real app would be more complex
    return Array.from(this.schemes.values()).filter(scheme => {
      if (!scheme.isActive) return false;
      
      const criteria = scheme.eligibilityCriteria as any;
      if (!criteria) return true;
      
      if (criteria.maxFarmSize && farmSize > criteria.maxFarmSize) return false;
      if (criteria.incomeLimit && income === "Above ₹10 Lakhs" && criteria.incomeLimit < 1000000) return false;
      
      return true;
    });
  }

  // Chat Messages
  async getChatHistory(userId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(msg => msg.userId === userId)
      .sort((a, b) => a.createdAt!.getTime() - b.createdAt!.getTime());
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const chatMessage: ChatMessage = { 
      ...withNulls(message), 
      id,
      createdAt: new Date()
    };
    this.chatMessages.set(id, chatMessage);
    return chatMessage;
  }
}

export const storage = new MemStorage();
