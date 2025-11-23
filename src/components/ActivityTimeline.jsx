import React from "react";
import { motion } from "framer-motion";
import { 
  Briefcase, 
  User, 
  CheckCircle2, 
  FileText, 
  AlertCircle,
  TrendingUp,
  UserPlus,
  Clock
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

const getActivityIcon = (type) => {
  const icons = {
    job_posted: Briefcase,
    application_received: FileText,
    driver_joined: UserPlus,
    compliance_alert: AlertCircle,
    review_added: TrendingUp,
    status_change: CheckCircle2,
    profile_updated: User,
  };
  return icons[type] || Clock;
};

const getActivityColor = (type) => {
  const colors = {
    job_posted: "bg-blue-100 text-blue-600",
    application_received: "bg-purple-100 text-purple-600",
    driver_joined: "bg-green-100 text-green-600",
    compliance_alert: "bg-red-100 text-red-600",
    review_added: "bg-orange-100 text-orange-600",
    status_change: "bg-teal-100 text-teal-600",
    profile_updated: "bg-gray-100 text-gray-600",
  };
  return colors[type] || "bg-gray-100 text-gray-600";
};

export default function ActivityTimeline({ activities = [], maxItems = 10 }) {
  const sortedActivities = [...activities]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, maxItems);

  if (sortedActivities.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p>No recent activity</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {sortedActivities.map((activity, index) => {
        const Icon = getActivityIcon(activity.type);
        const colorClass = getActivityColor(activity.type);
        
        return (
          <motion.div
            key={activity.id || index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex gap-4 items-start"
          >
            {/* Timeline line */}
            <div className="flex flex-col items-center">
              <div className={`p-2 rounded-full ${colorClass}`}>
                <Icon className="w-4 h-4" />
              </div>
              {index < sortedActivities.length - 1 && (
                <div className="w-0.5 h-full min-h-[40px] bg-gray-200 mt-2" />
              )}
            </div>

            {/* Activity content */}
            <div className="flex-1 pb-4">
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-semibold text-gray-900">{activity.title}</h4>
                <span className="text-xs text-gray-500">
                  {format(new Date(activity.timestamp), "MMM d, h:mm a")}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
              
              {activity.metadata && (
                <div className="flex flex-wrap gap-2">
                  {activity.metadata.tags?.map((tag, i) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {activity.metadata.user && (
                    <span className="text-xs text-gray-500">
                      by {activity.metadata.user}
                    </span>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}