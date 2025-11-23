import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const TableSkeleton = ({ rows = 5, columns = 5 }) => {
  return (
    <div className="space-y-2">
      {Array(rows).fill(0).map((_, i) => (
        <div key={i} className="flex gap-4">
          {Array(columns).fill(0).map((_, j) => (
            <div key={j} className="flex-1 h-12 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      ))}
    </div>
  );
};

export const CardSkeleton = ({ count = 3 }) => {
  return (
    <div className="grid md:grid-cols-3 gap-6">
      {Array(count).fill(0).map((_, i) => (
        <Card key={i} className="shadow-lg border-none">
          <CardHeader>
            <div className="h-6 bg-gray-200 rounded animate-pulse w-2/3" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="h-8 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export const ListSkeleton = ({ items = 5 }) => {
  return (
    <div className="space-y-4">
      {Array(items).fill(0).map((_, i) => (
        <Card key={i} className="shadow-lg border-none">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-5 bg-gray-200 rounded animate-pulse w-1/3" />
                <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3" />
                <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export const StatsSkeleton = () => {
  return (
    <div className="grid md:grid-cols-4 gap-6">
      {Array(4).fill(0).map((_, i) => (
        <Card key={i} className="shadow-lg border-none">
          <CardContent className="p-6">
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3" />
              <div className="h-8 bg-gray-200 rounded animate-pulse w-1/2" />
              <div className="h-3 bg-gray-200 rounded animate-pulse w-1/3" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export const JobCardSkeleton = ({ count = 3 }) => {
  return (
    <div className="space-y-4">
      {Array(count).fill(0).map((_, i) => (
        <Card key={i} className="shadow-lg border-none">
          <CardContent className="p-6">
            <div className="flex gap-4 mb-4">
              <div className="w-12 h-12 bg-gray-200 rounded-xl animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-6 bg-gray-200 rounded animate-pulse w-1/2" />
                <div className="h-4 bg-gray-200 rounded animate-pulse w-1/3" />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-3 mb-4">
              <div className="h-4 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="flex gap-2">
              <div className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-20 bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-24 bg-gray-200 rounded animate-pulse" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default function LoadingSkeleton({ type = "card", ...props }) {
  const skeletons = {
    card: CardSkeleton,
    table: TableSkeleton,
    list: ListSkeleton,
    stats: StatsSkeleton,
    job: JobCardSkeleton,
  };

  const SkeletonComponent = skeletons[type] || CardSkeleton;
  return <SkeletonComponent {...props} />;
}