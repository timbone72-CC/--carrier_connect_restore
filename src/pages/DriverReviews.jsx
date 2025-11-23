import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Star, MessageSquare, Award, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import UserAvatar from "../components/UserAvatar";
import { toast } from "sonner";
import { format } from "date-fns";

export default function DriverReviews() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    
    const drivers = await base44.entities.Driver.filter({ user_id: currentUser.id });
    if (drivers.length > 0) {
      setDriverProfile(drivers[0]);
    }
  };

  const { data: reviews = [] } = useQuery({
    queryKey: ["driver-reviews", driverProfile?.id],
    queryFn: () => driverProfile ? base44.entities.Review.filter({ driver_id: driverProfile.id }) : [],
    enabled: !!driverProfile,
  });

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const categoryAverages = reviews.length > 0 ? {
    professionalism: (reviews.reduce((sum, r) => sum + (r.categories?.professionalism || 0), 0) / reviews.length).toFixed(1),
    reliability: (reviews.reduce((sum, r) => sum + (r.categories?.reliability || 0), 0) / reviews.length).toFixed(1),
    safety: (reviews.reduce((sum, r) => sum + (r.categories?.safety || 0), 0) / reviews.length).toFixed(1),
    communication: (reviews.reduce((sum, r) => sum + (r.categories?.communication || 0), 0) / reviews.length).toFixed(1),
  } : null;

  const renderStars = (rating) => {
    return Array(5).fill(0).map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
      />
    ));
  };

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Reviews</h1>
        <p className="text-gray-600">See what fleet managers are saying about you</p>
      </motion.div>

      {/* Summary Stats */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="shadow-lg border-none">
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold text-gray-900 mb-2">{avgRating}</div>
            <div className="flex justify-center gap-1 mb-2">
              {renderStars(Math.round(avgRating))}
            </div>
            <p className="text-sm text-gray-600">{reviews.length} reviews</p>
          </CardContent>
        </Card>

        {categoryAverages && (
          <>
            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Award className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{categoryAverages.professionalism}</p>
                    <p className="text-xs text-gray-600">Professionalism</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{categoryAverages.reliability}</p>
                    <p className="text-xs text-gray-600">Reliability</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <MessageSquare className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{categoryAverages.communication}</p>
                    <p className="text-xs text-gray-600">Communication</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Reviews List */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#FFB703]" />
            All Reviews ({reviews.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {reviews.length > 0 ? (
            <div className="space-y-6">
              {reviews.map((review, index) => (
                <motion.div
                  key={review.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-gray-200 pb-6 last:border-b-0"
                >
                  <div className="flex gap-4 mb-4">
                    <UserAvatar user={{ email: review.reviewer_id }} size="md" />
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-gray-900">Fleet Manager</p>
                          <div className="flex gap-1 mt-1">
                            {renderStars(review.rating)}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">
                            {format(new Date(review.created_date), "MMM d, yyyy")}
                          </p>
                          {review.verified && (
                            <Badge className="mt-1 bg-green-100 text-green-800">
                              Verified
                            </Badge>
                          )}
                        </div>
                      </div>

                      {review.categories && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                          <div className="p-2 bg-gray-50 rounded">
                            <p className="text-xs text-gray-600">Professionalism</p>
                            <div className="flex gap-0.5 mt-1">
                              {renderStars(review.categories.professionalism || 0)}
                            </div>
                          </div>
                          <div className="p-2 bg-gray-50 rounded">
                            <p className="text-xs text-gray-600">Reliability</p>
                            <div className="flex gap-0.5 mt-1">
                              {renderStars(review.categories.reliability || 0)}
                            </div>
                          </div>
                          <div className="p-2 bg-gray-50 rounded">
                            <p className="text-xs text-gray-600">Safety</p>
                            <div className="flex gap-0.5 mt-1">
                              {renderStars(review.categories.safety || 0)}
                            </div>
                          </div>
                          <div className="p-2 bg-gray-50 rounded">
                            <p className="text-xs text-gray-600">Communication</p>
                            <div className="flex gap-0.5 mt-1">
                              {renderStars(review.categories.communication || 0)}
                            </div>
                          </div>
                        </div>
                      )}

                      {review.review_text && (
                        <p className="text-gray-700 leading-relaxed">{review.review_text}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No reviews yet</h3>
              <p className="text-sm">Complete jobs to start receiving reviews from fleet managers</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}