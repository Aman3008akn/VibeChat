import { StoriesBar } from "./StoriesBar";
import { PostCard } from "./PostCard";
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

export const FeedView = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from("posts")
        .select(`
          *,
          profiles:user_id (
            username,
            avatar_url
          )
        `)
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) throw error;
      setPosts(data as Post[]);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="pb-20">
        <StoriesBar />
        <div className="container max-w-2xl mx-auto px-4">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading posts...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <StoriesBar />
      <div className="container max-w-2xl mx-auto px-4">
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg font-semibold mb-2">No posts yet</p>
            <p className="text-muted-foreground">Create your first post to get started!</p>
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
