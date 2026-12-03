import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { AlertBanner, PasswordInput } from "../components";
import { ActivePersona, useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

type PortalView =
  | "PATIENT_LOGIN"
  | "PATIENT_REGISTER"
  | "PATIENT_OTP"
  | "FORGOT_PASSWORD"
  | "NOT_A_PATIENT_HUB"
  | "DOCTOR_LOGIN"
  | "DOCTOR_REGISTER"
  | "WORKSPACE_LOGIN"
  | "WORKSPACE_REGISTER"
  | "DGHS_LOGIN";

export const LandingAndAuthPortal: React.FC = () => {
  const { loginWithToken } = useAuth();
  const [view, setView] = useState<PortalView>("PATIENT_LOGIN");
  const [error, setError] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (!error && !successMsg) return;
    const timer = setTimeout(() => {
      setError("");
      setSuccessMsg("");
    }, 4500);
    return () => clearTimeout(timer);
  }, [error, successMsg]);

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");

  // Patient Registration State
  const [patName, setPatName] = useState<string>("");
  const [patEmail, setPatEmail] = useState<string>("");
  const [patPhone, setPatPhone] = useState<string>("");
  const [patPassword, setPatPassword] = useState<string>("");
  const [patAccountType, setPatAccountType] = useState<
    "NORMAL" | "CHILD" | "OLD"
  >("NORMAL");
  const [patMaintainerId, setPatMaintainerId] = useState<string>("");
  const [patRelationshipLabel, setPatRelationshipLabel] = useState<string>("");
  const [maintainerCheckStatus, setMaintainerCheckStatus] = useState<
    "idle" | "checking" | "valid" | "invalid"
  >("idle");
  const [maintainerVerifiedInfo, setMaintainerVerifiedInfo] = useState<{
    uniqueId: string;
    name: string;
    maskedEmail: string;
  } | null>(null);
  const [maintainerError, setMaintainerError] = useState<string>("");

  // OTP Verification State
  const [otpIdentifier, setOtpIdentifier] = useState<string>("");
  const [otpUniqueId, setOtpUniqueId] = useState<string>("");
  const [otpTargetEmailMasked, setOtpTargetEmailMasked] = useState<string>("");
  const [otpSentToMaintainer, setOtpSentToMaintainer] =
    useState<boolean>(false);
  const [otpMaintainerSummary, setOtpMaintainerSummary] = useState<{
    name?: string;
    uniqueId?: string;
  } | null>(null);
  const [otpCode, setOtpCode] = useState<string>("");
  const [resendingOtp, setResendingOtp] = useState<boolean>(false);

  // Forgot / Reset Password State
  const [forgotStep, setForgotStep] = useState<"REQUEST" | "VERIFY">("REQUEST");
  const [forgotReturnView, setForgotReturnView] =
    useState<PortalView>("PATIENT_LOGIN");
  const [resetIdentifier, setResetIdentifier] = useState<string>("");
  const [resetMaskedEmail, setResetMaskedEmail] = useState<string>("");
  const [resetCode, setResetCode] = useState<string>("");
  const [resetNewPassword, setResetNewPassword] = useState<string>("");
  const [resendingReset, setResendingReset] = useState<boolean>(false);
  const forgotHeadingRef = useRef<HTMLHeadingElement | null>(null);

  // Doctor Registration State
  const [docName, setDocName] = useState<string>("");
  const [docEmail, setDocEmail] = useState<string>("");
  const [docPhone, setDocPhone] = useState<string>("");
  const [docPassword, setDocPassword] = useState<string>("");
  const [docLicense, setDocLicense] = useState<string>("");
  const [docNid, setDocNid] = useState<string>("");
  const [docSpecialty, setDocSpecialty] = useState<string>("Cardiology");
  const [docDegrees, setDocDegrees] = useState<string>("MBBS, FCPS");
  const [docArea, setDocArea] = useState<string>("Dhanmondi, Dhaka");
  const [docFee, setDocFee] = useState<string>("1200");

  // Hospital / Workspace Registration State
  const [wsName, setWsName] = useState<string>("");
  const [wsType, setWsType] = useState<string>("HOSPITAL");
  const [wsLicense, setWsLicense] = useState<string>("");
  const [wsAddress, setWsAddress] = useState<string>("");
  const [wsArea, setWsArea] = useState<string>("Dhaka");
  const [ownerName, setOwnerName] = useState<string>("");
  const [ownerEmail, setOwnerEmail] = useState<string>("");
  const [ownerPhone, setOwnerPhone] = useState<string>("");
  const [ownerNid, setOwnerNid] = useState<string>("");
  const [ownerPassword, setOwnerPassword] = useState<string>("");

  const switchView = (nextView: PortalView, pushHistory = true) => {
    setError("");
    setSuccessMsg("");
    setView(nextView);
    if (pushHistory && typeof window !== "undefined") {
      window.history.pushState(
        { umpAuthView: nextView },
        "",
        `#/auth/${nextView.toLowerCase()}`,
      );
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.history.replaceState(
      { umpAuthView: "PATIENT_LOGIN" },
      "",
      "#/auth/patient_login",
    );
    const handlePopState = (event: PopStateEvent) => {
      const nextView = event.state?.umpAuthView as PortalView | undefined;
      if (nextView) {
        setError("");
        setSuccessMsg("");
        setView(nextView);
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleLoginSubmit = async (
    e: React.FormEvent,
    preferredPersona: ActivePersona,
  ) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await apiRequest("/auth/login", {
        method: "POST",
        body: {
          identifier: loginIdentifier,
          password: loginPassword,
        },
      });
      loginWithToken(
        res.accessToken || res.token,
        res.user,
        preferredPersona,
        res.refreshToken,
      );
    } catch (err: any) {
      if (err.data?.requiresOtp) {
        setOtpIdentifier(
          err.data.uniqueId || err.data.email || loginIdentifier,
        );
        setOtpUniqueId(err.data.uniqueId || "");
        setOtpTargetEmailMasked(
          err.data.otpTargetEmailMasked || err.data.email || "",
        );
        setOtpSentToMaintainer(Boolean(err.data.sentToMaintainerEmail));
        setOtpMaintainerSummary(err.data.maintainerSummary || null);
        setOtpCode("");
        setView("PATIENT_OTP");
        setError(
          err.message ||
            "Please verify your account using the 6-digit code sent to your email.",
        );
      } else {
        setError(err.message || "Authentication failed.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemoLogin = async (
    identifier: string,
    password: string,
    persona: ActivePersona,
  ) => {
    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await apiRequest("/auth/login", {
        method: "POST",
        body: { identifier, password },
      });
      loginWithToken(
        res.accessToken || res.token,
        res.user,
        persona,
        res.refreshToken,
      );
    } catch (err: any) {
      setError(err.message || "Demo sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const validateMaintainerNow = async (
    rawIdentifier: string,
    accountTypeOverride?: "NORMAL" | "CHILD" | "OLD",
  ): Promise<{ valid: boolean; error?: string }> => {
    const activeType = accountTypeOverride ?? patAccountType;
    const clean = rawIdentifier.trim();
    if (!clean) {
      setMaintainerVerifiedInfo(null);
      if (activeType === "CHILD") {
        const msg =
          "A registered Standard adult Family Maintainer (Patient ID, email, or phone) is required for Child accounts.";
        setMaintainerCheckStatus("invalid");
        setMaintainerError(msg);
        return { valid: false, error: msg };
      }
      setMaintainerCheckStatus("idle");
      setMaintainerError("");
      return { valid: true };
    }

    setMaintainerCheckStatus("checking");
    setMaintainerError("");
    try {
      const res = await apiRequest("/auth/patient/validate-maintainer", {
        method: "POST",
        body: { identifier: clean },
      });
      setMaintainerCheckStatus("valid");
      setMaintainerVerifiedInfo(res.maintainer || null);
      setMaintainerError("");
      return { valid: true };
    } catch (err: any) {
      const msg =
        err.message ||
        "No registered Patient account found matching that Maintainer.";
      setMaintainerCheckStatus("invalid");
      setMaintainerVerifiedInfo(null);
      setMaintainerError(msg);
      return { valid: false, error: msg };
    }
  };

  const handlePatientRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const cleanEmail = patEmail.trim();
    const cleanPhone = patPhone.trim();
    const cleanMaintainer = patMaintainerId.trim();

    if (patAccountType === "CHILD" && !cleanMaintainer) {
      const msg =
        "Please assign an existing registered Standard adult Patient as the Family Maintainer for this Child account.";
      setMaintainerCheckStatus("invalid");
      setMaintainerError(msg);
      setError(msg);
      return;
    }

    if (patAccountType !== "NORMAL" && cleanMaintainer) {
      if (maintainerCheckStatus !== "valid") {
        const check = await validateMaintainerNow(cleanMaintainer);
        if (!check.valid) {
          if (check.error) setError(check.error);
          return;
        }
      }
    }

    if (
      patAccountType === "OLD" &&
      !cleanMaintainer &&
      (!cleanEmail || !cleanPhone)
    ) {
      setError(
        "Please provide both Email and Phone, or assign a verified Standard adult Family Maintainer for this Senior account.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest("/auth/patient/register", {
        method: "POST",
        body: {
          name: patName,
          email: cleanEmail || undefined,
          phone: cleanPhone || undefined,
          password: patPassword,
          accountType: patAccountType,
          maintainerIdentifier:
            patAccountType !== "NORMAL" && cleanMaintainer
              ? cleanMaintainer
              : undefined,
          relationshipLabel:
            patAccountType !== "NORMAL" ? patRelationshipLabel : undefined,
        },
      });
      setOtpIdentifier(res.uniqueId || res.email || "");
      setOtpUniqueId(res.uniqueId || "");
      setOtpTargetEmailMasked(res.otpTargetEmailMasked || res.email || "");
      setOtpSentToMaintainer(Boolean(res.sentToMaintainerEmail));
      setOtpMaintainerSummary(res.maintainerSummary || null);
      setOtpCode("");
      if (res.sentViaSmtp === false) {
        setError(
          res.message ||
            "Account created, but the verification email could not be sent right now. Please click Resend Code.",
        );
      } else {
        setSuccessMsg(
          res.message ||
            `Account created (${res.uniqueId}). Enter the 6-digit verification code sent to ${res.otpTargetEmailMasked || res.email}.`,
        );
      }
      setView("PATIENT_OTP");
    } catch (err: any) {
      setError(err.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await apiRequest("/auth/patient/verify-otp", {
        method: "POST",
        body: {
          identifier: otpIdentifier,
          otpCode,
        },
      });
      loginWithToken(
        res.accessToken || res.token,
        res.user,
        "PATIENT",
        res.refreshToken,
      );
    } catch (err: any) {
      setError(err.message || "OTP verification failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!otpIdentifier) return;
    setError("");
    setSuccessMsg("");
    setResendingOtp(true);
    try {
      const res = await apiRequest("/auth/patient/resend-otp", {
        method: "POST",
        body: { identifier: otpIdentifier },
      });
      if (res.otpTargetEmailMasked) {
        setOtpTargetEmailMasked(res.otpTargetEmailMasked);
      }
      if (typeof res.sentToMaintainerEmail === "boolean") {
        setOtpSentToMaintainer(res.sentToMaintainerEmail);
      }
      if (res.maintainerSummary) {
        setOtpMaintainerSummary(res.maintainerSummary);
      }
      setSuccessMsg(
        res.message ||
          `A new verification code has been sent to ${otpTargetEmailMasked || otpIdentifier}.`,
      );
    } catch (err: any) {
      setError(err.message || "Failed to resend verification code.");
    } finally {
      setResendingOtp(false);
    }
  };

  const openForgotPassword = (returnTo: PortalView) => {
    setForgotReturnView(returnTo);
    setForgotStep("REQUEST");
    setResetIdentifier(loginIdentifier);
    setResetMaskedEmail("");
    setResetCode("");
    setResetNewPassword("");
    switchView("FORGOT_PASSWORD");
  };

  useEffect(() => {
    if (view === "FORGOT_PASSWORD") {
      forgotHeadingRef.current?.focus();
    }
  }, [view, forgotStep]);

  const handleRequestPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = resetIdentifier.trim();
    if (!cleanId) return;
    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: { identifier: cleanId },
      });
      setResetMaskedEmail(res.maskedEmail || "");
      setResetCode("");
      setForgotStep("VERIFY");
      setSuccessMsg(
        res.message ||
          "If an account matches that identifier, a 6-digit password reset code has been sent to its registered email.",
      );
    } catch (err: any) {
      setError(err.message || "Unable to send password reset code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendPasswordReset = async () => {
    const cleanId = resetIdentifier.trim();
    if (!cleanId) return;
    setError("");
    setSuccessMsg("");
    setResendingReset(true);
    try {
      const res = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: { identifier: cleanId },
      });
      if (res.maskedEmail) setResetMaskedEmail(res.maskedEmail);
      setSuccessMsg(
        res.message ||
          "A fresh 6-digit password reset code has been sent to your registered email.",
      );
    } catch (err: any) {
      setError(err.message || "Failed to resend password reset code.");
    } finally {
      setResendingReset(false);
    }
  };

  const handleCompletePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await apiRequest("/auth/reset-password", {
        method: "POST",
        body: {
          identifier: resetIdentifier.trim(),
          resetCode: resetCode.trim(),
          newPassword: resetNewPassword,
        },
      });
      setLoginIdentifier(resetIdentifier.trim());
      setLoginPassword("");
      setResetCode("");
      setResetNewPassword("");
      setForgotStep("REQUEST");
      switchView(forgotReturnView);
      setSuccessMsg(
        res.message ||
          "Your password has been reset successfully. You can now sign in with your new password.",
      );
    } catch (err: any) {
      setError(err.message || "Password reset failed. Please check your code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDoctorRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await apiRequest("/auth/doctor/register", {
        method: "POST",
        body: {
          name: docName,
          email: docEmail,
          phone: docPhone,
          password: docPassword,
          doctorLicense: docLicense,
          nationalId: docNid,
          specialty: docSpecialty,
          degrees: docDegrees,
          area: docArea,
          defaultConsultationFee: Number(docFee) || 1000,
        },
      });
      loginWithToken(
        res.accessToken || res.token,
        res.user,
        "DOCTOR",
        res.refreshToken,
      );
    } catch (err: any) {
      setError(err.message || "Doctor registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWorkspaceRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await apiRequest("/auth/workspace/register", {
        method: "POST",
        body: {
          workspaceName: wsName,
          type: wsType,
          registrationLicense: wsLicense,
          address: wsAddress,
          area: wsArea,
          workspaceEmail: ownerEmail,
          workspacePhone: ownerPhone,
          ownerName,
          ownerEmail,
          ownerPhone,
          ownerNationalId: ownerNid,
          ownerPassword,
        },
      });
      loginWithToken(
        res.accessToken || res.token,
        res.user,
        "WORKSPACE",
        res.refreshToken,
      );
    } catch (err: any) {
      setError(err.message || "Hospital registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const isWideForm =
    view === "DOCTOR_REGISTER" || view === "WORKSPACE_REGISTER";

  const renderPasswordField = (
    id: string,
    label: string,
    value: string,
    onChange: (val: string) => void,
    autoComplete: "current-password" | "new-password",
  ) => (
    <PasswordInput
      id={id}
      label={label}
      value={value}
      onChange={onChange}
      autoComplete={autoComplete}
    />
  );

  return (
    <div className="min-h-screen min-h-dvh flex flex-col bg-paper-2 text-ink">
      {/* Compact Single-Row Header */}
      <header className="h-14 bg-paper border-b border-line px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded bg-brand-700 text-white flex items-center justify-center font-semibold text-base">
            C
          </div>
          <span className="font-semibold text-base text-ink">
            Centralized Health Platform
          </span>
        </div>

        <div>
          {view === "PATIENT_LOGIN" || view === "PATIENT_REGISTER" ? (
            <button
              type="button"
              onClick={() => switchView("NOT_A_PATIENT_HUB")}
              className="btn-secondary"
            >
              <span>Not a Patient?</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchView("PATIENT_LOGIN")}
              className="btn-secondary"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Patient Sign In</span>
            </button>
          )}
        </div>
      </header>

      {/* Centered Auth Workspace */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">
        <div
          className={`w-full ${isWideForm ? "max-w-xl" : "max-w-md"} space-y-4`}
        >
          <div className="bg-paper border border-line rounded-md surface-clip">
            {error && (
              <AlertBanner
                tone="danger"
                liveRole="alert"
                className="rounded-none border-x-0 border-t-0"
              >
                {error}
              </AlertBanner>
            )}
            {successMsg && (
              <AlertBanner
                tone="success"
                liveRole="status"
                className="rounded-none border-x-0 border-t-0"
              >
                {successMsg}
              </AlertBanner>
            )}

            {/* 1. PATIENT SIGN IN */}
            {view === "PATIENT_LOGIN" && (
              <div className="p-6 space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
                  <div>
                    <h1 className="text-xl font-semibold text-ink">
                      Patient Sign In
                    </h1>
                    <p className="text-sm text-mut mt-0.5">
                      Access your medical records, appointments, and family
                      accounts.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => handleLoginSubmit(e, "PATIENT")}
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="pat-login-id"
                      className="block text-sm font-medium text-ink-2 mb-1"
                    >
                      Email, Phone, or Patient ID
                    </label>
                    <input
                      id="pat-login-id"
                      name="identifier"
                      type="text"
                      required
                      autoComplete="username"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="patient@demo.bd or +8801711000001"
                      className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                    />
                  </div>

                  {renderPasswordField(
                    "pat-login-pass",
                    "Password",
                    loginPassword,
                    setLoginPassword,
                    "current-password",
                  )}

                  <div className="flex justify-end -mt-2">
                    <button
                      type="button"
                      onClick={() => openForgotPassword("PATIENT_LOGIN")}
                      className="text-xs font-medium text-brand-700 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-2"
                  >
                    {submitting ? "Signing in..." : "Sign In"}
                  </button>
                </form>

                <div className="pt-4 border-t border-line flex items-center justify-between text-sm">
                  <button
                    type="button"
                    onClick={() => switchView("PATIENT_REGISTER")}
                    className="font-medium text-brand-700 hover:underline"
                  >
                    Create Patient Account
                  </button>
                  <button
                    type="button"
                    onClick={() => switchView("NOT_A_PATIENT_HUB")}
                    className="font-medium text-ink-2 hover:text-ink"
                  >
                    Not a Patient?
                  </button>
                </div>
              </div>
            )}

            {/* 2. PATIENT REGISTRATION */}
            {view === "PATIENT_REGISTER" &&
              (() => {
                const isChildAccount = patAccountType === "CHILD";
                const isSeniorWithMaintainer =
                  patAccountType === "OLD" && Boolean(patMaintainerId.trim());
                const isContactOptional =
                  isChildAccount || isSeniorWithMaintainer;

                return (
                  <div className="p-6 space-y-5">
                    <div className="border-b border-line pb-4">
                      <h1 className="text-xl font-semibold text-ink">
                        Create Patient Account
                      </h1>
                      <p className="text-sm text-mut mt-0.5">
                        Register a Standard, Child, or Senior patient account
                        and verify via one-time code.
                      </p>
                    </div>

                    <form
                      onSubmit={handlePatientRegister}
                      className="space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="reg-name"
                          className="block text-sm font-medium text-ink-2 mb-1"
                        >
                          Full Name
                        </label>
                        <input
                          id="reg-name"
                          name="name"
                          type="text"
                          required
                          autoComplete="name"
                          value={patName}
                          onChange={(e) => setPatName(e.target.value)}
                          placeholder={
                            isChildAccount ? "Ayan Ahmed" : "Tanvir Ahmed"
                          }
                          className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                        />
                      </div>

                      <fieldset className="border border-line rounded-md p-3 bg-paper-2">
                        <legend className="text-xs font-medium text-mut px-1">
                          Account Category
                        </legend>
                        <div className="grid grid-cols-3 gap-2 mt-1">
                          {(["NORMAL", "CHILD", "OLD"] as const).map((t) => (
                            <label
                              key={t}
                              className={`flex items-center justify-center rounded border px-2.5 py-1.5 text-sm font-medium cursor-pointer ${
                                patAccountType === t
                                  ? "bg-brand-700 text-white border-brand-700"
                                  : "bg-paper text-ink-2 border-line"
                              }`}
                            >
                              <input
                                type="radio"
                                name="accountType"
                                value={t}
                                checked={patAccountType === t}
                                onChange={() => {
                                  setPatAccountType(t);
                                  setMaintainerError("");
                                  if (t === "NORMAL") {
                                    setPatMaintainerId("");
                                    setPatRelationshipLabel("");
                                    setMaintainerCheckStatus("idle");
                                    setMaintainerVerifiedInfo(null);
                                  }
                                }}
                                className="visually-hidden"
                              />
                              <span>
                                {t === "NORMAL"
                                  ? "Standard"
                                  : t === "CHILD"
                                    ? "Child"
                                    : "Senior"}
                              </span>
                            </label>
                          ))}
                        </div>

                        {patAccountType !== "NORMAL" && (
                          <div className="mt-3 pt-3 border-t border-line space-y-2.5">
                            <p className="text-xs text-ink-2 bg-paper border border-line rounded px-2.5 py-2">
                              {isChildAccount
                                ? "Child accounts do not require their own email or phone number. Link a registered Standard adult Family Maintainer below (Child and Senior accounts cannot act as maintainers) — the 6-digit verification code goes to the Maintainer’s email, and the child can sign in anytime using their generated Patient ID (PAT-...)."
                                : "Link an existing registered Standard adult Family Maintainer if a family member will help manage this Senior account (Child and Senior accounts cannot act as maintainers; email & phone become optional once a Maintainer is linked)."}
                            </p>

                            <div>
                              <label
                                htmlFor="reg-maintainer-id"
                                className="block text-xs font-medium text-ink-2 mb-1"
                              >
                                Family Maintainer (Patient ID, Email, or Phone)
                                {isChildAccount ? (
                                  <span className="text-accent-600"> *</span>
                                ) : (
                                  <span className="font-normal text-mut">
                                    {" "}
                                    (Optional)
                                  </span>
                                )}
                              </label>
                              <div className="flex gap-1.5">
                                <input
                                  id="reg-maintainer-id"
                                  name="maintainerIdentifier"
                                  type="text"
                                  required={isChildAccount}
                                  autoCorrect="off"
                                  autoCapitalize="none"
                                  spellCheck={false}
                                  aria-invalid={
                                    maintainerCheckStatus === "invalid"
                                  }
                                  value={patMaintainerId}
                                  onChange={(e) => {
                                    setPatMaintainerId(e.target.value);
                                    setMaintainerCheckStatus("idle");
                                    setMaintainerVerifiedInfo(null);
                                    setMaintainerError("");
                                  }}
                                  onBlur={() => {
                                    if (
                                      patMaintainerId.trim() ||
                                      isChildAccount
                                    ) {
                                      void validateMaintainerNow(
                                        patMaintainerId,
                                      );
                                    }
                                  }}
                                  placeholder="e.g. PAT-2026-100001 or patient@demo.bd"
                                  className="flex-1 rounded-md border border-line bg-paper px-3 py-1.5 text-sm text-ink"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    void validateMaintainerNow(patMaintainerId)
                                  }
                                  disabled={
                                    maintainerCheckStatus === "checking" ||
                                    !patMaintainerId.trim()
                                  }
                                  className="btn-secondary !py-1.5 !px-3 text-xs shrink-0"
                                >
                                  {maintainerCheckStatus === "checking"
                                    ? "Checking..."
                                    : "Verify"}
                                </button>
                              </div>

                              {maintainerCheckStatus === "valid" &&
                                maintainerVerifiedInfo && (
                                  <div
                                    role="status"
                                    className="mt-1.5 flex items-start gap-1.5 rounded border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs text-brand-800"
                                  >
                                    <CheckCircle2
                                      className="w-3.5 h-3.5 mt-0.5 shrink-0 text-brand-700"
                                      aria-hidden="true"
                                    />
                                    <span>
                                      Maintainer verified:{" "}
                                      <strong>
                                        {maintainerVerifiedInfo.name}
                                      </strong>{" "}
                                      (
                                      <span className="font-mono">
                                        {maintainerVerifiedInfo.uniqueId}
                                      </span>
                                      )
                                      {maintainerVerifiedInfo.maskedEmail
                                        ? ` · OTP email: ${maintainerVerifiedInfo.maskedEmail}`
                                        : ""}
                                    </span>
                                  </div>
                                )}

                              {maintainerCheckStatus === "invalid" &&
                                maintainerError && (
                                  <div
                                    role="alert"
                                    className="mt-1.5 flex items-start gap-1.5 rounded border border-accent-100 bg-accent-50 px-2.5 py-1.5 text-xs text-accent-700"
                                  >
                                    <AlertCircle
                                      className="w-3.5 h-3.5 mt-0.5 shrink-0 text-accent-600"
                                      aria-hidden="true"
                                    />
                                    <span>{maintainerError}</span>
                                  </div>
                                )}
                            </div>

                            <div>
                              <label
                                htmlFor="reg-relationship"
                                className="block text-xs font-medium text-ink-2 mb-1"
                              >
                                Relationship{" "}
                                <span className="font-normal text-mut">
                                  (Optional)
                                </span>
                              </label>
                              <input
                                id="reg-relationship"
                                type="text"
                                value={patRelationshipLabel}
                                onChange={(e) =>
                                  setPatRelationshipLabel(e.target.value)
                                }
                                placeholder={
                                  isChildAccount
                                    ? "e.g. Son, Daughter"
                                    : "e.g. Father, Mother, Senior Parent"
                                }
                                className="w-full rounded-md border border-line bg-paper px-3 py-1.5 text-sm text-ink"
                              />
                            </div>
                          </div>
                        )}
                      </fieldset>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="reg-email"
                            className="block text-sm font-medium text-ink-2 mb-1"
                          >
                            Email Address
                            {isContactOptional && (
                              <span className="text-xs font-normal text-mut">
                                {" "}
                                (Optional)
                              </span>
                            )}
                          </label>
                          <input
                            id="reg-email"
                            name="email"
                            type="email"
                            required={!isContactOptional}
                            autoComplete="email"
                            autoCorrect="off"
                            autoCapitalize="none"
                            value={patEmail}
                            onChange={(e) => setPatEmail(e.target.value)}
                            placeholder={
                              isChildAccount
                                ? "Optional — uses Maintainer email"
                                : "name@example.com"
                            }
                            className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="reg-phone"
                            className="block text-sm font-medium text-ink-2 mb-1"
                          >
                            Phone Number
                            {isContactOptional && (
                              <span className="text-xs font-normal text-mut">
                                {" "}
                                (Optional)
                              </span>
                            )}
                          </label>
                          <input
                            id="reg-phone"
                            name="phone"
                            type="tel"
                            required={!isContactOptional}
                            autoComplete="tel"
                            value={patPhone}
                            onChange={(e) => setPatPhone(e.target.value)}
                            placeholder={
                              isChildAccount
                                ? "Optional for Child"
                                : "+88017XXXXXXXX"
                            }
                            className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                          />
                        </div>
                      </div>

                      {renderPasswordField(
                        "reg-password",
                        "Password (minimum 6 characters)",
                        patPassword,
                        setPatPassword,
                        "new-password",
                      )}

                      <button
                        type="submit"
                        disabled={
                          submitting ||
                          maintainerCheckStatus === "checking" ||
                          (patAccountType !== "NORMAL" &&
                            maintainerCheckStatus === "invalid")
                        }
                        className="btn-primary w-full py-2"
                      >
                        {submitting
                          ? "Creating account..."
                          : isChildAccount && !patEmail.trim()
                            ? "Register Child & Send OTP to Maintainer"
                            : "Register & Send OTP"}
                      </button>
                    </form>

                    <div className="pt-4 border-t border-line text-sm">
                      <button
                        type="button"
                        onClick={() => switchView("PATIENT_LOGIN")}
                        className="font-medium text-brand-700 hover:underline"
                      >
                        Already have an account? Sign In
                      </button>
                    </div>
                  </div>
                );
              })()}

            {/* 3. OTP VERIFICATION */}
            {view === "PATIENT_OTP" && (
              <div className="p-6 space-y-5">
                <div className="border-b border-line pb-4">
                  <h1 className="text-xl font-semibold text-ink">
                    Verify One-Time Code
                  </h1>
                  {otpUniqueId && (
                    <div className="mt-2 rounded-md border border-brand-200 bg-brand-50 px-3 py-2">
                      <p className="text-sm font-mono font-semibold text-brand-800">
                        Patient ID: {otpUniqueId}
                      </p>
                      {otpSentToMaintainer && (
                        <p className="text-xs text-brand-700 mt-0.5">
                          Save this Patient ID — it can be used to sign in
                          without an email or phone number.
                        </p>
                      )}
                    </div>
                  )}
                  {(otpTargetEmailMasked || otpIdentifier) && (
                    <p className="text-sm text-mut mt-2">
                      {otpSentToMaintainer ? (
                        <>
                          Enter the 6-digit verification code sent to Family
                          Maintainer{" "}
                          {otpMaintainerSummary?.name && (
                            <span className="font-medium text-ink">
                              {otpMaintainerSummary.name}
                            </span>
                          )}{" "}
                          at{" "}
                          <span className="font-medium text-ink">
                            {otpTargetEmailMasked}
                          </span>
                          .
                        </>
                      ) : (
                        <>
                          Enter the 6-digit verification code sent to{" "}
                          <span className="font-medium text-ink">
                            {otpTargetEmailMasked || otpIdentifier}
                          </span>
                          .
                        </>
                      )}
                    </p>
                  )}
                </div>

                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div>
                    <label
                      htmlFor="otp-input"
                      className="block text-sm font-medium text-ink-2 mb-1"
                    >
                      6-Digit Verification Code
                    </label>
                    <input
                      id="otp-input"
                      name="otpCode"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="\d{6}"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full rounded-md border border-line bg-paper px-3 py-2.5 text-center font-mono text-xl font-semibold tracking-widest text-ink"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-2"
                  >
                    {submitting ? "Verifying..." : "Verify & Continue"}
                  </button>
                </form>

                <div className="pt-4 border-t border-line flex items-center justify-between gap-2 text-sm">
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resendingOtp || !otpIdentifier}
                    className="font-medium text-brand-700 hover:underline disabled:opacity-50"
                  >
                    {resendingOtp ? "Sending new code..." : "Resend Code"}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchView("PATIENT_LOGIN")}
                    className="text-mut hover:text-ink hover:underline"
                  >
                    Back to Sign In
                  </button>
                </div>
              </div>
            )}

            {/* 3b. FORGOT / RESET PASSWORD (2-STEP EMAIL CODE RECOVERY) */}
            {view === "FORGOT_PASSWORD" && (
              <div className="p-6 space-y-5">
                <div className="border-b border-line pb-4 space-y-3">
                  <nav aria-label="Password reset progress">
                    <ol className="flex items-center gap-2 text-xs">
                      <li
                        aria-current={
                          forgotStep === "REQUEST" ? "step" : undefined
                        }
                        className={`rounded-full px-2.5 py-0.5 font-medium ${
                          forgotStep === "REQUEST"
                            ? "bg-brand-700 text-white"
                            : "bg-brand-50 text-brand-800 border border-brand-200"
                        }`}
                      >
                        1. Request Code
                      </li>
                      <li aria-hidden="true" className="text-mut">
                        /
                      </li>
                      <li
                        aria-current={
                          forgotStep === "VERIFY" ? "step" : undefined
                        }
                        className={`rounded-full px-2.5 py-0.5 font-medium ${
                          forgotStep === "VERIFY"
                            ? "bg-brand-700 text-white"
                            : "bg-paper-2 text-mut border border-line"
                        }`}
                      >
                        2. Set New Password
                      </li>
                    </ol>
                  </nav>

                  <div>
                    <h1
                      ref={forgotHeadingRef}
                      tabIndex={-1}
                      className="text-xl font-semibold text-ink focus:outline-none"
                    >
                      {forgotStep === "REQUEST"
                        ? "Reset Your Password"
                        : "Enter Reset Code & New Password"}
                    </h1>
                    <p className="text-sm text-mut mt-0.5">
                      {forgotStep === "REQUEST"
                        ? "Works for Patient, Doctor, and Hospital Workspace accounts."
                        : resetMaskedEmail
                          ? `Enter the 6-digit code sent to ${resetMaskedEmail} and choose a new password.`
                          : "Enter the 6-digit code sent to your registered email and choose a new password."}
                    </p>
                  </div>
                </div>

                {forgotStep === "REQUEST" ? (
                  <form
                    onSubmit={handleRequestPasswordReset}
                    className="space-y-4"
                  >
                    <div>
                      <label
                        htmlFor="reset-identifier"
                        className="block text-sm font-medium text-ink-2 mb-1"
                      >
                        Email, Phone, or Patient / Doctor ID
                      </label>
                      <span id="reset-id-hint" className="field-hint">
                        We&apos;ll email a 6-digit verification code to the
                        email address registered on your account.
                      </span>
                      <input
                        id="reset-identifier"
                        name="identifier"
                        type="text"
                        required
                        autoComplete="username"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        aria-describedby="reset-id-hint"
                        value={resetIdentifier}
                        onChange={(e) => setResetIdentifier(e.target.value)}
                        placeholder="you@example.com or PAT-2026-100001"
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary w-full py-2"
                    >
                      {submitting ? "Sending Reset Code..." : "Send Reset Code"}
                    </button>
                  </form>
                ) : (
                  <form
                    onSubmit={handleCompletePasswordReset}
                    className="space-y-4"
                  >
                    <div className="rounded-md border border-line bg-paper-2 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-mut truncate">
                        Account:{" "}
                        <span className="font-medium text-ink">
                          {resetMaskedEmail || resetIdentifier}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setError("");
                          setSuccessMsg("");
                          setForgotStep("REQUEST");
                        }}
                        className="font-medium text-brand-700 hover:underline shrink-0"
                      >
                        Change
                      </button>
                    </div>

                    <div>
                      <label
                        htmlFor="reset-otp-code"
                        className="block text-sm font-medium text-ink-2 mb-1"
                      >
                        6-Digit Reset Code
                      </label>
                      <span id="reset-code-hint" className="field-hint">
                        Check your inbox (and spam folder). The code expires in
                        15 minutes.
                      </span>
                      <input
                        id="reset-otp-code"
                        name="resetCode"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="\d{6}"
                        maxLength={6}
                        enterKeyHint="next"
                        aria-describedby="reset-code-hint"
                        required
                        value={resetCode}
                        onChange={(e) =>
                          setResetCode(
                            e.target.value.replace(/\D/g, "").slice(0, 6),
                          )
                        }
                        placeholder="123456"
                        className="w-full rounded-md border border-line bg-paper px-3 py-2.5 text-center font-mono text-xl font-semibold tracking-widest text-ink"
                      />
                      <span className="error-msg">
                        Enter the 6-digit numeric reset code from your email.
                      </span>
                    </div>

                    <PasswordInput
                      id="reset-new-password"
                      name="newPassword"
                      label="New Password"
                      hint="Use at least 6 characters."
                      value={resetNewPassword}
                      onChange={setResetNewPassword}
                      autoComplete="new-password"
                      enterKeyHint="done"
                      minLength={6}
                      placeholder="Enter your new password"
                    />

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary w-full py-2"
                    >
                      {submitting ? "Resetting Password..." : "Reset Password"}
                    </button>
                  </form>
                )}

                <div className="pt-4 border-t border-line flex items-center justify-between gap-2 text-sm">
                  {forgotStep === "VERIFY" ? (
                    <button
                      type="button"
                      onClick={handleResendPasswordReset}
                      disabled={resendingReset || !resetIdentifier.trim()}
                      className="font-medium text-brand-700 hover:underline disabled:opacity-50"
                    >
                      {resendingReset ? "Sending new code..." : "Resend Code"}
                    </button>
                  ) : (
                    <span className="text-xs text-mut">
                      Remembered your password?
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => switchView(forgotReturnView)}
                    className="text-mut hover:text-ink hover:underline"
                  >
                    Back to Sign In
                  </button>
                </div>
              </div>
            )}

            {/* 4. NOT A PATIENT HUB */}
            {view === "NOT_A_PATIENT_HUB" && (
              <div className="p-6 space-y-4">
                <div className="border-b border-line pb-4">
                  <h1 className="text-xl font-semibold text-ink">
                    Provider & Governance Portals
                  </h1>
                  <p className="text-sm text-mut mt-0.5">
                    Select your institutional role to sign in or submit an
                    application.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="rounded-md border border-line p-4 bg-paper-2 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <Stethoscope className="w-4 h-4 text-brand-700" />
                      <h2 className="text-base font-semibold text-ink">
                        Doctor Portal
                      </h2>
                    </div>
                    <p className="text-sm text-mut">
                      Scan patient QR codes, issue prescriptions, and manage
                      hospital affiliations.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => switchView("DOCTOR_LOGIN")}
                        className="btn-primary flex-1"
                      >
                        Doctor Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => switchView("DOCTOR_REGISTER")}
                        className="btn-secondary flex-1"
                      >
                        Apply as Doctor
                      </button>
                    </div>
                  </div>

                  <div className="rounded-md border border-line p-4 bg-paper-2 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-brand-700" />
                      <h2 className="text-base font-semibold text-ink">
                        Hospital & Workspace Portal
                      </h2>
                    </div>
                    <p className="text-sm text-mut">
                      Manage appointments, laboratory reports, billing, staff
                      roles, and health packages.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => switchView("WORKSPACE_LOGIN")}
                        className="btn-primary flex-1"
                      >
                        Hospital Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => switchView("WORKSPACE_REGISTER")}
                        className="btn-secondary flex-1"
                      >
                        Register Facility
                      </button>
                    </div>
                  </div>

                  <div className="rounded-md border border-line p-4 bg-paper-2 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-brand-700" />
                      <div>
                        <h2 className="text-base font-semibold text-ink">
                          Central Registry (DGHS)
                        </h2>
                        <p className="text-xs text-mut">
                          National verification & oversight
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => switchView("DGHS_LOGIN")}
                      className="btn-secondary"
                    >
                      Registry Sign In
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 5. DOCTOR SIGN IN */}
            {view === "DOCTOR_LOGIN" && (
              <div className="p-6 space-y-5">
                <div className="border-b border-line pb-4">
                  <h1 className="text-xl font-semibold text-ink">
                    Doctor Sign In
                  </h1>
                  <p className="text-sm text-mut mt-0.5">
                    Sign in to your clinical portal. You can switch to your
                    Patient account anytime from the header.
                  </p>
                </div>

                <form
                  onSubmit={(e) => handleLoginSubmit(e, "DOCTOR")}
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="doc-login-id"
                      className="block text-sm font-medium text-ink-2 mb-1"
                    >
                      Email, Phone, or Doctor ID
                    </label>
                    <input
                      id="doc-login-id"
                      type="text"
                      required
                      autoComplete="username"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="dr.rahman@demo.bd"
                      className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                    />
                  </div>

                  {renderPasswordField(
                    "doc-login-pass",
                    "Password",
                    loginPassword,
                    setLoginPassword,
                    "current-password",
                  )}

                  <div className="flex justify-end -mt-2">
                    <button
                      type="button"
                      onClick={() => openForgotPassword("DOCTOR_LOGIN")}
                      className="text-xs font-medium text-brand-700 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-2"
                  >
                    {submitting ? "Signing in..." : "Sign In as Doctor"}
                  </button>
                </form>

                <div className="pt-4 border-t border-line flex items-center justify-between text-sm">
                  <button
                    type="button"
                    onClick={() => switchView("DOCTOR_REGISTER")}
                    className="font-medium text-brand-700 hover:underline"
                  >
                    Apply for Doctor Registration
                  </button>
                  <button
                    type="button"
                    onClick={() => switchView("NOT_A_PATIENT_HUB")}
                    className="text-mut hover:text-ink"
                  >
                    Back
                  </button>
                </div>
              </div>
            )}

            {/* 6. DOCTOR REGISTRATION */}
            {view === "DOCTOR_REGISTER" && (
              <div className="p-6 space-y-5">
                <div className="border-b border-line pb-4">
                  <h1 className="text-xl font-semibold text-ink">
                    Doctor Registration Application
                  </h1>
                  <p className="text-sm text-mut mt-0.5">
                    Automatically provisions your base Patient identity and
                    submits your BMDC license for Central Registry approval.
                  </p>
                </div>

                <form onSubmit={handleDoctorRegister} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={docName}
                        onChange={(e) => setDocName(e.target.value)}
                        placeholder="Dr. A. K. M. Fazlul Haque"
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        BMDC License Number
                      </label>
                      <input
                        type="text"
                        required
                        value={docLicense}
                        onChange={(e) => setDocLicense(e.target.value)}
                        placeholder="BMDC-A-48219"
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base font-mono text-ink"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={docEmail}
                        onChange={(e) => setDocEmail(e.target.value)}
                        placeholder="doctor@example.com"
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={docPhone}
                        onChange={(e) => setDocPhone(e.target.value)}
                        placeholder="+88017XXXXXXXX"
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        National ID (NID)
                      </label>
                      <input
                        type="text"
                        required
                        value={docNid}
                        onChange={(e) => setDocNid(e.target.value)}
                        placeholder="1985269481204"
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base font-mono text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        Specialty
                      </label>
                      <input
                        type="text"
                        required
                        value={docSpecialty}
                        onChange={(e) => setDocSpecialty(e.target.value)}
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        Degrees
                      </label>
                      <input
                        type="text"
                        value={docDegrees}
                        onChange={(e) => setDocDegrees(e.target.value)}
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        Primary Area
                      </label>
                      <input
                        type="text"
                        value={docArea}
                        onChange={(e) => setDocArea(e.target.value)}
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        Default Fee (Tk)
                      </label>
                      <input
                        type="number"
                        value={docFee}
                        onChange={(e) => setDocFee(e.target.value)}
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base font-mono text-ink"
                      />
                    </div>
                  </div>

                  {renderPasswordField(
                    "doc-reg-pass",
                    "Password",
                    docPassword,
                    setDocPassword,
                    "new-password",
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-2"
                  >
                    {submitting
                      ? "Submitting application..."
                      : "Submit Doctor Application"}
                  </button>
                </form>

                <div className="pt-3 border-t border-line flex justify-between text-sm">
                  <button
                    type="button"
                    onClick={() => switchView("DOCTOR_LOGIN")}
                    className="font-medium text-brand-700 hover:underline"
                  >
                    Already registered? Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => switchView("NOT_A_PATIENT_HUB")}
                    className="text-mut hover:text-ink"
                  >
                    Back
                  </button>
                </div>
              </div>
            )}

            {/* 7. WORKSPACE / HOSPITAL SIGN IN */}
            {view === "WORKSPACE_LOGIN" && (
              <div className="p-6 space-y-5">
                <div className="border-b border-line pb-4">
                  <h1 className="text-xl font-semibold text-ink">
                    Hospital & Workspace Sign In
                  </h1>
                  <p className="text-sm text-mut mt-0.5">
                    Sign in with your Owner, Admin, or Staff credentials.
                  </p>
                </div>

                <form
                  onSubmit={(e) => handleLoginSubmit(e, "WORKSPACE")}
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="ws-login-id"
                      className="block text-sm font-medium text-ink-2 mb-1"
                    >
                      Email, Phone, or Patient ID
                    </label>
                    <input
                      id="ws-login-id"
                      type="text"
                      required
                      autoComplete="username"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="owner.evercare@demo.bd"
                      className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                    />
                  </div>

                  {renderPasswordField(
                    "ws-login-pass",
                    "Password",
                    loginPassword,
                    setLoginPassword,
                    "current-password",
                  )}

                  <div className="flex justify-end -mt-2">
                    <button
                      type="button"
                      onClick={() => openForgotPassword("WORKSPACE_LOGIN")}
                      className="text-xs font-medium text-brand-700 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-2"
                  >
                    {submitting ? "Signing in..." : "Sign In to Workspace"}
                  </button>
                </form>

                <div className="pt-4 border-t border-line flex items-center justify-between text-sm">
                  <button
                    type="button"
                    onClick={() => switchView("WORKSPACE_REGISTER")}
                    className="font-medium text-brand-700 hover:underline"
                  >
                    Register New Facility
                  </button>
                  <button
                    type="button"
                    onClick={() => switchView("NOT_A_PATIENT_HUB")}
                    className="text-mut hover:text-ink"
                  >
                    Back
                  </button>
                </div>
              </div>
            )}

            {/* 8. WORKSPACE / HOSPITAL REGISTRATION */}
            {view === "WORKSPACE_REGISTER" && (
              <div className="p-6 space-y-5">
                <div className="border-b border-line pb-4">
                  <h1 className="text-xl font-semibold text-ink">
                    Register Hospital or Facility
                  </h1>
                  <p className="text-sm text-mut mt-0.5">
                    Assigns Single Primary Owner and submits facility license to
                    Central Registry.
                  </p>
                </div>

                <form
                  onSubmit={handleWorkspaceRegister}
                  className="space-y-3.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        Facility Name
                      </label>
                      <input
                        type="text"
                        required
                        value={wsName}
                        onChange={(e) => setWsName(e.target.value)}
                        placeholder="City Care Specialized Hospital"
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        Facility Type
                      </label>
                      <select
                        value={wsType}
                        onChange={(e) => setWsType(e.target.value)}
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                      >
                        <option value="HOSPITAL">Hospital</option>
                        <option value="CLINIC">Clinic</option>
                        <option value="DIAGNOSTIC_CENTER">
                          Diagnostic Center
                        </option>
                        <option value="CHAMBER">Doctor Chamber</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        DGHS Facility License
                      </label>
                      <input
                        type="text"
                        required
                        value={wsLicense}
                        onChange={(e) => setWsLicense(e.target.value)}
                        placeholder="DGHS-HOSP-2026-881"
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base font-mono text-ink"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">
                        Area / City
                      </label>
                      <input
                        type="text"
                        required
                        value={wsArea}
                        onChange={(e) => setWsArea(e.target.value)}
                        placeholder="Gulshan, Dhaka"
                        className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-ink-2 mb-1">
                      Street Address
                    </label>
                    <input
                      type="text"
                      required
                      value={wsAddress}
                      onChange={(e) => setWsAddress(e.target.value)}
                      placeholder="Plot 12, Road 45, Gulshan-2, Dhaka"
                      className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                    />
                  </div>

                  <div className="pt-2 border-t border-line">
                    <div className="text-xs font-semibold text-mut mb-2">
                      Primary Owner Identity (Base Patient Account)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-ink-2 mb-1">
                          Owner Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-ink-2 mb-1">
                          Owner National ID
                        </label>
                        <input
                          type="text"
                          required
                          value={ownerNid}
                          onChange={(e) => setOwnerNid(e.target.value)}
                          className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base font-mono text-ink"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                      <div>
                        <label className="block text-sm font-medium text-ink-2 mb-1">
                          Owner Email
                        </label>
                        <input
                          type="email"
                          required
                          value={ownerEmail}
                          onChange={(e) => setOwnerEmail(e.target.value)}
                          className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-ink-2 mb-1">
                          Owner Phone
                        </label>
                        <input
                          type="tel"
                          required
                          value={ownerPhone}
                          onChange={(e) => setOwnerPhone(e.target.value)}
                          className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                        />
                      </div>
                    </div>

                    <div className="mt-3">
                      {renderPasswordField(
                        "ws-owner-pass",
                        "Owner Password",
                        ownerPassword,
                        setOwnerPassword,
                        "new-password",
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-2"
                  >
                    {submitting
                      ? "Submitting application..."
                      : "Submit Facility Registration"}
                  </button>
                </form>

                <div className="pt-3 border-t border-line flex justify-between text-sm">
                  <button
                    type="button"
                    onClick={() => switchView("WORKSPACE_LOGIN")}
                    className="font-medium text-brand-700 hover:underline"
                  >
                    Already registered? Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => switchView("NOT_A_PATIENT_HUB")}
                    className="text-mut hover:text-ink"
                  >
                    Back
                  </button>
                </div>
              </div>
            )}

            {/* 9. CENTRAL REGISTRY (DGHS) SIGN IN */}
            {view === "DGHS_LOGIN" && (
              <div className="p-6 space-y-5">
                <div className="border-b border-line pb-4">
                  <h1 className="text-xl font-semibold text-ink">
                    Central Registry Sign In
                  </h1>
                  <p className="text-sm text-mut mt-0.5">
                    Directorate General of Health Services (DGHS) governance
                    access.
                  </p>
                </div>

                <form
                  onSubmit={(e) => handleLoginSubmit(e, "CENTRAL_REGISTRY")}
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="dghs-login-id"
                      className="block text-sm font-medium text-ink-2 mb-1"
                    >
                      Registry Email or Code
                    </label>
                    <input
                      id="dghs-login-id"
                      type="text"
                      required
                      autoComplete="username"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="dghs@gmail.com"
                      className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
                    />
                  </div>

                  {renderPasswordField(
                    "dghs-login-pass",
                    "Password",
                    loginPassword,
                    setLoginPassword,
                    "current-password",
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-2"
                  >
                    {submitting ? "Authenticating..." : "Sign In to Registry"}
                  </button>
                </form>

                <div className="pt-3 border-t border-line text-sm">
                  <button
                    type="button"
                    onClick={() => switchView("NOT_A_PATIENT_HUB")}
                    className="text-mut hover:text-ink"
                  >
                    ← Back to Provider Portals
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Collapsible Demo Account Switcher (Clean <details> disclosure) */}
          <details className="bg-paper border border-line rounded-md px-4 py-3 text-sm">
            <summary className="font-medium text-ink-2 cursor-pointer select-none">
              Demo Accounts (Quick Sign-In)
            </summary>
            <div className="mt-3 pt-3 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  handleQuickDemoLogin(
                    "patient@demo.bd",
                    "Demo@2026",
                    "PATIENT",
                  )
                }
                className="btn-secondary justify-start text-left"
              >
                Patient + Maintainer (Tanvir)
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickDemoLogin("child@demo.bd", "Demo@2026", "PATIENT")
                }
                className="btn-secondary justify-start text-left"
              >
                Child Account (Ayaan)
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickDemoLogin(
                    "dr.rahman@demo.bd",
                    "Demo@2026",
                    "DOCTOR",
                  )
                }
                className="btn-secondary justify-start text-left"
              >
                Doctor (Prof. Dr. Rahman)
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickDemoLogin(
                    "owner.evercare@demo.bd",
                    "Demo@2026",
                    "WORKSPACE",
                  )
                }
                className="btn-secondary justify-start text-left"
              >
                Hospital Owner (Evercare)
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickDemoLogin(
                    "admin.evercare@demo.bd",
                    "Demo@2026",
                    "WORKSPACE",
                  )
                }
                className="btn-secondary justify-start text-left"
              >
                Hospital Admin (Nafisa)
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickDemoLogin(
                    "staff.multi@demo.bd",
                    "Demo@2026",
                    "WORKSPACE",
                  )
                }
                className="btn-secondary justify-start text-left"
              >
                Multi-Role Staff (Reception + Billing)
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickDemoLogin(
                    "lab.evercare@demo.bd",
                    "Demo@2026",
                    "WORKSPACE",
                  )
                }
                className="btn-secondary justify-start text-left"
              >
                Lab Technician (Mehedi)
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickDemoLogin(
                    "dghs@gmail.com",
                    "12345678",
                    "CENTRAL_REGISTRY",
                  )
                }
                className="btn-secondary justify-start text-left"
              >
                Central Registry (DGHS)
              </button>
            </div>
          </details>
        </div>
      </main>
    </div>
  );
};
