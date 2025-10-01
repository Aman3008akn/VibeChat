import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Settings, Grid, Bookmark, Tag, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { EditProfileDialog } from "./EditProfileDialog";

interface Post {
  id: string;
  image_url: string;
}

export const ProfileView = () => {
  const [activeTab, setActiveTab] = useState("posts");
  const [posts, setPosts] = useState<Post[]>([]);
  const [stats, setStats] = useState({ posts: 0, followers: 0, following: 0 });
  const [showEditProfile, setShowEditProfile] = useState(false);
  const { user, profile, signOut } = useAuth();

  useEffect(() => {
    if (user) {
      fetchUserPosts();
      fetchUserStats();
    }
  }, [user]);

  const fetchUserPosts = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("posts")
      .select("id, image_url")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setPosts(data || []);
  };

  const fetchUserStats = async () => {
    if (!user) return;
    
    const { count: postsCount } = await supabase
      .from("posts")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id);

    const { count: followersCount } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("following_id", user.id);

    const { count: followingCount } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("follower_id", user.id);

    setStats({
      posts: postsCount || 0,
      followers: followersCount || 0,
      following: followingCount || 0,
    });
  };

  const tabs = [
    { id: "posts", icon: Grid, label: "Posts" },
    { id: "saved", icon: Bookmark, label: "Saved" },
    { id: "tagged", icon: Tag, label: "Tagged" },
  ];

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold">{profile?.username || "user"}</h1>
          <Button variant="ghost" size="icon" onClick={signOut}>
            <LogOut className="w-5 h-5" />
          </Button>
        </div>

        {/* Profile Info */}
        <div className="flex items-center gap-6 mb-6">
          <Avatar className="w-24 h-24 ring-4 ring-primary/20">
            <AvatarImage src={profile?.avatar_url || "/placeholder.svg"} alt="Profile" />
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
              {profile?.username?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">{stats.posts}</p>
              <p className="text-sm text-muted-foreground">Posts</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.followers}</p>
              <p className="text-sm text-muted-foreground">Followers</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.following}</p>
              <p className="text-sm text-muted-foreground">Following</p>
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="mb-6 space-y-2">
          <p className="font-semibold">{profile?.full_name || "Your Display Name"}</p>
          <p className="text-sm text-muted-foreground">
            {profile?.bio || "Living life one vibe at a time ✨ | Creator | Explorer"}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mb-6">
          <Button variant="default" className="flex-1" onClick={() => setShowEditProfile(true)}>
            Edit Profile
          </Button>
          <Button variant="outline" className="flex-1">
            Share Profile
          </Button>
        </div>

        {/* Tabs */}
        <div className="border-t border-border">
          <div className="flex">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 border-t-2 transition-colors ${
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="container max-w-2xl mx-auto px-4">
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg font-semibold mb-2">No posts yet</p>
            <p className="text-muted-foreground">Share your first post!</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {posts.map((post) => (
              <div
                key={post.id}
                className="aspect-square bg-muted rounded-sm overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
              >
                <img
                  src={post.image_url}
                  alt="Post"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Profile Dialog */}
      <EditProfileDialog
        open={showEditProfile}
        onOpenChange={setShowEditProfile}
        onProfileUpdated={() => {
          // Refresh profile data after update
          if (user) {
            fetchUserPosts();
            fetchUserStats();
          }
        }}
      />
    </div>
  );
};
