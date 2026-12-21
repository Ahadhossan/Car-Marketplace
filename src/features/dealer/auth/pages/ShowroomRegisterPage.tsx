import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  Home,
} from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useLanguage } from "../../../../i18n/useLanguage";

const createShowroomRegisterSchema = (isBn: boolean) =>
  z
    .object({
      businessName: z
        .string()
        .trim()
        .min(
          3,
          isBn
            ? "প্রতিষ্ঠানের নাম কমপক্ষে ৩ অক্ষরের হতে হবে।"
            : "Business name must be at least 3 characters.",
        )
        .max(
          150,
          isBn ? "প্রতিষ্ঠানের নাম অনেক বড়।" : "Business name is too long.",
        ),

      email: z
        .string()
        .trim()
        .email(
          isBn
            ? "সঠিক ইমেইল ঠিকানা দিন।"
            : "Please enter a valid email address.",
        )
        .max(254),

      phone: z
        .string()
        .trim()
        .regex(
          /^01[3-9]\d{8}$/,
          isBn
            ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন।"
            : "Please enter a valid Bangladesh mobile number.",
        ),

      address: z
        .string()
        .trim()
        .min(
          5,
          isBn
            ? "ঠিকানা কমপক্ষে ৫ অক্ষরের হতে হবে।"
            : "Address must be at least 5 characters.",
        )
        .max(300),

      password: z
        .string()
        .min(
          8,
          isBn
            ? "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"
            : "Password must be at least 8 characters.",
        )
        .max(128),

      confirmPassword: z
        .string()
        .min(
          1,
          isBn ? "পাসওয়ার্ড নিশ্চিত করুন।" : "Please confirm your password.",
        ),

      terms: z
        .boolean()
        .refine(
          (value) => value,
          isBn
            ? "শর্তাবলিতে সম্মতি দিতে হবে।"
            : "You must accept the terms and conditions.",
        ),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: isBn ? "পাসওয়ার্ড মিলছে না।" : "Passwords do not match.",
      path: ["confirmPassword"],
    });

const ShowroomRegisterPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { language, t } = useLanguage();
  const isBn = language === "bn";

  const registerDealer = useDealerAuthStore((state) => state.registerDealer);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const schema = createShowroomRegisterSchema(isBn);

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      businessName: "",
      email: "",
      phone: "",
      address: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  const requestedFrom = (location.state as { from?: unknown } | null)?.from;

  const safeFrom =
    typeof requestedFrom === "string" &&
    requestedFrom.startsWith("/") &&
    !requestedFrom.startsWith("//")
      ? requestedFrom
      : undefined;

  const onSubmit = (data: FormValues) => {
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const result = registerDealer(
        {
          businessName: data.businessName,
          email: data.email,
          phone: data.phone,
          address: data.address,
          password: data.password,
          confirmPassword: data.confirmPassword,
        },
        "registered-showroom",
      );

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(
        isBn
          ? "শোরুম অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।"
          : "Showroom account created successfully.",
      );

      navigate("/showroom/login", {
        replace: true,
        state: {
          from: safeFrom,
          accountType: "registered-showroom",
          registeredEmail: data.email,
        },
      });
    } catch {
      toast.error(
        isBn
          ? "অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।"
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    `w-full rounded-xl border bg-background px-4 py-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:ring-2 ${
      hasError
        ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
        : "border-border focus:border-[var(--accent)] focus:ring-[var(--accent)]/15"
    }`;

  const errorClass = "mt-1.5 text-xs text-red-500";

  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl lg:grid-cols-2">
        {/* LEFT: SHOWROOM INFORMATION */}
        <div className="relative hidden min-h-[760px] overflow-hidden bg-neutral-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-35"
            style={{
              backgroundImage:
                "url(https://images.unsplash.com/photo-1562141961-b3d3c4a7b6d4?auto=format&fit=crop&w=1400&q=85)",
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/35 to-black/90" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)] text-black">
                <Store size={23} />
              </span>

              <span className="text-2xl font-bold tracking-tight">
                AutoNest
              </span>
            </Link>
          </div>

          <div className="relative z-10 max-w-md">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur">
              <Building2 size={15} />
              {isBn
                ? "রেজিস্টার্ড শোরুম পোর্টাল"
                : "Registered Showroom Portal"}
            </span>

            <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
              {isBn
                ? "আপনার শোরুমকে যুক্ত করুন AutoNest-এর সাথে"
                : "Bring Your Showroom to AutoNest"}
            </h1>

            <p className="mt-5 text-sm leading-7 text-white/75">
              {isBn
                ? "আপনার শোরুমের পরিচিতি তৈরি করুন এবং AutoNest-এর মাধ্যমে নতুন গাড়ির ইনভেন্টরি পরিচালনার সুযোগ নিন।"
                : "Create your showroom presence and manage your new vehicle inventory through the AutoNest marketplace."}
            </p>

            <div className="mt-8 space-y-4">
              {[
                isBn
                  ? "আপনার শোরুমের ব্যবসায়িক প্রোফাইল তৈরি করুন"
                  : "Create your showroom business profile",
                isBn
                  ? "নতুন গাড়ির ইনভেন্টরি পরিচালনা করুন"
                  : "Manage your new vehicle inventory",
                isBn
                  ? "অ্যাডমিন অনুমোদনের মাধ্যমে তালিকাভুক্ত হন"
                  : "Get listed after administration approval",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm text-white/90"
                >
                  <CheckCircle2
                    size={18}
                    className="shrink-0 text-[var(--accent)]"
                  />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-2 text-xs text-white/60">
            <ShieldCheck size={16} />
            {isBn
              ? "নিরাপদ শোরুম রেজিস্ট্রেশন"
              : "Secure showroom registration"}
          </div>
        </div>

        {/* RIGHT: REGISTRATION FORM */}
        <div className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <Link
                to="/"
                className="mb-7 inline-flex items-center gap-2 text-xl font-bold text-foreground lg:hidden"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-black">
                  <Store size={20} />
                </span>
                AutoNest
              </Link>

              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--accent)]/15 px-3 py-1.5 text-xs font-semibold text-foreground">
                <Building2 size={15} />
                {isBn ? "শোরুম অ্যাকাউন্ট" : "Showroom Account"}
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-foreground">
                {isBn ? "শোরুম রেজিস্ট্রেশন" : "Register Your Showroom"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {isBn
                  ? "আপনার শোরুমের প্রাথমিক তথ্য দিয়ে অ্যাকাউন্ট তৈরি করুন।"
                  : "Create your account with your showroom's basic information."}
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5"
              noValidate
            >
              {/* SHOWROOM NAME */}
              <div>
                <label
                  htmlFor="businessName"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  {isBn ? "শোরুমের নাম" : "Showroom Name"}
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <div className="relative">
                  <Building2
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    id="businessName"
                    type="text"
                    autoComplete="organization"
                    placeholder={
                      isBn
                        ? "আপনার শোরুমের নাম লিখুন"
                        : "Enter your showroom name"
                    }
                    {...register("businessName")}
                    className={`${inputClass(Boolean(errors.businessName))} pl-11`}
                  />
                </div>

                {errors.businessName && (
                  <p className={errorClass}>{errors.businessName.message}</p>
                )}
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  {t("auth.email")}
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder={
                      isBn
                        ? "আপনার ব্যবসায়িক ইমেইল"
                        : "Enter your business email"
                    }
                    {...register("email")}
                    className={`${inputClass(Boolean(errors.email))} pl-11`}
                  />
                </div>

                {errors.email && (
                  <p className={errorClass}>{errors.email.message}</p>
                )}
              </div>

              {/* PHONE */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  {t("auth.phone")}
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />

                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="01XXXXXXXXX"
                    {...register("phone")}
                    className={`${inputClass(Boolean(errors.phone))} pl-11`}
                  />
                </div>

                {errors.phone && (
                  <p className={errorClass}>{errors.phone.message}</p>
                )}
              </div>

              {/* ADDRESS */}
              <div>
                <label
                  htmlFor="address"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  {isBn ? "শোরুমের ঠিকানা" : "Showroom Address"}
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <div className="relative">
                  <MapPin
                    size={18}
                    className="absolute left-4 top-4 text-muted-foreground"
                  />

                  <textarea
                    id="address"
                    rows={3}
                    autoComplete="street-address"
                    placeholder={
                      isBn
                        ? "শোরুমের সম্পূর্ণ ঠিকানা লিখুন"
                        : "Enter your complete showroom address"
                    }
                    {...register("address")}
                    className={`${inputClass(Boolean(errors.address))} resize-none pl-11`}
                  />
                </div>

                {errors.address && (
                  <p className={errorClass}>{errors.address.message}</p>
                )}
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  {t("auth.password")}
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder={
                      isBn
                        ? "কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড"
                        : "Minimum 8 characters"
                    }
                    {...register("password")}
                    className={`${inputClass(Boolean(errors.password))} pl-11 pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={
                      showPassword
                        ? isBn
                          ? "পাসওয়ার্ড লুকান"
                          : "Hide password"
                        : isBn
                          ? "পাসওয়ার্ড দেখান"
                          : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.password && (
                  <p className={errorClass}>{errors.password.message}</p>
                )}
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  {t("auth.confirmPassword")}
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />

                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder={
                      isBn ? "পাসওয়ার্ড আবার লিখুন" : "Re-enter your password"
                    }
                    {...register("confirmPassword")}
                    className={`${inputClass(Boolean(errors.confirmPassword))} pl-11 pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((previous) => !previous)
                    }
                    aria-label={
                      showConfirmPassword
                        ? isBn
                          ? "পাসওয়ার্ড লুকান"
                          : "Hide password"
                        : isBn
                          ? "পাসওয়ার্ড দেখান"
                          : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className={errorClass}>{errors.confirmPassword.message}</p>
                )}
              </div>

              {/* TERMS */}
              <div>
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    {...register("terms")}
                    className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]"
                  />

                  <span className="text-sm leading-6 text-muted-foreground">
                    {isBn ? "আমি AutoNest-এর " : "I agree to AutoNest's "}

                    <Link
                      to="/terms"
                      target="_blank"
                      className="font-medium text-foreground underline underline-offset-4 hover:text-[var(--accent)]"
                    >
                      {isBn ? "শর্তাবলি" : "Terms and Conditions"}
                    </Link>

                    {isBn ? " মেনে নিচ্ছি।" : "."}
                  </span>
                </label>

                {errors.terms && (
                  <p className={errorClass}>{errors.terms.message}</p>
                )}
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-4 text-sm font-bold text-black transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? isBn
                    ? "অ্যাকাউন্ট তৈরি হচ্ছে..."
                    : "Creating account..."
                  : isBn
                    ? "শোরুম অ্যাকাউন্ট তৈরি করুন"
                    : "Create Showroom Account"}

                {!isSubmitting && (
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            {/* LOGIN LINK */}
            <p className="mt-7 text-center text-sm text-muted-foreground">
              {isBn
                ? "আগে থেকেই শোরুম অ্যাকাউন্ট আছে?"
                : "Already have a showroom account?"}{" "}
              <Link
                to="/showroom/login"
                className="font-semibold text-foreground underline underline-offset-4 hover:text-[var(--accent)]"
              >
                {isBn ? "লগইন করুন" : "Login"}
              </Link>
            </p>

            {/* AUTHORIZED DEALER LINK */}
            <div className="mt-5 border-t border-border pt-5 text-center">
              <p className="text-sm text-muted-foreground">
                {isBn
                  ? "আপনি কি Authorized Dealer?"
                  : "Are you an Authorized Dealer?"}
              </p>

              <Link
                to="/dealer/register"
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-foreground transition hover:text-[var(--accent)]"
              >
                {isBn
                  ? "Authorized Dealer হিসেবে রেজিস্টার করুন"
                  : "Register as an Authorized Dealer"}

                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="mt-7 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck size={15} />
              {isBn
                ? "আপনার তথ্য নিরাপদে সংরক্ষণ করা হবে।"
                : "Your information is handled securely."}
            </div>

            {/* BACK TO WEBSITE */}
            <div className="mt-7 border-t border-border pt-6">
              <Link
                to="/"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-border px-5 py-3.5 text-sm font-semibold text-muted-foreground transition hover:border-[var(--accent)] hover:bg-background hover:text-foreground"
              >
                <Home size={18} />
                {isBn ? "ওয়েবসাইটে ফিরে যান" : "Back to Website"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShowroomRegisterPage;
