import { useState } from "react";
import { Hero } from "@/components/Hero";
import { Navigation } from "@/components/Navigation";
import { FeedView } from "@/components/FeedView";
import { LocalVibeView } from "@/components/LocalVibeView";
import { ProfileView } from "@/components/ProfileView";
import { SearchView } from "@/components/SearchView";
import { ActivityFeed } from "@/components/ActivityFeed";
import { Button } from "@/components/ui/button";
import { X, PlusSquare } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { CreatePostDialog } from "@/components/CreatePostDialog";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AIChatAssistant } from "@/components/AIChatAssistant";
import { useEffect } from "react";

const Index = () => {
  const [showHero, setShowHero] = useState(false);
  const [activeTab, setActiveTab] = useState("home");
  const [showCreatePost, setShowCreatePost] = useState(false);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  const handleRefreshFeed = () => {
    // Trigger feed refresh by changing tab
    const current = activeTab;
    setActiveTab("");
    setTimeout(() => setActiveTab(current), 10);
  };

  const renderView = () => {
    if (activeTab === "create") {
      setShowCreatePost(true);
      setActiveTab("home");
      return null;
    }

    switch (activeTab) {
      case "home":
        return <FeedView />;
      case "search":
        return <SearchView />;
      case "local":
        return <LocalVibeView />;
      case "profile":
        return <ProfileView />;
      case "activity":
        return <ActivityFeed />;
      default:
        return <FeedView />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen gradient-subtle flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-full gradient-hero animate-pulse mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (showHero) {
    return (
      <div className="relative">
        <Hero />
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowHero(false)}
          className="fixed top-4 right-4 z-50 bg-background/80 backdrop-blur-sm"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-subtle">
      {/* Header */}
      <header className="sticky top-0 bg-background/80 backdrop-blur-lg border-b border-border z-40">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-2xl font-bold gradient-hero bg-clip-text text-transparent">
            VibeChat
          </h1>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowCreatePost(true)}
            >
              <PlusSquare className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              onClick={() => setShowHero(true)}
              className="text-sm"
            >
              About
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-screen">{renderView()}</main>

      {/* Navigation */}
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Create Post Dialog */}
      <CreatePostDialog
        open={showCreatePost}
        onOpenChange={setShowCreatePost}
        onPostCreated={handleRefreshFeed}
      />

      {/* AI Chat Assistant */}
      <AIChatAssistant />
    </div>
  );
};

export default Index;
