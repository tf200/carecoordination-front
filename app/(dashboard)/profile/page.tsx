"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Phone,
  MapPin,
  Building,
  Calendar,
  Hash,
  Briefcase,
  User,
  Clock,
  Users,
  Lock,
  ShieldCheck,
  Smartphone,
  Check
} from "lucide-react";
import { useAuth } from "@/hooks/auth/use-auth";
import withAuth from "@/common/hocs/with-auth";

function ProfilePage() {
  const [showChangePassword, setShowChangePassword] = useState(false);
  // Default to user's status if available, else false
  const { user, isLoading, setupMFA, enableMFA, disableMFA } = useAuth({ autoFetch: true });
  const [is2FAEnabled, setIs2FAEnabled] = useState(user?.isTwoFactorEnabled || false);
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [passwordForDisable, setPasswordForDisable] = useState("");
  const [showDisableDialog, setShowDisableDialog] = useState(false);

  // Sync state with user data when it loads
  if (user?.isTwoFactorEnabled !== undefined && user.isTwoFactorEnabled !== is2FAEnabled) {
    setIs2FAEnabled(user.isTwoFactorEnabled);
  }

  const handleSetupMFA = async () => {
    try {
      const data = await setupMFA();
      if (data) {
        // The API returns otpAuthUrl, we can generate a QR code from it.
        // For this demo, let's assume we use a library or a simple QR API.
        // Using a public QR API for demonstration with the otpAuthUrl or secret.
        // If the backend returns a base64 image (as per previous type definition `qr_code_base64`), use that.
        // But the new API spec says otpAuthUrl and secret.
        // We'll use a QR server for now or the otpAuthUrl if it's a data URL.
        // Let's assume otpAuthUrl is the `otpauth://...` string.
        setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(data.otpAuthUrl)}`);
        setSecret(data.secret);
        setShow2FASetup(true);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleEnableMFA = async () => {
    try {
      const data = await enableMFA(verificationCode);
      if (data && data.backupCodes) {
        setBackupCodes(data.backupCodes);
        setIs2FAEnabled(true);
        setShow2FASetup(false); // Close setup, maybe show backup codes dialog
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDisableMFA = async () => {
    try {
      await disableMFA(passwordForDisable);
      setIs2FAEnabled(false);
      setShowDisableDialog(false);
      setPasswordForDisable("");
    } catch (error) {
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 flex items-center justify-center min-h-[50vh]">
        <div className="animate-pulse space-y-4 text-center">
          <div className="h-28 w-28 bg-muted rounded-full mx-auto" />
          <div className="h-8 w-48 bg-muted rounded mx-auto" />
          <div className="h-4 w-32 bg-muted rounded mx-auto" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto p-6 flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <h2 className="text-2xl font-bold">User not found</h2>
          <p className="text-muted-foreground">Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  const profileData = {
    ...user,
    roleName: user.role,
    locationName: "N/A", // Placeholder as API doesn't return this yet
    locationAddress: "N/A", // Placeholder
    locationPostalCode: "",
    contractHours: 0, // Placeholder
    contractType: "N/A", // Placeholder
    clientCount: 0, // Placeholder
  };

  return (
    <div className="container mx-auto p-6 space-y-8 max-w-5xl">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 p-8 rounded-3xl border border-blue-100 dark:border-blue-900/50 shadow-sm">
        <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
          <div className="flex items-center gap-6">
            <Avatar className="h-28 w-28 border-4 border-white dark:border-background shadow-xl ring-2 ring-blue-100 dark:ring-blue-900">
              <AvatarImage src="/api/placeholder/150/150" alt={profileData.firstName} />
              <AvatarFallback className="text-3xl bg-blue-600 text-white">
                {profileData.firstName?.[0]}{profileData.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <h1 className="text-4xl font-bold tracking-tight text-foreground">
                {profileData.firstName} {profileData.lastName}
              </h1>
              <div className="flex items-center gap-3">
                <Badge className="capitalize bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200 px-3 py-1 text-sm font-normal">
                  {profileData.roleName}
                </Badge>
                <span className="text-muted-foreground/40">•</span>
                <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  {profileData.email}
                </span>
              </div>
              <p className="text-xs text-muted-foreground/60 font-mono">
                ID: {profileData.id}
              </p>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Personal Information */}
            <Card className="overflow-hidden border-blue-100 dark:border-blue-900/50 shadow-sm hover:shadow-md transition-shadow gap-0 py-0">
              <CardHeader className="bg-blue-50/50 dark:bg-blue-900/10 border-b border-blue-100 dark:border-blue-900/50 pt-6 pb-4">
                <CardTitle className="flex items-center gap-3 text-lg">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 pt-6 pb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Full Name</Label>
                    <div className="font-medium text-foreground">{profileData.firstName} {profileData.lastName}</div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Date of Birth</Label>
                    <div className="font-medium flex items-center gap-2 text-foreground">
                      <Calendar className="h-4 w-4 text-blue-500" />
                      {profileData.dateOfBirth}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Gender</Label>
                    <div className="font-medium capitalize text-foreground">{profileData.gender}</div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">BSN</Label>
                    <div className="font-medium flex items-center gap-2 text-foreground">
                      <Hash className="h-4 w-4 text-blue-500" />
                      {profileData.bsn}
                    </div>
                  </div>
                </div>

                <Separator className="bg-blue-100 dark:bg-blue-900/50" />

                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Email Address</Label>
                    <div className="font-medium flex items-center gap-2 text-foreground">
                      <Mail className="h-4 w-4 text-blue-500" />
                      {profileData.email}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Phone Number</Label>
                    <div className="font-medium flex items-center gap-2 text-foreground">
                      <Phone className="h-4 w-4 text-blue-500" />
                      {profileData.phoneNumber}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              {/* Professional Details */}
              <Card className="overflow-hidden border-purple-100 dark:border-purple-900/50 shadow-sm hover:shadow-md transition-shadow gap-0 py-0">
                <CardHeader className="bg-purple-50/50 dark:bg-purple-900/10 border-b border-purple-100 dark:border-purple-900/50 pt-6 pb-4">
                  <CardTitle className="flex items-center gap-3 text-lg">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                      <Briefcase className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    Professional Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 pb-6">
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Contract Type</Label>
                    <div className="font-medium capitalize text-foreground">
                      {profileData.contractType?.replace('_', ' ')}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Contract Hours</Label>
                    <div className="font-medium flex items-center gap-2 text-foreground">
                      <Clock className="h-4 w-4 text-purple-500" />
                      {profileData.contractHours} hours/week
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Active Clients</Label>
                    <div className="font-medium flex items-center gap-2 text-foreground">
                      <Users className="h-4 w-4 text-purple-500" />
                      {profileData.clientCount} clients
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">User ID</Label>
                    <div className="font-medium text-xs font-mono text-muted-foreground truncate bg-muted/50 p-1.5 rounded-md border border-border/50" title={profileData.userId}>
                      {profileData.userId}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Location Details */}
              <Card className="overflow-hidden border-emerald-100 dark:border-emerald-900/50 shadow-sm hover:shadow-md transition-shadow gap-0 py-0">
                <CardHeader className="bg-emerald-50/50 dark:bg-emerald-900/10 border-b border-emerald-100 dark:border-emerald-900/50 pt-6 pb-4">
                  <CardTitle className="flex items-center gap-3 text-lg">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                      <MapPin className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    Location
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-6 pb-6">
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Primary Location</Label>
                    <div className="font-medium flex items-center gap-2 text-foreground">
                      <Building className="h-4 w-4 text-emerald-500" />
                      {profileData.locationName}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Address</Label>
                    <div className="font-medium text-foreground bg-emerald-50/30 dark:bg-emerald-900/10 p-3 rounded-lg border border-emerald-100/50 dark:border-emerald-900/30">
                      {profileData.locationAddress}<br />
                      {profileData.locationPostalCode}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6 w-full max-w-2xl mx-auto">
          {/* 2FA Section */}
          <Card className="w-full border-orange-100 dark:border-orange-900/30 overflow-hidden gap-0 py-0">
            <CardHeader className="bg-orange-50/30 dark:bg-orange-900/10 border-b border-orange-100 dark:border-orange-900/30 pt-6 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-orange-900 dark:text-orange-100">
                  <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/50">
                    <ShieldCheck className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  </div>
                  Two-Factor Authentication
                </CardTitle>
                <Badge variant={is2FAEnabled ? "default" : "secondary"} className={is2FAEnabled ? "bg-green-600 hover:bg-green-700" : ""}>
                  {is2FAEnabled ? "Enabled" : "Disabled"}
                </Badge>
              </div>
              <CardDescription>
                Secure your account with 2FA using an authenticator app.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6 pb-6">
              {/* Backup Codes Display */}
              {backupCodes.length > 0 && (
                <div className="p-4 border border-yellow-200 bg-yellow-50 rounded-lg dark:bg-yellow-900/10 dark:border-yellow-900/30 mb-6">
                  <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Backup Codes</h4>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-4">
                    Save these codes in a safe place. You can use them to access your account if you lose your authenticator device.
                  </p>
                  <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                    {backupCodes.map((code, i) => (
                      <div key={i} className="bg-white dark:bg-black/20 p-2 rounded border border-yellow-100 dark:border-yellow-900/20 text-center">
                        {code}
                      </div>
                    ))}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-4 w-full"
                    onClick={() => setBackupCodes([])}
                  >
                    I have saved them
                  </Button>
                </div>
              )}

              {!is2FAEnabled && !show2FASetup && (
                <div className="w-full flex items-center justify-between p-4 border rounded-lg bg-muted/20">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                      <Smartphone className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">Authenticator App</p>
                      <p className="text-sm text-muted-foreground">Use Google Authenticator or similar apps.</p>
                    </div>
                  </div>
                  <Button onClick={handleSetupMFA}>Setup</Button>
                </div>
              )}

              {show2FASetup && !is2FAEnabled && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="space-y-6 overflow-hidden"
                >
                  <div className="w-full flex flex-col md:flex-row gap-6 items-center md:items-start p-6 border rounded-xl bg-muted/10">
                    <div className="bg-white p-2 rounded-lg shadow-sm shrink-0">
                      {qrCodeUrl ? (
                        <img src={qrCodeUrl} alt="QR Code" className="h-32 w-32" />
                      ) : (
                        <div className="h-32 w-32 bg-gray-200 animate-pulse rounded" />
                      )}
                    </div>
                    <div className="space-y-4 flex-1 min-w-0">
                      <div>
                        <h4 className="font-medium mb-1">1. Scan QR Code</h4>
                        <p className="text-sm text-muted-foreground">
                          Open your authenticator app (like Google Authenticator) and scan this QR code.
                        </p>
                        {secret && <p className="text-xs text-muted-foreground mt-1 font-mono">Secret: {secret}</p>}
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">2. Enter Code</h4>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <Input
                            placeholder="123456"
                            className="font-mono tracking-widest w-full sm:w-[140px]"
                            maxLength={6}
                            value={verificationCode}
                            onChange={(e) => setVerificationCode(e.target.value)}
                          />
                          <Button onClick={handleEnableMFA} className="bg-orange-600 hover:bg-orange-700 text-white w-full sm:w-auto">
                            Verify & Enable
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" onClick={() => setShow2FASetup(false)} className="w-full text-muted-foreground">Cancel Setup</Button>
                </motion.div>
              )}

              {is2FAEnabled && (
                <div className="w-full flex items-center gap-3 text-green-600 bg-green-50 dark:bg-green-900/10 p-4 rounded-lg border border-green-100 dark:border-green-900/30">
                  <Check className="h-5 w-5" />
                  <span className="font-medium">Your account is secured with two-factor authentication.</span>
                  {showDisableDialog ? (
                    <div className="flex items-center gap-2 ml-auto">
                      <Input
                        type="password"
                        placeholder="Confirm Password"
                        className="h-8 w-32 md:w-48 text-sm bg-white dark:bg-black/20"
                        value={passwordForDisable}
                        onChange={(e) => setPasswordForDisable(e.target.value)}
                      />
                      <Button size="sm" variant="destructive" onClick={handleDisableMFA}>Confirm</Button>
                      <Button size="sm" variant="ghost" onClick={() => setShowDisableDialog(false)}>Cancel</Button>
                    </div>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => setShowDisableDialog(true)} className="ml-auto text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                      Disable
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Change Password Section */}
          <Card className="w-full overflow-hidden gap-0 py-0">
            <CardHeader className="border-b border-border pt-6 pb-4 bg-muted/10">
              <CardTitle className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Lock className="h-5 w-5 text-primary" />
                </div>
                Password
              </CardTitle>
              <CardDescription>
                Ensure your account is using a strong password.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6 pb-6">
              {!showChangePassword ? (
                <div className="w-full flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">Password</p>
                    <p className="text-sm text-muted-foreground">Last changed 3 months ago</p>
                  </div>
                  <Button variant="outline" onClick={() => setShowChangePassword(true)}>
                    Change Password
                  </Button>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="grid gap-4 p-6 border rounded-xl bg-muted/10">
                    <div className="grid gap-2">
                      <Label htmlFor="current-password">Current Password</Label>
                      <Input id="current-password" type="password" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <Input id="new-password" type="password" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="confirm-password">Confirm New Password</Label>
                      <Input id="confirm-password" type="password" />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => setShowChangePassword(false)}>Cancel</Button>
                    <Button onClick={() => setShowChangePassword(false)}>Update Password</Button>
                  </div>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
export default withAuth(ProfilePage);