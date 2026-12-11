import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  User, 
  Tractor, 
  ShoppingCart, 
  MapPin, 
  Phone, 
  Mail, 
  Star,
  Edit,
  Save,
  X,
  Award,
  TrendingUp,
  Package
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import UpdatePriceForm from "@/components/forms/update-price-form";
import AddCropForm from "@/components/forms/add-crop-form";
import type { User as UserType, FarmerProfile, Crop, Order } from "@shared/schema";

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [userType, setUserType] = useState<"farmer" | "buyer">("farmer");
  const [profileData, setProfileData] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
  });
  const [farmerProfileData, setFarmerProfileData] = useState({
    farmSize: "",
    farmLocation: "",
    cropTypes: [] as string[],
    annualIncome: "",
    experience: "",
    certifications: [] as string[],
  });
  
  const { toast } = useToast();

  // Mock user ID - in real app this would come from auth
  const userId = "farmer-1";

  const { data: user, isLoading: loadingUser } = useQuery<UserType>({
    queryKey: ["/api/users", userId],
    queryFn: async () => {
      const response = await fetch(`/api/users/${userId}`);
      if (!response.ok) throw new Error("Failed to fetch user");
      return response.json() as Promise<UserType>;
    },
  });

  // Fill the edit form once the user loads (TanStack Query v5 has no onSuccess)
  useEffect(() => {
    if (!user) return;
    setProfileData({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone || "",
      location: user.location || "",
    });
    setUserType(user.userType as "farmer" | "buyer");
  }, [user]);

  const { data: farmerProfile } = useQuery<FarmerProfile>({
    queryKey: ["/api/farmer-profile", userId],
    enabled: userType === "farmer",
  });

  const { data: crops } = useQuery<Crop[]>({
    queryKey: ["/api/crops/farmer", userId],
    enabled: userType === "farmer",
  });

  const { data: orders } = useQuery<Order[]>({
    queryKey: [userType === "farmer" ? "/api/orders/farmer" : "/api/orders/buyer", userId],
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update profile");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId] });
      setIsEditing(false);
      toast({ title: "Profile updated successfully!" });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Please try again later",
        variant: "destructive",
      });
    },
  });

  const createFarmerProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/farmer-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, userId }),
      });
      if (!response.ok) throw new Error("Failed to create farmer profile");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/farmer-profile", userId] });
      toast({ title: "Farmer profile created successfully!" });
    },
    onError: () => {
      toast({
        title: "Failed to create farmer profile",
        description: "Please try again later",
        variant: "destructive",
      });
    },
  });

  const handleSaveProfile = () => {
    updateProfileMutation.mutate(profileData);
  };

  const handleSaveFarmerProfile = () => {
    createFarmerProfileMutation.mutate({
      ...farmerProfileData,
      farmSize: parseFloat(farmerProfileData.farmSize),
      experience: parseInt(farmerProfileData.experience),
    });
  };

  if (loadingUser) {
    return (
      <div className="min-h-screen bg-gray-50 p-8" data-testid="page-profile-loading">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-20 h-20 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="space-y-2">
                  <div className="h-6 bg-gray-200 rounded w-48 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
                </div>
              </div>
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-12 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8" data-testid="page-profile">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center space-x-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={user?.profileImage || ""} />
                  <AvatarFallback className="bg-farm-primary text-white text-2xl">
                    {user?.fullName?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-user-name">
                    {user?.fullName || "User"}
                  </h1>
                  <div className="flex items-center space-x-3">
                    <Badge className={userType === "farmer" ? "bg-farm-primary" : "bg-blue-600"}>
                      {userType === "farmer" ? (
                        <>
                          <Tractor className="h-3 w-3 mr-1" />
                          Farmer
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-3 w-3 mr-1" />
                          Buyer
                        </>
                      )}
                    </Badge>
                    {user?.isVerified && (
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        <Award className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                    {user?.rating && (
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-500 fill-current mr-1" />
                        <span className="text-sm font-medium">{user.rating}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <Button
                variant={isEditing ? "outline" : "default"}
                onClick={() => setIsEditing(!isEditing)}
                data-testid="button-edit-profile"
              >
                {isEditing ? (
                  <>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </>
                ) : (
                  <>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </>
                )}
              </Button>
            </div>

            {/* Basic Info */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-medium text-gray-700">Full Name</Label>
                {isEditing ? (
                  <Input
                    value={profileData.fullName}
                    onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                    className="mt-1"
                    data-testid="input-full-name"
                  />
                ) : (
                  <p className="mt-1 text-gray-900">{user?.fullName}</p>
                )}
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-700">Email</Label>
                {isEditing ? (
                  <Input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                    className="mt-1"
                    data-testid="input-email"
                  />
                ) : (
                  <p className="mt-1 text-gray-900 flex items-center">
                    <Mail className="h-4 w-4 mr-2 text-gray-500" />
                    {user?.email}
                  </p>
                )}
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-700">Phone</Label>
                {isEditing ? (
                  <Input
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    className="mt-1"
                    data-testid="input-phone"
                  />
                ) : (
                  <p className="mt-1 text-gray-900 flex items-center">
                    <Phone className="h-4 w-4 mr-2 text-gray-500" />
                    {user?.phone || "Not provided"}
                  </p>
                )}
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-700">Location</Label>
                {isEditing ? (
                  <Input
                    value={profileData.location}
                    onChange={(e) => setProfileData({ ...profileData, location: e.target.value })}
                    className="mt-1"
                    data-testid="input-location"
                  />
                ) : (
                  <p className="mt-1 text-gray-900 flex items-center">
                    <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                    {user?.location || "Not provided"}
                  </p>
                )}
              </div>
            </div>

            {isEditing && (
              <div className="mt-6 flex space-x-3">
                <Button
                  onClick={handleSaveProfile}
                  disabled={updateProfileMutation.isPending}
                  className="bg-farm-primary hover:bg-farm-secondary"
                  data-testid="button-save-profile"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Farmer-specific content */}
        {userType === "farmer" && (
          <Tabs defaultValue="farmer-profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="farmer-profile" data-testid="tab-farmer-profile">Farm Profile</TabsTrigger>
              <TabsTrigger value="crops" data-testid="tab-crops">My Crops</TabsTrigger>
              <TabsTrigger value="orders" data-testid="tab-orders">Orders</TabsTrigger>
            </TabsList>

            <TabsContent value="farmer-profile" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Farm Information</CardTitle>
                </CardHeader>
                <CardContent>
                  {farmerProfile ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Farm Size</Label>
                        <p className="mt-1 text-gray-900">{farmerProfile.farmSize} acres</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Farm Location</Label>
                        <p className="mt-1 text-gray-900">{farmerProfile.farmLocation}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Annual Income</Label>
                        <p className="mt-1 text-gray-900">{farmerProfile.annualIncome}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Experience</Label>
                        <p className="mt-1 text-gray-900">{farmerProfile.experience} years</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <p className="text-gray-600 mb-4">Complete your farmer profile to access advanced features.</p>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="farm-size">Farm Size (acres)</Label>
                          <Input
                            id="farm-size"
                            type="number"
                            value={farmerProfileData.farmSize}
                            onChange={(e) => setFarmerProfileData({ ...farmerProfileData, farmSize: e.target.value })}
                            placeholder="Enter farm size"
                            data-testid="input-farm-size-profile"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="farm-location">Farm Location</Label>
                          <Input
                            id="farm-location"
                            value={farmerProfileData.farmLocation}
                            onChange={(e) => setFarmerProfileData({ ...farmerProfileData, farmLocation: e.target.value })}
                            placeholder="Enter farm location"
                            data-testid="input-farm-location"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="annual-income">Annual Income</Label>
                          <Select
                            value={farmerProfileData.annualIncome}
                            onValueChange={(value) => setFarmerProfileData({ ...farmerProfileData, annualIncome: value })}
                          >
                            <SelectTrigger data-testid="select-annual-income">
                              <SelectValue placeholder="Select income range" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Below ₹2 Lakhs">Below ₹2 Lakhs</SelectItem>
                              <SelectItem value="₹2-5 Lakhs">₹2-5 Lakhs</SelectItem>
                              <SelectItem value="₹5-10 Lakhs">₹5-10 Lakhs</SelectItem>
                              <SelectItem value="Above ₹10 Lakhs">Above ₹10 Lakhs</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label htmlFor="experience">Experience (years)</Label>
                          <Input
                            id="experience"
                            type="number"
                            value={farmerProfileData.experience}
                            onChange={(e) => setFarmerProfileData({ ...farmerProfileData, experience: e.target.value })}
                            placeholder="Years of farming experience"
                            data-testid="input-experience"
                          />
                        </div>
                      </div>
                      
                      <Button
                        onClick={handleSaveFarmerProfile}
                        disabled={createFarmerProfileMutation.isPending}
                        className="bg-farm-primary hover:bg-farm-secondary"
                        data-testid="button-save-farmer-profile"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {createFarmerProfileMutation.isPending ? "Saving..." : "Save Farm Profile"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="crops" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>My Crops</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-6">
                    <AddCropForm onSuccess={() => queryClient.invalidateQueries({ queryKey: ["/api/crops/farmer", userId] })} />
                  </div>
                  
                  {crops && crops.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-4" data-testid="crops-list">
                      {crops.map((crop: Crop) => (
                        <Card key={crop.id} className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium">{crop.name}</h4>
                            <Badge variant="outline">{crop.grade}</Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{crop.quantity} {crop.unit} available</p>
                          <div className="flex items-center justify-between">
                            <p className="text-lg font-bold text-farm-primary">₹{crop.pricePerUnit}/{crop.unit}</p>
                            <UpdatePriceForm 
                              crop={crop} 
                              onSuccess={() => queryClient.invalidateQueries({ queryKey: ["/api/crops/farmer", userId] })} 
                            />
                          </div>
                          <p className="text-xs text-gray-500 mt-2">{crop.location}</p>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8" data-testid="no-crops">
                      <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No crops listed</h3>
                      <p className="text-gray-600 mb-4">Start by adding your first crop to the marketplace.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="orders" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  {orders && orders.length > 0 ? (
                    <div className="space-y-4" data-testid="orders-list">
                      {orders.map((order: Order) => (
                        <div key={order.id} className="flex justify-between items-center p-4 border rounded-lg">
                          <div>
                            <p className="font-medium">Order #{order.id.slice(0, 8)}</p>
                            <p className="text-sm text-gray-600">Total: ₹{order.totalPrice}</p>
                          </div>
                          <Badge 
                            variant={order.status === "delivered" ? "default" : "secondary"}
                            className={order.status === "delivered" ? "bg-green-600" : ""}
                          >
                            {order.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8" data-testid="no-orders">
                      <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
                      <p className="text-gray-600">Orders will appear here once customers start buying your crops.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}

        {/* Buyer-specific content */}
        {userType === "buyer" && (
          <Card>
            <CardHeader>
              <CardTitle>Purchase History</CardTitle>
            </CardHeader>
            <CardContent>
              {orders && orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order: Order) => (
                    <div key={order.id} className="flex justify-between items-center p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">Order #{order.id.slice(0, 8)}</p>
                        <p className="text-sm text-gray-600">Total: ₹{order.totalPrice}</p>
                      </div>
                      <Badge 
                        variant={order.status === "delivered" ? "default" : "secondary"}
                        className={order.status === "delivered" ? "bg-green-600" : ""}
                      >
                        {order.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No purchases yet</h3>
                  <p className="text-gray-600">Start shopping in our marketplace to see your orders here.</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
