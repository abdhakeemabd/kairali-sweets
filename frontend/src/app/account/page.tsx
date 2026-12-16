"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, LogOut, Mail, Package, ShieldCheck, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStore } from "@/context/store-context";
import {
  customerLogin,
  getMyOrders,
  registerUser,
  sendEmailOtp,
} from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatINR } from "@/lib/utils";

export default function AccountPage() {
  const { user, token, setAuthSession, logout, showToast } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Customer Sign In state
  const [loginMode, setLoginMode] = useState<"password" | "otp">("password");
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginOtp, setLoginOtp] = useState("");
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [loginDevOtp, setLoginDevOtp] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Customer Registration + Gmail OTP Verification state
  const [regStep, setRegStep] = useState<"details" | "verify">("details");
  const [regForm, setRegForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });
  const [regOtp, setRegOtp] = useState("");
  const [regDevOtp, setRegDevOtp] = useState<string | null>(null);
  const [regInfo, setRegInfo] = useState<string | null>(null);
  const [regLoading, setRegLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || user?.is_staff) return;
    setLoadingOrders(true);
    getMyOrders(token)
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }, [token, user?.is_staff]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoginLoading(true);
    try {
      const res = await customerLogin({
        identifier: loginIdentifier.trim(),
        password: loginPassword,
      });
      setAuthSession(res.access, res.user);
      showToast(`Welcome back, ${res.user.first_name || res.user.username}!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSendLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoginLoading(true);
    try {
      const res = await sendEmailOtp(loginIdentifier.trim(), "LOGIN");
      setLoginOtpSent(true);
      setLoginDevOtp(res.dev_otp || null);
      showToast("Verification code sent to your email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send OTP.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoginLoading(true);
    try {
      const res = await customerLogin({
        identifier: loginIdentifier.trim(),
        otp_code: loginOtp.trim(),
      });
      setAuthSession(res.access, res.user);
      showToast(`Welcome back, ${res.user.first_name || res.user.username}!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired OTP.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSendRegisterOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRegLoading(true);
    try {
      const res = await sendEmailOtp(regForm.email.trim(), "REGISTER");
      setRegStep("verify");
      setRegInfo(res.message);
      setRegDevOtp(res.dev_otp || null);
      showToast("OTP sent to your email!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send verification OTP.");
    } finally {
      setRegLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRegLoading(true);
    try {
      const res = await registerUser({
        email: regForm.email.trim(),
        password: regForm.password,
        first_name: regForm.first_name.trim(),
        last_name: regForm.last_name.trim(),
        otp_code: regOtp.trim(),
      });
      setAuthSession(res.access, res.user);
      showToast("Email verified & account created!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed.");
    } finally {
      setRegLoading(false);
    }
  };

  // Only regular customer accounts are shown in the customer profile view
  if (user && token && !user.is_staff) {
    return (
      <div className="bg-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-[#fafafa] p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c8963e] text-white font-serif text-xl font-bold">
                {(user.first_name || user.username)[0]?.toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-neutral-950">
                  {user.first_name ? `${user.first_name} ${user.last_name}` : user.username}
                </h1>
                <p className="text-sm text-neutral-600">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/track-order">Track Order</Link>
              </Button>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-neutral-950 flex items-center gap-2">
              <Package className="h-5 w-5 text-[#c8963e]" />
              Your Order History
            </h2>
            {loadingOrders ? (
              <p className="text-sm text-neutral-500">Loading orders...</p>
            ) : orders.length === 0 ? (
              <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-8 text-center space-y-3">
                <p className="text-sm text-neutral-600">
                  You haven’t placed any orders yet.
                </p>
                <Button asChild>
                  <Link href="/shop">Shop Halwa Boxes</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-xl border border-neutral-200 bg-white p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono font-bold text-neutral-950">
                          {ord.order_number}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {new Date(ord.created_at).toLocaleDateString("en-IN")} •{" "}
                          {ord.items.length} item(s)
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={ord.payment_status === "PAID" ? "default" : "gold"}>
                          {ord.payment_status}
                        </Badge>
                        <Badge variant="secondary">{ord.status}</Badge>
                        <span className="font-bold text-neutral-950">
                          {formatINR(ord.total_amount)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-neutral-200 bg-white p-7 shadow-sm space-y-6">
          <div className="text-center space-y-1.5">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-[#c8963e]">
              <User className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-neutral-950">Customer Account</h1>
            <p className="text-xs text-neutral-500">
              Sign in or verify your email with OTP to manage your orders.
            </p>
          </div>

          <Tabs
            defaultValue="login"
            onValueChange={() => {
              setError(null);
            }}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="register">Create Account</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-4 pt-3">
              <div className="flex rounded-lg border border-neutral-200 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode("password");
                    setError(null);
                  }}
                  className={`flex-1 rounded-md py-1.5 font-semibold cursor-pointer ${
                    loginMode === "password"
                      ? "bg-[#141414] text-white"
                      : "text-neutral-600"
                  }`}
                >
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode("otp");
                    setError(null);
                  }}
                  className={`flex-1 rounded-md py-1.5 font-semibold cursor-pointer ${
                    loginMode === "otp"
                      ? "bg-[#141414] text-white"
                      : "text-neutral-600"
                  }`}
                >
                  Gmail / Email OTP
                </button>
              </div>

              {loginMode === "password" ? (
                <form onSubmit={handlePasswordLogin} autoComplete="off" className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="cust-ident">Email or Username</Label>
                    <Input
                      id="cust-ident"
                      required
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="Enter email or username"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="cust-pass">Password</Label>
                    <Input
                      id="cust-pass"
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter password"
                    />
                  </div>
                  {error && <p className="text-xs text-destructive">{error}</p>}
                  <Button type="submit" className="w-full" disabled={loginLoading}>
                    {loginLoading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              ) : !loginOtpSent ? (
                <form onSubmit={handleSendLoginOtp} autoComplete="off" className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="cust-otp-email">Registered Email</Label>
                    <Input
                      id="cust-otp-email"
                      type="email"
                      required
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="Enter registered email address"
                    />
                  </div>
                  {error && <p className="text-xs text-destructive">{error}</p>}
                  <Button type="submit" className="w-full" disabled={loginLoading}>
                    <Mail className="h-4 w-4" />
                    {loginLoading ? "Sending OTP..." : "Send Login OTP"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyLoginOtp} className="space-y-3">
                  <p className="text-xs text-[#c8963e] font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    OTP sent to {loginIdentifier}
                  </p>
                  {loginDevOtp && (
                    <p className="rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                      Local Dev OTP (Gmail SMTP not set in .env):{" "}
                      <span className="font-mono font-bold">{loginDevOtp}</span>
                    </p>
                  )}
                  <div className="space-y-1">
                    <Label htmlFor="cust-login-otp">6-Digit OTP Code</Label>
                    <Input
                      id="cust-login-otp"
                      required
                      maxLength={6}
                      value={loginOtp}
                      onChange={(e) => setLoginOtp(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                    />
                  </div>
                  {error && <p className="text-xs text-destructive">{error}</p>}
                  <Button type="submit" className="w-full" disabled={loginLoading}>
                    {loginLoading ? "Verifying..." : "Verify & Sign In"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => setLoginOtpSent(false)}
                    className="w-full text-xs text-neutral-500 hover:underline cursor-pointer"
                  >
                    Change email or resend OTP
                  </button>
                </form>
              )}
            </TabsContent>

            <TabsContent value="register" className="space-y-3 pt-3">
              {regStep === "details" ? (
                <form onSubmit={handleSendRegisterOtp} autoComplete="off" className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      required
                      placeholder="Enter first name"
                      value={regForm.first_name}
                      onChange={(e) =>
                        setRegForm({ ...regForm, first_name: e.target.value })
                      }
                    />
                    <Input
                      placeholder="Enter last name"
                      value={regForm.last_name}
                      onChange={(e) =>
                        setRegForm({ ...regForm, last_name: e.target.value })
                      }
                    />
                  </div>
                  <Input
                    type="email"
                    required
                    placeholder="Enter email address"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  />
                  <Input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Enter password (minimum 6 characters)"
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  />
                  {error && <p className="text-xs text-destructive">{error}</p>}
                  <Button type="submit" className="w-full" disabled={regLoading}>
                    <Mail className="h-4 w-4" />
                    {regLoading ? "Sending Verification OTP..." : "Verify Email with OTP"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyAndRegister} className="space-y-3">
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-[#c8963e] space-y-1">
                    <p className="font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4" />
                      Verify Your Email
                    </p>
                    <p>{regInfo || `Enter the 6-digit OTP sent to ${regForm.email}.`}</p>
                  </div>

                  {regDevOtp && (
                    <p className="rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                      Local Dev OTP (Gmail SMTP not set in .env):{" "}
                      <span className="font-mono font-bold">{regDevOtp}</span>
                    </p>
                  )}

                  <div className="space-y-1">
                    <Label htmlFor="reg-otp-code">6-Digit Email OTP</Label>
                    <Input
                      id="reg-otp-code"
                      required
                      maxLength={6}
                      value={regOtp}
                      onChange={(e) => setRegOtp(e.target.value)}
                      placeholder="Enter 6-digit verification code"
                    />
                  </div>

                  {error && <p className="text-xs text-destructive">{error}</p>}

                  <Button type="submit" className="w-full" disabled={regLoading}>
                    {regLoading ? "Verifying & Creating..." : "Verify OTP & Create Account"}
                  </Button>

                  <div className="flex items-center justify-between text-xs text-neutral-500 pt-1">
                    <button
                      type="button"
                      onClick={() => setRegStep("details")}
                      className="hover:underline cursor-pointer"
                    >
                      Edit details
                    </button>
                    <button
                      type="button"
                      onClick={handleSendRegisterOtp}
                      className="text-[#c8963e] font-semibold hover:underline cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  </div>
                </form>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
