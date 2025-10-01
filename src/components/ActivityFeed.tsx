import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Heart, MessageCircle, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";

interface Activity {
  id: string;
  type: "like" | "comment" | "follow";
  created_at: string;
  actor_profile: {
    username: string;
    avatar_url: string | null;
  };
  post?: {
    image_url: string;
  };
}

export const ActivityFeed = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchActivities();
      subscribeToActivities();
    }
  }, [user]);

  const fetchActivities = async () => {
    if (!user) return;

    // Fetch recent likes on user's posts
    const { data: likes } = await supabase
      .from("likes")
      .select(
        `
        id,
        created_at,
        user_id,
        profiles:user_id (username, avatar_url),
        posts!inner (user_id, image_url)
      `
      )
      .eq("posts.user_id", user.id)
      .neq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10);

    // Fetch recent comments
    const { data: comments } = await supabase
      .from("comments")
      .select(
        `
        id,
        created_at,
        user_id,
        profiles:user_id (username, avatar_url),
        posts!inner (user_id, image_url)
      `
      )
      .eq("posts.user_id", user.id)
      .neq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10);

    // Fetch new followers
    const { data: follows } = await supabase
      .from("follows")
      .select(
        `
        id,
        created_at,
        follower_id,
        profiles:follower_id (username, avatar_url)
      `
      )
      .eq("following_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10);

    // Combine and sort all activities
    const allActivities: Activity[] = [
      ...(likes?.map((like: any) => ({
        id: like.id,
        type: "like" as const,
        created_at: like.created_at,
        actor_profile: like.profiles,
        post: { image_url: like.posts.image_url },
      })) || []),
      ...(comments?.map((comment: any) => ({
        id: comment.id,
        type: "comment" as const,
        created_at: comment.created_at,
        actor_profile: comment.profiles,
        post: { image_url: comment.posts.image_url },
      })) || []),
      ...(follows?.map((follow: any) => ({
        id: follow.id,
        type: "follow" as const,
        created_at: follow.created_at,
        actor_profile: follow.profiles,
      })) || []),
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    setActivities(allActivities);
  };

  const subscribeToActivities = () => {
    if (!user) return;

    const channel = supabase
      .channel("activity-changes")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "likes",
        },
        () => fetchActivities()
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "comments",
        },
        () => fetchActivities()
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "follows",
        },
        () => fetchActivities()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "like":
        return <Heart className="w-5 h-5 text-red-500 fill-red-500" />;
      case "comment":
        return <MessageCircle className="w-5 h-5 text-blue-500" />;
      case "follow":
        return <UserPlus className="w-5 h-5 text-green-500" />;
    }
  };

  const getActivityText = (activity: Activity) => {
    switch (activity.type) {
      case "like":
        return "liked your post";
      case "comment":
        return "commented on your post";
      case "follow":
        return "started following you";
    }
  };

  if (activities.length === 0) {
    return (
      <div className="pb-20">
        <div className="container max-w-2xl mx-auto px-4 py-12">
          <div className="text-center">
            <div className="w-20 h-20 mx-auto rounded-full gradient-primary flex items-center justify-center mb-4">
              <Heart className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No Activity Yet</h2>
            <p className="text-muted-foreground">
              When people interact with your posts, you'll see it here!
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">Activity</h1>

        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center gap-4 p-4 rounded-lg bg-card border border-border hover:bg-accent/50 transition-colors animate-fade-in"
            >
              <div className="relative">
                <Avatar className="w-12 h-12">
                  <AvatarImage
                    src={activity.actor_profile?.avatar_url || "/placeholder.svg"}
                    alt={activity.actor_profile?.username}
                  />
                  <AvatarFallback className="bg-primary text-white">
                    {activity.actor_profile?.username?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-1">
                  {getActivityIcon(activity.type)}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-semibold">
                    {activity.actor_profile?.username}
                  </span>{" "}
                  <span className="text-muted-foreground">
                    {getActivityText(activity)}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(activity.created_at), {
                    addSuffix: true,
                  })}
                </p>
              </div>

              {activity.post && (
                <img
                  src={activity.post.image_url}
                  alt="Post"
                  className="w-12 h-12 rounded-lg object-cover"
                />
              )}

              {activity.type === "follow" && (
                <Button size="sm" variant="outline">
                  Follow Back
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
