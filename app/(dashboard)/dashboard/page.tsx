"use client";

import {
  CalendarDays,
  HandCoins,
  TrendingUp,
  Users,
} from "lucide-react";
import { DashboardHero } from "@/components/dashboard/hero";
import {
  AttendanceChart,
  DonationTypeChart,
  DonationsTrendChart,
  MemberGrowthChart,
  WeeklyAttendanceChart,
} from "@/components/dashboard/charts";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { GivingGoalCard } from "@/components/dashboard/giving-goal";
import { UpcomingServices } from "@/components/dashboard/upcoming-services";
import { StatCard } from "@/components/ui/stat-card";
import { ATTENDANCE_TRENDS, DONATION_TRENDS, MEMBER_GROWTH } from "@/lib/mock-data";

export default function DashboardPage() {
  const memberTrend = MEMBER_GROWTH.slice(-8).map((m) => ({ v: m.members }));
  const donationTrend = DONATION_TRENDS.slice(-8).map((m) => ({
    v: m.tithes + m.offerings + m.missions,
  }));
  const attendanceTrend = ATTENDANCE_TRENDS.slice(-8).map((m) => ({
    v: m.inPerson + m.online,
  }));
  const eventTrend = [
    { v: 2 },
    { v: 3 },
    { v: 4 },
    { v: 3 },
    { v: 5 },
    { v: 4 },
    { v: 6 },
    { v: 4 },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <DashboardHero />

      <div className="cs-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total members"
          value="2,418"
          delta={12.4}
          icon={Users}
          trend={memberTrend}
          accent="primary"
          hint="184 new this quarter"
        />
        <StatCard
          label="Total donations"
          value="$486,210"
          delta={8.7}
          icon={HandCoins}
          trend={donationTrend}
          accent="accent"
          hint="Year-to-date · all funds"
        />
        <StatCard
          label="Weekly attendance"
          value="1,485"
          delta={7.4}
          icon={TrendingUp}
          trend={attendanceTrend}
          trendType="bar"
          accent="info"
          hint="Last Sunday + online"
        />
        <StatCard
          label="Upcoming events"
          value="14"
          delta={-2.1}
          icon={CalendarDays}
          trend={eventTrend}
          trendType="bar"
          accent="rose"
          hint="Next 30 days"
        />
      </div>

      <div className="cs-fade-up" style={{ animationDelay: "180ms" }}>
        <GivingGoalCard />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DonationsTrendChart />
        </div>
        <DonationTypeChart />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <AttendanceChart />
        <MemberGrowthChart />
        <WeeklyAttendanceChart />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ActivityFeed />
        <UpcomingServices />
      </div>
    </div>
  );
}
