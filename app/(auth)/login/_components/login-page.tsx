"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, Users, ClipboardList, HeartPulse, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AxiosError } from "axios";
import { useAuth } from "@/hooks/auth/use-auth";
import { useRouter } from "next/navigation";
import Routes from "@/common/routes";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { login, Verify2FA } = useAuth({ autoFetch: false });
  const [mfaRequired, setMfaRequired] = useState(false);
  const [preAuthToken, setPreAuthToken] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await login({ email, password }, {
        displayProgress: true,
        displaySuccess: true,
      });

      if (response.mfaRequired && response.preAuthToken) {
        setMfaRequired(true);
        setPreAuthToken(response.preAuthToken);
        setIsLoading(false);
        return;
      }

      // Redirect is handled by the auth provider
      router.push(Routes.Common.Home);
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      if (axiosError.response?.status === 401) {
        setError("Invalid email or password. Please try again.");
      } else if (axiosError.response?.data?.message) {
        setError(axiosError.response.data.message);
      } else if (axiosError.message) {
        setError(axiosError.message);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleMFAVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preAuthToken) return;

    setIsLoading(true);
    setError(null);

    try {
      await Verify2FA(preAuthToken, otpCode, {
        displayProgress: true,
        displaySuccess: true
      });
      router.push(Routes.Common.Home);
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      if (axiosError.response?.data?.message) {
        setError(axiosError.response.data.message);
      } else {
        setError("Invalid code. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8"
      >
        {/* Left Side - Brand/Info */}
        <div className="flex flex-col justify-center space-y-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl">
                <HeartPulse className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                Zorgcoördinatie
              </h1>
            </div>

            <h2 className="text-2xl font-semibold text-white">
              Efficiënte zorg begint bij <span className="text-purple-300">goede coördinatie</span>
            </h2>

            <div className="space-y-4">
              {[
                { icon: Users, text: "Overzicht van alle cliënten" },
                { icon: ClipboardList, text: "Eenvoudige registratie en intake" },
                { icon: HeartPulse, text: "Volledige zorgtraject monitoring" },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="flex items-center gap-3 text-slate-300"
                >
                  <item.icon className="h-5 w-5 text-purple-400" />
                  <span>{item.text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Decorative Elements */}
          <div className="relative h-64">
            <motion.div
              animate={{
                y: [0, -10, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute top-0 left-1/4 w-32 h-32 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-full blur-2xl"
            />
            <motion.div
              animate={{
                y: [0, 10, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5,
              }}
              className="absolute bottom-0 right-1/4 w-40 h-40 bg-gradient-to-r from-pink-600/20 to-purple-600/20 rounded-full blur-2xl"
            />
          </div>
        </div>

        {/* Right Side - Login Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center"
        >
          <Card className="w-full max-w-md bg-slate-900/50 backdrop-blur-sm border-slate-700 shadow-2xl">
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl font-bold text-white">
                Welkom Terug
              </CardTitle>
              <CardDescription className="text-slate-400">
                Log in om toegang te krijgen tot uw zorgomgeving
              </CardDescription>
            </CardHeader>

            <CardContent>
              {mfaRequired ? (
                <form onSubmit={handleMFAVerification} className="space-y-6">
                  {/* Error Message */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400"
                    >
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      <p className="text-sm">{error}</p>
                    </motion.div>
                  )}
                  <div className="space-y-4">
                    <div className="text-center space-y-2">
                      <div className="mx-auto w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
                        <Lock className="h-6 w-6 text-purple-400" />
                      </div>
                      <h3 className="text-lg font-medium text-white">Two-Factor Authentication</h3>
                      <p className="text-sm text-slate-400">Enter the 6-digit code from your authenticator app.</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="otp" className="text-slate-300">Authentication Code</Label>
                      <Input
                        id="otp"
                        type="text"
                        placeholder="123456"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 font-mono tracking-widest text-center text-lg"
                        maxLength={6}
                        autoFocus
                        required
                      />
                    </div>
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold h-12"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="h-5 w-5 border-2 border-white border-t-transparent rounded-full"
                        />
                      ) : (
                        "Verify"
                      )}
                    </Button>
                  </motion.div>
                  <Button type="button" variant="link" className="w-full text-slate-400" onClick={() => setMfaRequired(false)}>
                    Back to Login
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Error Message */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400"
                    >
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      <p className="text-sm">{error}</p>
                    </motion.div>
                  )}

                  <div className="space-y-4">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-2"
                    >
                      <Label htmlFor="email" className="text-slate-300">
                        E-mailadres
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="uw@email.nl"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                          required
                        />
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="space-y-2"
                    >
                      <Label htmlFor="password" className="text-slate-300">
                        Wachtwoord
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                          required
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 text-slate-500 hover:text-white"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </motion.div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="remember" className="border-slate-700 data-[state=checked]:bg-purple-600" />
                      <Label
                        htmlFor="remember"
                        className="text-sm text-slate-400 cursor-pointer"
                      >
                        Onthoud mij
                      </Label>
                    </div>
                    <Button
                      type="button"
                      variant="link"
                      className="text-purple-400 hover:text-purple-300 p-0"
                    >
                      Wachtwoord vergeten?
                    </Button>
                  </div>

                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold h-12"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="h-5 w-5 border-2 border-white border-t-transparent rounded-full"
                        />
                      ) : (
                        "Inloggen"
                      )}
                    </Button>
                  </motion.div>
                </form>
              )}
            </CardContent>

            <CardFooter className="flex flex-col space-y-4">
              <p className="text-center text-sm text-slate-500">
                Nog geen account?{" "}
                <Button
                  type="button"
                  variant="link"
                  className="text-purple-400 hover:text-purple-300 p-0"
                  onClick={() => router.push(Routes.Auth.Aanmelden)}
                >
                  Registreren
                </Button>
              </p>
              <p className="text-xs text-center text-slate-600">
                Door in te loggen, gaat u akkoord met onze{" "}
                <Button type="button" variant="link" className="text-slate-500 p-0 h-auto">
                  Algemene Voorwaarden
                </Button>{" "}
                en{" "}
                <Button type="button" variant="link" className="text-slate-500 p-0 h-auto">
                  Privacybeleid
                </Button>
              </p>
            </CardFooter>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}