import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertCropSchema, insertOrderSchema, insertChatMessageSchema } from "@shared/schema";
import { z } from "zod";
import fs from "fs";
import path from "path";
import { aiService } from "./services/ai-service";
import { realTimeDataService } from "./services/real-time-data-service";

export async function registerRoutes(app: Express): Promise<Server> {
  // Load government schemes data
  const schemesPath = path.join(process.cwd(), "server", "data", "government-schemes.json");
  const aiPredictionsPath = path.join(process.cwd(), "server", "data", "mock-ai-predictions.json");
  
  let governmentSchemes = [];
  let aiPredictions = {};
  
  try {
    if (fs.existsSync(schemesPath)) {
      governmentSchemes = JSON.parse(fs.readFileSync(schemesPath, "utf-8"));
    }
    if (fs.existsSync(aiPredictionsPath)) {
      aiPredictions = JSON.parse(fs.readFileSync(aiPredictionsPath, "utf-8"));
    }
  } catch (error) {
    console.warn("Could not load data files:", error);
  }

  // Auth endpoints
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }
      
      const user = await storage.createUser(userData);
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  // User endpoints
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      // Only allow profile fields to be edited - never id, password or userType
      const { fullName, email, phone, location, profileImage } = req.body ?? {};
      const updates = Object.fromEntries(
        Object.entries({ fullName, email, phone, location, profileImage }).filter(([, v]) => v !== undefined),
      );
      const user = await storage.updateUser(req.params.id, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Farmer profile endpoints
  app.get("/api/farmer-profile/:userId", async (req, res) => {
    try {
      const profile = await storage.getFarmerProfile(req.params.userId);
      res.json(profile);
    } catch (error) {
      res.status(500).json({ message: "Failed to get farmer profile" });
    }
  });

  app.post("/api/farmer-profile", async (req, res) => {
    try {
      const profile = await storage.createFarmerProfile(req.body);
      res.json(profile);
    } catch (error) {
      res.status(400).json({ message: "Failed to create farmer profile" });
    }
  });

  // Crop endpoints
  app.get("/api/crops", async (req, res) => {
    try {
      const { search, category, location } = req.query;
      let crops;
      
      if (search || category || location) {
        crops = await storage.searchCrops(
          search as string, 
          category as string, 
          location as string
        );
      } else {
        crops = await storage.getAllCrops();
      }
      
      // Enrich with farmer data
      const enrichedCrops = await Promise.all(
        crops.map(async (crop) => {
          const farmer = await storage.getUser(crop.farmerId);
          return {
            ...crop,
            farmer: farmer ? { ...farmer, password: undefined } : null
          };
        })
      );
      
      res.json(enrichedCrops);
    } catch (error) {
      res.status(500).json({ message: "Failed to get crops" });
    }
  });

  app.get("/api/crops/farmer/:farmerId", async (req, res) => {
    try {
      const crops = await storage.getCropsByFarmer(req.params.farmerId);
      res.json(crops);
    } catch (error) {
      res.status(500).json({ message: "Failed to get farmer crops" });
    }
  });

  app.post("/api/crops", async (req, res) => {
    try {
      const cropData = insertCropSchema.parse(req.body);
      const crop = await storage.createCrop(cropData);
      res.json(crop);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to create crop" });
    }
  });

  app.put("/api/crops/:id", async (req, res) => {
    try {
      const crop = await storage.updateCrop(req.params.id, req.body);
      if (!crop) {
        return res.status(404).json({ message: "Crop not found" });
      }
      res.json(crop);
    } catch (error) {
      res.status(400).json({ message: "Failed to update crop" });
    }
  });

  app.put("/api/crops/:id/price", async (req, res) => {
    try {
      const { pricePerUnit } = req.body;
      const crop = await storage.updateCrop(req.params.id, { pricePerUnit });
      if (!crop) {
        return res.status(404).json({ message: "Crop not found" });
      }
      res.json(crop);
    } catch (error) {
      res.status(400).json({ message: "Failed to update crop price" });
    }
  });

  app.delete("/api/crops/:id", async (req, res) => {
    try {
      const success = await storage.deleteCrop(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Crop not found" });
      }
      res.json({ message: "Crop deleted successfully" });
    } catch (error) {
      res.status(400).json({ message: "Failed to delete crop" });
    }
  });

  // Order endpoints
  app.get("/api/orders/buyer/:buyerId", async (req, res) => {
    try {
      const orders = await storage.getOrdersByBuyer(req.params.buyerId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to get buyer orders" });
    }
  });

  app.get("/api/orders/farmer/:farmerId", async (req, res) => {
    try {
      const orders = await storage.getOrdersByFarmer(req.params.farmerId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to get farmer orders" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(orderData);
      res.json(order);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to create order" });
    }
  });

  app.put("/api/orders/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const order = await storage.updateOrderStatus(req.params.id, status);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(400).json({ message: "Failed to update order status" });
    }
  });

  // Government schemes endpoints
  app.get("/api/schemes", async (req, res) => {
    try {
      const schemes = await storage.getAllSchemes();
      res.json(schemes.length > 0 ? schemes : governmentSchemes);
    } catch (error) {
      res.status(500).json({ message: "Failed to get schemes" });
    }
  });

  app.post("/api/schemes/eligibility", async (req, res) => {
    try {
      const { farmSize, income, cropType } = req.body;
      const schemes = await storage.checkSchemeEligibility(farmSize, income, cropType);
      res.json(schemes.length > 0 ? schemes : governmentSchemes.filter((scheme: any) => scheme.isActive));
    } catch (error) {
      res.status(500).json({ message: "Failed to check eligibility" });
    }
  });

  // AI insights endpoints
  app.get("/api/ai/demand-prediction", async (req, res) => {
    try {
      const { crop, location } = req.query;
      
      if (crop && location) {
        const forecast = await aiService.forecastMarketDemand(
          crop as string,
          location as string,
          "Next 7 days"
        );
        res.json(forecast);
      } else {
        // Fallback to mock data for backward compatibility
        const predictions = (aiPredictions as any).demandPrediction || {
          tomatoes: { trend: "up", percentage: 15, timeframe: "Next 7 days" },
          potatoes: { trend: "down", percentage: 8, timeframe: "Next 7 days" },
          onions: { trend: "up", percentage: 22, timeframe: "Next 7 days" }
        };
        res.json(predictions);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get demand prediction" });
    }
  });

  app.get("/api/ai/pricing-suggestions", async (req, res) => {
    try {
      const suggestions = (aiPredictions as any).pricingSuggestions || {
        tomatoes: { currentPrice: 45, marketPrice: 42, suggestion: "optimal", change: 7 },
        onions: { currentPrice: 38, marketPrice: 44, suggestion: "wait", change: 15, waitDays: 3 }
      };
      
      res.json(suggestions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get pricing suggestions" });
    }
  });

  app.post("/api/ai/grade-crop", async (req, res) => {
    try {
      const { imageData, cropType, location } = req.body;
      
      if (imageData && cropType && location) {
        // Use AI service for real crop analysis
        const analysis = await aiService.analyzeCropHealth(imageData, cropType, location);
        res.json(analysis);
      } else {
        // Fallback to mock data for backward compatibility
        const gradingResults = {
          tomato: {
            grade: "A",
            score: 4.5,
            metrics: {
              size: "Uniform (95%)",
              color: "Perfect ripeness",
              blemishes: "Minimal (2%)"
            },
            recommendations: [
              "Excellent quality - premium market ready",
              "Consider selling to high-end restaurants",
              "Market price: ₹50-55 per kg"
            ]
          },
          default: {
            grade: "B+",
            score: 3.8,
            metrics: {
              size: "Good (85%)",
              color: "Good condition",
              blemishes: "Few (5%)"
            },
            recommendations: [
              "Good quality for general market",
              "Consider bundling with other produce",
              "Market price: ₹35-40 per kg"
            ]
          }
        };
        
        const result = gradingResults[cropType as keyof typeof gradingResults] || gradingResults.default;
        res.json(result);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to grade crop" });
    }
  });

  // New AI-powered yield prediction endpoint
  app.post("/api/ai/predict-yield", async (req, res) => {
    try {
      const { cropType, farmSize, location } = req.body;
      
      if (!cropType || !farmSize || !location) {
        return res.status(400).json({ message: "Missing required fields: cropType, farmSize, location" });
      }
      
      const weatherData = await aiService.getWeatherData(location);
      const prediction = await aiService.predictYield(cropType, farmSize, location, weatherData);
      
      res.json(prediction);
    } catch (error) {
      res.status(500).json({ message: "Failed to predict yield" });
    }
  });

  // New real-time weather data endpoint
  app.get("/api/weather/:location", async (req, res) => {
    try {
      const { location } = req.params;
      const weatherData = await aiService.getWeatherData(location);
      res.json(weatherData);
    } catch (error) {
      res.status(500).json({ message: "Failed to get weather data" });
    }
  });

  // New real-time market data endpoint
  app.get("/api/market/:crop/:location", async (req, res) => {
    try {
      const { crop, location } = req.params;
      const marketData = await aiService.getMarketData(crop, location);
      res.json(marketData);
    } catch (error) {
      res.status(500).json({ message: "Failed to get market data" });
    }
  });

  // Real-time data endpoints
  app.get("/api/realtime/agricultural", async (req, res) => {
    try {
      const { crop, location } = req.query;
      const data = realTimeDataService.getAgriculturalData(
        crop as string, 
        location as string
      );
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Failed to get agricultural data" });
    }
  });

  app.get("/api/realtime/weather", async (req, res) => {
    try {
      const { location } = req.query;
      const data = realTimeDataService.getWeatherData(location as string);
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Failed to get weather data" });
    }
  });

  app.get("/api/realtime/disease-alerts", async (req, res) => {
    try {
      const { crop, location } = req.query;
      const data = realTimeDataService.getDiseaseAlerts(
        crop as string, 
        location as string
      );
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Failed to get disease alerts" });
    }
  });

  app.get("/api/realtime/market-trends", async (req, res) => {
    try {
      const { crop, region } = req.query;
      const data = realTimeDataService.getMarketTrends(
        crop as string, 
        region as string
      );
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Failed to get market trends" });
    }
  });

  app.get("/api/realtime/status", async (req, res) => {
    try {
      const status = {
        isRunning: realTimeDataService.isServiceRunning(),
        lastUpdate: realTimeDataService.getLastUpdateTime(),
        clientCount: 0, // Will be updated when WebSocket is integrated
        dataTypes: ['agricultural', 'weather', 'disease-alerts', 'market-trends']
      };
      res.json(status);
    } catch (error) {
      res.status(500).json({ message: "Failed to get service status" });
    }
  });

  app.get("/api/ai/crop-demand-forecast", async (req, res) => {
    try {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const demandForecast = [
        {
          crop: "tomatoes",
          currentDemand: 65,
          predictedDemand: 85,
          trend: "up",
          percentage: 25,
          confidence: 92,
          timeframe: "Next 30 days",
          recommendedAction: "plant"
        },
        {
          crop: "onions",
          currentDemand: 70,
          predictedDemand: 90,
          trend: "up",
          percentage: 22,
          confidence: 88,
          timeframe: "Next 45 days",
          recommendedAction: "plant"
        },
        {
          crop: "potatoes",
          currentDemand: 75,
          predictedDemand: 68,
          trend: "down",
          percentage: 8,
          confidence: 85,
          timeframe: "Next 30 days",
          recommendedAction: "wait"
        },
        {
          crop: "carrots",
          currentDemand: 50,
          predictedDemand: 72,
          trend: "up",
          percentage: 18,
          confidence: 79,
          timeframe: "Next 60 days",
          recommendedAction: "plant"
        },
        {
          crop: "spinach",
          currentDemand: 45,
          predictedDemand: 65,
          trend: "up",
          percentage: 15,
          confidence: 83,
          timeframe: "Next 21 days",
          recommendedAction: "plant"
        },
        {
          crop: "chilies",
          currentDemand: 80,
          predictedDemand: 85,
          trend: "up",
          percentage: 12,
          confidence: 90,
          timeframe: "Next 45 days",
          recommendedAction: "sell"
        },
        {
          crop: "wheat",
          currentDemand: 85,
          predictedDemand: 82,
          trend: "stable",
          percentage: 2,
          confidence: 95,
          timeframe: "Next 90 days",
          recommendedAction: "wait"
        }
      ];
      
      res.json(demandForecast);
    } catch (error) {
      res.status(500).json({ message: "Failed to get crop demand forecast" });
    }
  });

  // Chat endpoints
  app.get("/api/chat/history/:userId", async (req, res) => {
    try {
      const messages = await storage.getChatHistory(req.params.userId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to get chat history" });
    }
  });

  app.post("/api/chat/message", async (req, res) => {
    try {
      const messageData = insertChatMessageSchema.parse(req.body);
      
      // Generate AI response based on message content
      let response = "मैं आपकी मदद करने की कोशिश कर रहा हूं। कृपया और जानकारी दें।";
      
      const message = messageData.message.toLowerCase();
      
      if (message.includes("टमाटर") || message.includes("tomato")) {
        response = `पुणे में आज टमाटर की कीमतें:\n🍅 Grade A: ₹45/kg\n🍅 Grade B: ₹38/kg\n📈 कल से 5% की बढ़ोतरी\n\nसुझाव: अगले 3 दिन इंतज़ार करें, कीमत ₹48 तक जा सकती है।`;
      } else if (message.includes("मौसम") || message.includes("weather")) {
        response = `आज का मौसम:\n☀️ तापमान: 28°C\n🌧️ बारिश की संभावना: 20%\n💨 हवा: 12 km/h\n\nफसल सुझाव: टमाटर की सिंचाई के लिए अच्छा समय है।`;
      } else if (message.includes("योजना") || message.includes("scheme")) {
        response = `उपलब्ध सरकारी योजनाएं:\n1. PM-KISAN: ₹6,000 प्रति वर्ष\n2. फसल बीमा योजना\n3. मिट्टी स्वास्थ्य कार्ड\n\nअधिक जानकारी के लिए योजना अनुभाग देखें।`;
      }
      
      const chatMessage = await storage.createChatMessage({
        ...messageData,
        response
      });
      
      res.json(chatMessage);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Failed to send message" });
    }
  });

  const httpServer = createServer(app);
  
  // Initialize WebSocket service for real-time updates
  try {
    const { WebSocketService } = await import('./services/websocket-service');
    new WebSocketService(httpServer);
    console.log('WebSocket service initialized successfully');
  } catch (error) {
    console.warn('Failed to initialize WebSocket service:', error);
  }
  
  return httpServer;
}
