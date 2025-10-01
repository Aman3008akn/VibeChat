import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StoryViewer } from "./StoryViewer";
import { useAuth } from "@/hooks/useAuth";

interface Story {
  id: string;
  user_id: string;
  media_url: string;
  created_at: string;
  profiles: {
    username: string;
    avatar_url: string | null;
  };
}

export const StoriesBar = () => {
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStoryId, setSelectedStoryId] = useState<string | undefined>();
  const [showViewer, setShowViewer] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    const { data, error } = await supabase
      .from("stories")
      .select(
        `
        id,
        user_id,
        media_url,
        created_at,
        profiles:user_id (username, avatar_url)
      `
      )
      .gte("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false });

    if (data) {
      setStories(data as any);
    }
  };

  const handleStoryClick = (storyId: string) => {
    setSelectedStoryId(storyId);
    setShowViewer(true);
  };

  // Group stories by user
  const groupedStories = stories.reduce((acc, story) => {
    if (!acc[story.user_id]) {
      acc[story.user_id] = {
        user_id: story.user_id,
        username: story.profiles?.username || "User",
        avatar_url: story.profiles?.avatar_url,
        latest_story_id: story.id,
        isNew: true,
      };
    }
    return acc;
  }, {} as Record<string, any>);

  const storyUsers = Object.values(groupedStories);

  if (storyUsers.length === 0) return null;

  return (
    <>
      <div className="bg-card border-b border-border mb-6 py-4">
        <div className="flex gap-4 overflow-x-auto px-4 scrollbar-hide">
          {storyUsers.map((storyUser) => (
            <div
              key={storyUser.user_id}
              className="flex flex-col items-center gap-1 flex-shrink-0 cursor-pointer group"
              onClick={() => handleStoryClick(storyUser.latest_story_id)}
            >
              <div
                className={`relative p-0.5 rounded-full transition-all duration-300 group-hover:scale-105 ${
                  storyUser.isNew
                    ? "bg-gradient-to-tr from-primary via-secondary to-accent animate-pulse-soft"
                    : "bg-muted"
                }`}
              >
                <div className="bg-background p-0.5 rounded-full">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={storyUser.avatar_url || "/placeholder.svg"} alt={storyUser.username} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {storyUser.username[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
              <span className="text-xs text-center max-w-[70px] truncate">
                {storyUser.user_id === user?.id ? "Your Story" : storyUser.username}
              </span>
            </div>
          ))}
        </div>
      </div>

      <StoryViewer
        open={showViewer}
        onOpenChange={setShowViewer}
        initialStoryId={selectedStoryId}
      />
    </>
  );
};
