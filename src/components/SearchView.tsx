import { useState, useEffect } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Search, UserPlus, UserCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

interface UserProfile {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  isFollowing?: boolean;
}

export const SearchView = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      searchUsers();
    } else {
      setUsers([]);
    }
  }, [searchQuery]);

  const searchUsers = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Search for users by username
      const { data: profiles, error } = await supabase
        .from("profiles")
        .select("*")
        .ilike("username", `%${searchQuery}%`)
        .neq("id", user.id)
        .limit(20);

      if (error) throw error;

      // Check if current user is following these users
      if (profiles && profiles.length > 0) {
        const { data: followData } = await supabase
          .from("follows")
          .select("following_id")
          .eq("follower_id", user.id)
          .in("following_id", profiles.map(p => p.id));

        const followingIds = new Set(followData?.map(f => f.following_id) || []);
        
        const usersWithFollowStatus = profiles.map(profile => ({
          ...profile,
          isFollowing: followingIds.has(profile.id),
        }));

        setUsers(usersWithFollowStatus);
      } else {
        setUsers([]);
      }
    } catch (error: any) {
      console.error("Search error:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to search users",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (targetUserId: string) => {
    if (!user) return;

    try {
      const targetUser = users.find(u => u.id === targetUserId);
      
      if (targetUser?.isFollowing) {
        // Unfollow
        const { error } = await supabase
          .from("follows")
          .delete()
          .eq("follower_id", user.id)
          .eq("following_id", targetUserId);

        if (error) throw error;

        toast({
          title: "Unfollowed",
          description: `You unfollowed ${targetUser.username}`,
        });
      } else {
        // Follow
        const { error } = await supabase
          .from("follows")
          .insert({
            follower_id: user.id,
            following_id: targetUserId,
          });

        if (error) throw error;

        toast({
          title: "Success!",
          description: `You are now following ${targetUser?.username}`,
        });
      }

      // Update local state
      setUsers(users.map(u => 
        u.id === targetUserId ? { ...u, isFollowing: !u.isFollowing } : u
      ));
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  return (
    <div className="pb-20">
      <div className="container max-w-2xl mx-auto px-4 py-6">
        {/* Search Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-4">Search Users</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {loading && (
            <div className="text-center py-8">
              <div className="w-8 h-8 mx-auto rounded-full border-2 border-primary border-t-transparent animate-spin" />
              <p className="text-sm text-muted-foreground mt-2">Searching...</p>
            </div>
          )}

          {!loading && searchQuery.trim().length < 2 && (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto rounded-full gradient-primary flex items-center justify-center mb-4">
                <Search className="w-10 h-10 text-primary-foreground" />
              </div>
              <p className="text-lg font-semibold mb-2">Find Friends</p>
              <p className="text-muted-foreground">
                Search for users by their username to connect
              </p>
            </div>
          )}

          {!loading && searchQuery.trim().length >= 2 && users.length === 0 && (
            <div className="text-center py-12">
              <p className="text-lg font-semibold mb-2">No users found</p>
              <p className="text-muted-foreground">
                Try a different search term
              </p>
            </div>
          )}

          {users.map((profile) => (
            <div
              key={profile.id}
              className="flex items-center gap-4 p-4 rounded-lg bg-card border border-border hover:bg-accent/50 transition-colors"
            >
              <Avatar className="w-14 h-14 ring-2 ring-primary/20">
                <AvatarImage src={profile.avatar_url || "/placeholder.svg"} alt={profile.username} />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {profile.username[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{profile.username}</p>
                {profile.full_name && (
                  <p className="text-sm text-muted-foreground truncate">
                    {profile.full_name}
                  </p>
                )}
                {profile.bio && (
                  <p className="text-sm text-muted-foreground truncate mt-1">
                    {profile.bio}
                  </p>
                )}
              </div>

              <Button
                size="sm"
                variant={profile.isFollowing ? "outline" : "default"}
                onClick={() => handleFollow(profile.id)}
                className="shrink-0"
              >
                {profile.isFollowing ? (
                  <>
                    <UserCheck className="w-4 h-4 mr-2" />
                    Following
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Follow
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>

        {/* Suggested Users Section */}
        {!searchQuery && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold mb-4">Suggested for You</h2>
            <p className="text-sm text-muted-foreground text-center py-8">
              Start searching to find amazing people to connect with!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
