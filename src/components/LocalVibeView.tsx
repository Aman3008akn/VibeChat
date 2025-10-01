import { MapPin, Sparkles } from "lucide-react";
import { PostCard } from "./PostCard";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Post {
  id: string;
  user_id: string;
  image_url: string;
  caption: string;
  location: string | null;
  created_at: string;
  profiles: {
    username: string;
    avatar_url: string | null;
  };
}

export const LocalVibeView = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLocalPosts();
  }, []);

  const fetchLocalPosts = async () => {
    try {
      // For now, fetch all posts with location
      const { data, error } = await supabase
        .from("posts")
        .select(`
          *,
          profiles:user_id (
            username,
            avatar_url
          )
        `)
        .not("location", "is", null)
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) throw error;
      setPosts(data as Post[]);
    } catch (error) {
      console.error("Error fetching local posts:", error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="pb-20">
      {/* Header */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-lg border-b border-border z-40 mb-6">
        <div className="container max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                <MapPin className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Local Vibe</h1>
                <p className="text-sm text-muted-foreground">
                  Discover nearby places & events
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              <Sparkles className="w-4 h-4 mr-2" />
              2.5 km
            </Button>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="container max-w-2xl mx-auto px-4 mb-6">
        <div className="bg-primary/10 border border-primary/20 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-sm mb-1">
                What's happening near you
              </h3>
              <p className="text-xs text-muted-foreground">
                See posts from people, businesses, and events within your
                selected radius. Tap the distance to adjust your range.
              </p>
            </div>
          </div>
        </div>
      </div>


      {/* Posts */}
      <div className="container max-w-2xl mx-auto px-4">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading local posts...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg font-semibold mb-2">No local posts yet</p>
            <p className="text-muted-foreground">Be the first to share what's happening in your area!</p>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              postId={post.id}
              userId={post.user_id}
              username={post.profiles?.username || "user"}
              avatar={post.profiles?.avatar_url || "/placeholder.svg"}
              image={post.image_url}
              caption={post.caption || ""}
              location={post.location || undefined}
              createdAt={post.created_at}
            />
          ))
        )}
      </div>
    </div>
  );
};
