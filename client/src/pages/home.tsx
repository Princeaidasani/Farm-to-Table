import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { 
  Sprout, 
  TrendingUp, 
  Store, 
  Brain, 
  Star,
  Users,
  DollarSign,
  Target
} from "lucide-react";
import AIChatbot from "@/components/chat/ai-chatbot";

export default function Home() {
  const stats = [
    { value: "500+", label: "Active Farmers", icon: Users },
    { value: "95%", label: "Accuracy Rate", icon: Target },
    { value: "₹2L+", label: "Avg. Profit Boost", icon: DollarSign },
  ];

  return (
    <div className="min-h-screen bg-gray-50" data-testid="page-home">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-farm-light to-white py-12 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6" data-testid="text-hero-title">
                AI-Powered <span className="text-farm-primary">Farm2Table</span> Marketplace
              </h1>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed" data-testid="text-hero-description">
                Connect directly with buyers, get AI-powered insights for better profits, 
                and access government schemes - all in your local language.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/insights" data-testid="link-ai-insights">
                  <Button size="lg" className="bg-farm-primary text-white hover:bg-farm-secondary text-lg">
                    <TrendingUp className="mr-2 h-5 w-5" />
                    Get AI Insights
                  </Button>
                </Link>
                <Link href="/marketplace" data-testid="link-marketplace">
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="border-2 border-farm-primary text-farm-primary hover:bg-farm-light text-lg"
                  >
                    <Store className="mr-2 h-5 w-5" />
                    Browse Marketplace
                  </Button>
                </Link>
              </div>
              
              <div className="grid grid-cols-3 gap-6 mt-12">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <div key={index} className="text-center" data-testid={`stat-${index}`}>
                      <div className="text-2xl font-bold text-farm-primary" data-testid={`stat-value-${index}`}>
                        {stat.value}
                      </div>
                      <div className="text-sm text-gray-600 flex items-center justify-center mt-1">
                        <Icon className="h-3 w-3 mr-1" />
                        {stat.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Fresh vegetables at farmers market" 
                className="rounded-2xl shadow-2xl w-full"
                data-testid="img-hero"
              />
              <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-lg" data-testid="card-ai-analyzing">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-farm-primary rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">AI Analyzing Crop Quality...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4" data-testid="text-features-title">
              <Brain className="inline mr-3 text-farm-primary" />
              Empowering Farmers with AI
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto" data-testid="text-features-description">
              Our platform combines artificial intelligence with agricultural expertise to help farmers maximize their profits and reduce waste.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Crop Demand Prediction",
                description: "AI-powered forecasting helps you decide what to grow and when to sell",
                icon: TrendingUp,
                color: "blue"
              },
              {
                title: "Smart Pricing",
                description: "Dynamic pricing suggestions based on market trends and demand",
                icon: DollarSign,
                color: "green"
              },
              {
                title: "Quality Grading",
                description: "Automated crop grading using computer vision for fair pricing",
                icon: Star,
                color: "purple"
              },
              {
                title: "Direct Marketplace",
                description: "Connect with verified buyers and eliminate middlemen",
                icon: Store,
                color: "orange"
              }
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow" data-testid={`feature-card-${index}`}>
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 bg-${feature.color}-100 rounded-xl flex items-center justify-center mb-4`}>
                      <Icon className={`text-${feature.color}-600 h-6 w-6`} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid={`feature-title-${index}`}>
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-600" data-testid={`feature-description-${index}`}>
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Chatbot Section */}
      <section className="py-16 bg-gradient-to-br from-farm-light to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4" data-testid="text-chat-title">
              <i className="fas fa-robot text-farm-primary mr-3"></i>
              Ask Our AI Assistant
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto" data-testid="text-chat-description">
              Get instant guidance in your local language. Ask about crop prices, weather, schemes, or farming tips.
            </p>
          </div>

          <AIChatbot />
        </div>
      </section>
    </div>
  );
}
