"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  Users,
  DollarSign,
  Activity,
  Shield,
  Zap,
  Clock,
  BarChart3
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const stats = [
  {
    title: "Total Revenue",
    value: "$45,231.89",
    change: "+20.1%",
    icon: DollarSign,
    color: "from-green-500 to-emerald-500",
    trend: "up"
  },
  {
    title: "Active Users",
    value: "2,350",
    change: "+18.5%",
    icon: Users,
    color: "from-blue-500 to-cyan-500",
    trend: "up"
  },
  {
    title: "Performance",
    value: "99.8%",
    change: "+2.3%",
    icon: Activity,
    color: "from-purple-500 to-pink-500",
    trend: "up"
  },
  {
    title: "Security Score",
    value: "A+",
    change: "Excellent",
    icon: Shield,
    color: "from-orange-500 to-red-500",
    trend: "neutral"
  },
];

export default function DashboardContent() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard Overview</h1>
          <p className="text-muted-foreground">Welcome back! Here's what's happening with your system.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="border-border text-foreground hover:bg-accent hover:text-accent-foreground">
            <Clock className="h-4 w-4 mr-2" />
            Last 30 days
          </Button>
          <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
            <Zap className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -5 }}
          >
            <Card className="bg-card backdrop-blur-sm border-border overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg bg-gradient-to-r ${stat.color}`}>
                    <stat.icon className="h-4 w-4 text-white" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="flex items-center text-xs mt-2">
                  <span className={`font-medium ${stat.trend === "up" ? "text-green-400" :
                    stat.trend === "down" ? "text-red-400" : "text-yellow-400"
                    }`}>
                    {stat.change}
                  </span>
                  <span className="text-muted-foreground ml-2">from last month</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Area */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <Card className="h-full bg-card backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Performance Overview</CardTitle>
              <CardDescription className="text-muted-foreground">
                Track your system performance metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 flex items-center justify-center border-2 border-dashed border-border rounded-lg">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Interactive chart would be here</p>
                  <p className="text-sm text-muted-foreground">Using Chart.js or Recharts</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="h-full bg-card backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Recent Activity</CardTitle>
              <CardDescription className="text-muted-foreground">
                Latest system events and updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { time: "10:42 AM", action: "Security audit completed", user: "System" },
                { time: "09:15 AM", action: "New user registered", user: "Alex Johnson" },
                { time: "Yesterday", action: "Database backup", user: "System" },
                { time: "Mar 12", action: "Performance optimization", user: "Admin" },
                { time: "Mar 11", action: "Security patch applied", user: "System" },
              ].map((activity, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="flex items-start gap-3 p-3 hover:bg-accent rounded-lg transition-colors"
                >
                  <div className="p-2 bg-muted rounded-lg">
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{activity.action}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-muted-foreground">{activity.user}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bottom Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <Card className="bg-card backdrop-blur-sm border-purple-500/30">
          <CardHeader>
            <CardTitle className="text-foreground">System Status</CardTitle>
            <CardDescription className="text-purple-300">
              All systems operational
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {["Web Server", "Database", "API", "Cache", "Storage"].map((service, index) => (
                <div key={service} className="flex items-center justify-between">
                  <span className="text-muted-foreground">{service}</span>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-sm text-green-400">Operational</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card backdrop-blur-sm border-blue-500/30">
          <CardHeader>
            <CardTitle className="text-foreground">Quick Actions</CardTitle>
            <CardDescription className="text-blue-300">
              Common tasks and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="border-border text-foreground hover:bg-accent hover:text-accent-foreground">
                New Project
              </Button>
              <Button variant="outline" className="border-border text-foreground hover:bg-accent hover:text-accent-foreground">
                Invite Team
              </Button>
              <Button variant="outline" className="border-border text-foreground hover:bg-accent hover:text-accent-foreground">
                Run Backup
              </Button>
              <Button variant="outline" className="border-border text-foreground hover:bg-accent hover:text-accent-foreground">
                View Logs
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}