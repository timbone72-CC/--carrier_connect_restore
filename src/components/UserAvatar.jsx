import React from "react";
import { User } from "lucide-react";

export default function UserAvatar({ 
  user, 
  size = "md", 
  showStatus = false,
  status = "online",
  className = "" 
}) {
  const sizeClasses = {
    xs: "w-6 h-6 text-xs",
    sm: "w-8 h-8 text-sm",
    md: "w-10 h-10 text-base",
    lg: "w-12 h-12 text-lg",
    xl: "w-16 h-16 text-xl",
    "2xl": "w-20 h-20 text-2xl",
  };

  const statusColors = {
    online: "bg-green-500",
    offline: "bg-gray-400",
    busy: "bg-red-500",
    away: "bg-yellow-500",
  };

  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const sizeClass = sizeClasses[size] || sizeClasses.md;

  return (
    <div className={`relative inline-block ${className}`}>
      {user?.profile_image_url ? (
        <img
          src={user.profile_image_url}
          alt={user.full_name || user.email}
          className={`${sizeClass} rounded-full object-cover border-2 border-white shadow-sm`}
        />
      ) : (
        <div
          className={`${sizeClass} rounded-full flex items-center justify-center font-semibold border-2 border-white shadow-sm`}
          style={{
            backgroundColor: user?.email 
              ? `hsl(${(user.email.charCodeAt(0) * 137.5) % 360}, 65%, 50%)`
              : "#FFB703"
          }}
        >
          <span className="text-white">
            {getInitials(user?.full_name || user?.email)}
          </span>
        </div>
      )}
      
      {showStatus && (
        <span
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${statusColors[status]}`}
        />
      )}
    </div>
  );
}