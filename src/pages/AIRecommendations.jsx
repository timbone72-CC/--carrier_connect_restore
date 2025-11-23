
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Sparkles,
  Briefcase,
  TrendingUp,
  Target,
  Loader2,
  MapPin,
  DollarSign,
  Star,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { toast } from "sonner";

export default function AIRecommendations() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [loadingScore, setLoadingScore] = useState(false);
  const [jobMatches, setJobMatches] = useState(null);
  const [scoreAnalysis, setScoreAnalysis] = useState(null);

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

  const getJobMatches = async () => {
    if (!driverProfile) {
      toast.error("Please complete your driver profile first");
      return;
    }
    
    setLoadingMatches(true);
    try {
      const response = await base44.functions.invoke('aiJobMatching', {
        driver_id: driverProfile.id
      });
      setJobMatches(response.data);
      toast.success('AI job matches generated!');
    } catch (error) {
      toast.error('Failed to generate matches: ' + (error.response?.data?.error || error.message));
      console.error(error);
    } finally {
      setLoadingMatches(false);
    }
  };

  const getScoreAnalysis = async () => {
    if (!driverProfile) {
      toast.error("Please complete your driver profile first");
      return;
    }
    
    setLoadingScore(true);
    try {
      const response = await base44.functions.invoke('aiDriverScoring', {
        driver_id: driverProfile.id
      });
      setScoreAnalysis(response.data);
      toast.success('Performance analysis complete!');
    } catch (error) {
      toast.error('Failed to analyze performance: ' + (error.response?.data?.error || error.message));
      console.error(error);
    } finally {
      setLoadingScore(false);
    }
  };

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          <Sparkles className="w-8 h-8 inline text-[#FFB703] mr-2" />
          AI-Powered Recommendations
        </h1>
        <p className="text-gray-600">Get personalized job matches and performance insights</p>
      </motion.div>

      {/* Action Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="shadow-lg border-none border-l-4 border-blue-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" />
              Smart Job Matching
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              Our AI analyzes your profile, experience, and preferences to find the best job matches for you.
            </p>
            <Button
              onClick={getJobMatches}
              disabled={loadingMatches || !driverProfile}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {loadingMatches ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Matches
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-none border-l-4 border-purple-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              Performance Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              Get AI-powered insights into your performance with personalized recommendations for improvement.
            </p>
            <Button
              onClick={getScoreAnalysis}
              disabled={loadingScore || !driverProfile}
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              {loadingScore ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Analyze Performance
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Job Matches Results */}
      {loadingMatches && <LoadingSkeleton type="job" count={3} />}
      
      {jobMatches && !loadingMatches && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#FFB703]" />
                Your Top Job Matches
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {jobMatches.recommendations?.slice(0, 5).map((match, index) => (
                  <motion.div
                    key={match.job_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 rounded-lg border hover:border-[#FFB703] transition-colors"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">{match.job?.title}</h3>
                          <Badge className="bg-[#FFB703] text-[#0D1B2A]">
                            {match.match_score}% Match
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {match.job?.origin_city} → {match.job?.destination_city}
                          </span>
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            ${match.job?.pay_rate} {match.job?.pay_type}
                          </span>
                        </div>
                        <Progress value={match.match_score} className="h-2 mb-3" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <p className="text-xs font-semibold text-green-700 mb-1">
                          <CheckCircle2 className="w-3 h-3 inline mr-1" />
                          Why this is a great match:
                        </p>
                        <ul className="text-sm text-gray-600 space-y-1 ml-4">
                          {match.reasons?.map((reason, i) => (
                            <li key={i} className="list-disc">{reason}</li>
                          ))}
                        </ul>
                      </div>
                      {match.concerns && match.concerns.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-yellow-700 mb-1">
                            <AlertCircle className="w-3 h-3 inline mr-1" />
                            Considerations:
                          </p>
                          <ul className="text-sm text-gray-600 space-y-1 ml-4">
                            {match.concerns.map((concern, i) => (
                              <li key={i} className="list-disc">{concern}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="mt-4">
                      <Link to={createPageUrl("JobDetails") + `?id=${match.job_id}`}>
                        <Button className="w-full bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]">
                          View Job Details
                        </Button>
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Performance Analysis Results */}
      {loadingScore && <LoadingSkeleton type="card" count={2} />}
      
      {scoreAnalysis && !loadingScore && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Trust Score */}
          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-[#FFB703]" />
                AI Trust Score Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-600">Current Score</p>
                  <p className="text-3xl font-bold text-gray-900">{scoreAnalysis.current_score}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">AI Recommended Score</p>
                  <p className="text-3xl font-bold text-[#FFB703]">{scoreAnalysis.updated_trust_score}</p>
                </div>
              </div>
              <Progress value={scoreAnalysis.updated_trust_score} className="h-3 mb-4" />
              
              <div className="grid md:grid-cols-2 gap-4 mt-6">
                <div>
                  <h4 className="font-semibold text-sm mb-2 text-green-700">Strengths</h4>
                  <ul className="space-y-1">
                    {scoreAnalysis.strengths?.map((strength, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-2 text-yellow-700">Growth Areas</h4>
                  <ul className="space-y-1">
                    {scoreAnalysis.improvement_areas?.map((area, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Category Scores */}
          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle>Performance Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(scoreAnalysis.category_scores || {}).map(([category, score]) => (
                  <div key={category}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium capitalize">{category}</span>
                      <span className="text-sm font-bold">{score}/5</span>
                    </div>
                    <Progress value={(score / 5) * 100} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Insights */}
          <Card className="shadow-lg border-none bg-gradient-to-r from-purple-50 to-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                AI Insights & Predictions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-gray-700">Performance Trend</p>
                <p className="text-gray-600">{scoreAnalysis.insights?.trend}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700">Future Prediction</p>
                <p className="text-gray-600">{scoreAnalysis.insights?.prediction}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700">AI Recommendation</p>
                <p className="text-gray-600">{scoreAnalysis.insights?.recommendation}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
