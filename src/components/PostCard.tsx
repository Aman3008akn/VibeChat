import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal } from "lucide-react";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface PostCardProps {
  postId: string;
  userId: string;
  username: string;
  avatar: string;
  image: string;
  caption: string;
  location?: string;
  createdAt: string;
  onCommentClick?: () => void;
}

export const PostCard = ({
  postId,
  userId,
  username,
  avatar,
  image,
  caption,
  location,
  createdAt,
  onCommentClick,
}: PostCardProps) => {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [commentsCount, setCommentsCount] = useState(0);

  useEffect(() => {
    if (user) {
      checkIfLiked();
    }
    fetchLikesCount();
    fetchCommentsCount();
  }, [postId, user]);

  const checkIfLiked = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("likes")
      .select()
      .eq("post_id", postId)
      .eq("user_id", user.id)
      .single();
    setIsLiked(!!data);
  };

  const fetchLikesCount = async () => {
    const { count } = await supabase
      .from("likes")
      .select("*", { count: "exact", head: true })
      .eq("post_id", postId);
    setLikesCount(count || 0);
  };

  const fetchCommentsCount = async () => {
    const { count } = await supabase
      .from("comments")
      .select("*", { count: "exact", head: true })
      .eq("post_id", postId);
    setCommentsCount(count || 0);
  };

  const handleLike = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please sign in to like posts",
      });
      return;
    }

    try {
      if (isLiked) {
        await supabase.from("likes").delete().eq("post_id", postId).eq("user_id", user.id);
        setLikesCount((prev) => prev - 1);
      } else {
        await supabase.from("likes").insert({ post_id: postId, user_id: user.id });
        setLikesCount((prev) => prev + 1);
      }
      setIsLiked(!isLiked);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  return (
    <div className="bg-card rounded-xl overflow-hidden mb-6 shadow-md hover:shadow-lg transition-shadow duration-300">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 ring-2 ring-primary/20">
            <AvatarImage src={avatar} alt={username} />
            <AvatarFallback className="bg-primary text-primary-foreground">
              {username[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-foreground">{username}</p>
            {location && (
              <p className="text-xs text-muted-foreground">{location}</p>
            )}
          </div>
        </div>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="w-5 h-5" />
        </Button>
      </div>

      {/* Image */}
      <div className="relative aspect-square overflow-hidden">
        <img
          src={image}
          alt={caption}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      {/* Actions */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLike}
              className={`transition-all duration-300 ${
                isLiked ? "text-destructive scale-110" : ""
              }`}
            >
              <Heart
                className="w-6 h-6"
                fill={isLiked ? "currentColor" : "none"}
              />
            </Button>
            <Button variant="ghost" size="icon" onClick={onCommentClick}>
              <MessageCircle className="w-6 h-6" />
            </Button>
            <Button variant="ghost" size="icon">
              <Send className="w-6 h-6" />
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSaved(!isSaved)}
          >
            <Bookmark
              className="w-6 h-6"
              fill={isSaved ? "currentColor" : "none"}
            />
          </Button>
        </div>

        <div className="space-y-1">
          <p className="font-semibold text-sm">
            {likesCount.toLocaleString()} likes
          </p>
          <p className="text-sm">
            <span className="font-semibold mr-2">{username}</span>
            {caption}
          </p>
          {commentsCount > 0 && (
            <button 
              onClick={onCommentClick}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              View all {commentsCount} comments
            </button>
          )}
          <p className="text-xs text-muted-foreground uppercase tracking-wide">
            {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
          </p>
        </div>
      </div>
    </div>
  );
};
