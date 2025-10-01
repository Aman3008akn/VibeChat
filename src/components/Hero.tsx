import { Button } from "./ui/button";
import { Sparkles, MapPin, Shield, Zap } from "lucide-react";
import heroImage from "@/assets/hero-community.jpg";

export const Hero = () => {
  return (
    <div className="relative min-h-screen gradient-subtle overflow-hidden">
      {/* Background gradient blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/20 rounded-full filter blur-3xl animate-pulse-soft" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary/20 rounded-full filter blur-3xl animate-pulse-soft animation-delay-1000" />

      <div className="container mx-auto px-4 py-20 relative z-10">
        {/* Hero Section */}
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
          <div className="space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20 backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                Next-Gen Social Platform
              </span>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
              Welcome to{" "}
              <span className="gradient-hero bg-clip-text text-transparent">
                VibeChat
              </span>
            </h1>

            <p className="text-xl text-muted-foreground max-w-xl">
              Connect authentically, discover your community, and express
              yourself creatively in a space designed for positive vibes and
              real connections.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button variant="hero" size="lg" className="shadow-glow">
                Get Started
              </Button>
              <Button variant="outline" size="lg">
                Learn More
              </Button>
            </div>

            {/* Stats */}
            <div className="flex gap-8 pt-8">
              <div>
                <p className="text-3xl font-bold gradient-primary bg-clip-text text-transparent">
                  1M+
                </p>
                <p className="text-sm text-muted-foreground">Active Users</p>
              </div>
              <div>
                <p className="text-3xl font-bold gradient-secondary bg-clip-text text-transparent">
                  50M+
                </p>
                <p className="text-sm text-muted-foreground">
                  Posts Shared
                </p>
              </div>
              <div>
                <p className="text-3xl font-bold gradient-accent bg-clip-text text-transparent">
                  100K+
                </p>
                <p className="text-sm text-muted-foreground">
                  Communities
                </p>
              </div>
            </div>
          </div>

          <div className="relative animate-float">
            <div className="absolute inset-0 gradient-hero opacity-20 blur-3xl rounded-3xl" />
            <img
              src={heroImage}
              alt="Community connection"
              className="relative rounded-3xl shadow-lg w-full"
            />
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-32 mb-20">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl lg:text-5xl font-bold">
              What Makes Us{" "}
              <span className="gradient-primary bg-clip-text text-transparent">
                Different
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Innovative features designed for authentic connection and creative
              expression
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 - Local Vibe */}
            <div className="group bg-card p-8 rounded-2xl border border-border hover:shadow-glow transition-all duration-300 hover:-translate-y-2">
              <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <MapPin className="w-7 h-7 text-primary-foreground" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Local Vibe</h3>
              <p className="text-muted-foreground leading-relaxed">
                Discover what's happening around you. Connect with your local
                community, find nearby events, and explore hidden gems in your
                neighborhood.
              </p>
            </div>

            {/* Feature 2 - Aura Guard */}
            <div className="group bg-card p-8 rounded-2xl border border-border hover:shadow-glow transition-all duration-300 hover:-translate-y-2">
              <div className="w-14 h-14 rounded-xl gradient-secondary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Shield className="w-7 h-7 text-primary-foreground" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Aura Guard</h3>
              <p className="text-muted-foreground leading-relaxed">
                AI-powered protection for your peace of mind. Automatically
                filters negativity and creates a safer, more positive space for
                everyone.
              </p>
            </div>

            {/* Feature 3 - Spark */}
            <div className="group bg-card p-8 rounded-2xl border border-border hover:shadow-glow transition-all duration-300 hover:-translate-y-2">
              <div className="w-14 h-14 rounded-xl gradient-accent flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Zap className="w-7 h-7 text-primary-foreground" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Spark AI</h3>
              <p className="text-muted-foreground leading-relaxed">
                Your creative assistant. Get caption suggestions, content ideas,
                and trending insights to help you create engaging content
                effortlessly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
