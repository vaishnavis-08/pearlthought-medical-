"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";

// --- Types ---
type Step = "welcome" | "signup" | "login" | "otp" | "home" | "doctor-details" | "book-appointment" | "appointment-success";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  image: string;
  availability: "Available" | "Unavailable";
  experience: string;
  consultationTime: string;
  liked: boolean;
  qualifications: string;
  location: string;
  patients: string;
  rating: string;
  reviews: string;
  about: string;
  services: string[];
  workingDays: string;
}

interface TimeSlot {
  time: string;
  available: boolean;
}

interface AppointmentDate {
  id: number;
  full: string;
  dayName: string;
  dayNumber: number;
  iso: string;
}

// --- Mock Data ---
const MOCK_DOCTORS: Doctor[] = [
  {
    id: "1",
    name: "Dr. Ananya Sharma",
    specialty: "Cardiologist",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ananya",
    availability: "Available",
    experience: "12 Years",
    consultationTime: "10:00 AM - 05:00 PM",
    liked: false,
    qualifications: "MBBS, MD - Cardiology",
    location: "City Heart Hospital, Mumbai",
    patients: "2,500+",
    rating: "4.9",
    reviews: "1,200",
    about: "Dr. Ananya Sharma is a highly skilled cardiologist with over 12 years of experience in treating complex heart conditions. She is dedicated to providing personalized care and using the latest medical advancements to help her patients lead healthy lives.",
    services: ["Heart Consultation", "ECG / Echo", "Hypertension Management"],
    workingDays: "Mon - Sat",
  },
  {
    id: "2",
    name: "Dr. Vikram Sethi",
    specialty: "Dermatologist",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram",
    availability: "Available",
    experience: "8 Years",
    consultationTime: "11:30 AM - 04:00 PM",
    liked: true,
    qualifications: "MBBS, DVD",
    location: "Skin Care Clinic, Delhi",
    patients: "1,800+",
    rating: "4.7",
    reviews: "950",
    about: "Dr. Vikram Sethi specializes in clinical and cosmetic dermatology. He has 8 years of experience in treating various skin, hair, and nail disorders, focusing on patient comfort and effective treatment plans.",
    services: ["Skin Consultation", "Acne Treatment", "Laser Therapy"],
    workingDays: "Mon, Wed, Fri",
  },
  {
    id: "3",
    name: "Dr. Sarah Khan",
    specialty: "Pediatrician",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    availability: "Available",
    experience: "15 Years",
    consultationTime: "09:00 AM - 02:00 PM",
    liked: false,
    qualifications: "MBBS, DCH",
    location: "Kiddie Care Center, Bangalore",
    patients: "5,000+",
    rating: "4.8",
    reviews: "2,100",
    about: "Dr. Sarah Khan is a compassionate pediatrician with 15 years of experience in child healthcare. She provides comprehensive care for infants, children, and adolescents, ensuring their physical and mental well-being.",
    services: ["Childhood Immunization", "Growth Monitoring", "Newborn Care"],
    workingDays: "Tue - Sun",
  },
  {
    id: "4",
    name: "Dr. Rajesh Gupta",
    specialty: "Neurologist",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh",
    availability: "Unavailable",
    experience: "20 Years",
    consultationTime: "02:00 PM - 07:00 PM",
    liked: false,
    qualifications: "MBBS, DM - Neurology",
    location: "Brain & Spine Multispecialty, Chennai",
    patients: "4,200+",
    rating: "4.6",
    reviews: "1,500",
    about: "Dr. Rajesh Gupta is a veteran neurologist with 20 years of experience. He is known for his expertise in diagnosing and treating various neurological disorders, including stroke, epilepsy, and migraines.",
    services: ["Neurological Consultation", "EEG Analysis", "Parkinson's Management"],
    workingDays: "Mon - Fri",
  },
];

const MORNING_SLOTS: TimeSlot[] = [
  { time: "09:00 AM", available: true },
  { time: "09:30 AM", available: false },
  { time: "10:00 AM", available: true },
  { time: "10:30 AM", available: true },
  { time: "11:00 AM", available: true },
];

const AFTERNOON_SLOTS: TimeSlot[] = [
  { time: "02:00 PM", available: true },
  { time: "02:30 PM", available: true },
  { time: "03:00 PM", available: false },
  { time: "03:30 PM", available: true },
  { time: "04:00 PM", available: true },
];

const EVENING_SLOTS: TimeSlot[] = [
  { time: "05:00 PM", available: true },
  { time: "05:30 PM", available: true },
  { time: "06:00 PM", available: true },
  { time: "06:30 PM", available: false },
  { time: "07:00 PM", available: true },
];

// Helper to generate next 14 days
const generateDates = (): AppointmentDate[] => {
  const dates: AppointmentDate[] = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push({
      id: i,
      full: date.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }),
      dayName: date.toLocaleDateString("en-US", { weekday: "short" }),
      dayNumber: date.getDate(),
      iso: date.toISOString().split("T")[0],
    });
  }
  return dates;
};

// --- Animations ---
const fadeInUp: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: { duration: 0.4 }
  }
};

const slideIn: Variants = {
  initial: { opacity: 0, x: 20 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease: "easeOut" }
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: { duration: 0.4 }
  }
};

const staggerContainer: Variants = {
  animate: { transition: { staggerChildren: 0.1 } }
};

export default function LoginPage() {
  const [step, setStep] = useState<Step>("welcome");
  const [mobileNumber, setMobileNumber] = useState("");
  const [fullNameInput, setFullNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginIdentifier, setLoginIdentifier] = useState(""); // Email or Mobile
  const [loginMode, setLoginMode] = useState<"otp" | "password">("otp");
  const [userName, setUserName] = useState("V. Sharma");
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [showOtpNotification, setShowOtpNotification] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timer, setTimer] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);

  // Derived Validation
  let validationError: string | null = null;
  let isFormValid = false;

  if (step === "login") {
    if (loginMode === "otp") {
      isFormValid = /^\d{10}$/.test(mobileNumber);
      if (mobileNumber.length > 0 && mobileNumber.length < 10) {
        validationError = "Please enter a valid 10-digit mobile number";
      }
    } else {
      const isIdentifierValid = loginIdentifier.length >= 3;
      const isPasswordValid = passwordInput.length >= 6;
      isFormValid = isIdentifierValid && isPasswordValid;
      if (loginIdentifier.length > 0 && loginIdentifier.length < 3) {
        validationError = "Please enter a valid email or mobile";
      } else if (passwordInput.length > 0 && passwordInput.length < 6) {
        validationError = "Password must be at least 6 characters";
      }
    }
  } else if (step === "signup") {
    const isMobileValid = /^\d{10}$/.test(mobileNumber);
    const isNameValid = fullNameInput.trim().length >= 3;
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput);
    const isPasswordValid = passwordInput.length >= 6;
    isFormValid = isMobileValid && isNameValid && isEmailValid && isPasswordValid;

    if (fullNameInput.length > 0 && fullNameInput.length < 3) {
      validationError = "Name must be at least 3 characters";
    } else if (emailInput.length > 0 && !isEmailValid) {
      validationError = "Please enter a valid email address";
    } else if (mobileNumber.length > 0 && mobileNumber.length < 10) {
      validationError = "Please enter a valid 10-digit mobile number";
    } else if (passwordInput.length > 0 && passwordInput.length < 6) {
      validationError = "Password must be at least 6 characters";
    }
  }

  const displayError = (error || validationError) as string | null;

  // Refs with fix for lint error
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>(MOCK_DOCTORS);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  // Booking State
  const [dates] = useState(generateDates());
  const [selectedDate, setSelectedDate] = useState<AppointmentDate>(dates[0]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [appointmentId, setAppointmentId] = useState("");

  // --- Step: Login/Signup Validation Logic ---
  // Clear action error when inputs change

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 600));
    setIsLoading(false);
    setShowGoogleModal(true);
  };

  const handleGoogleAccountSelect = async (account: { name: string, email: string, image: string }) => {
    setShowGoogleModal(false);
    setIsLoading(true);

    // Simulate complex backend verification and token validation
    await new Promise(resolve => setTimeout(resolve, 1500));

    setUserName(account.name);
    setIsLoading(false);

    // Auto-login or proceed to mobile addition if needed
    // In this simulation, we'll go straight to Home for "Returning User" demo
    setStep("home");
  };

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10));
  };

  const startOtpFlow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsLoading(false);

    // Logic for Password Login (Bypass OTP)
    if (step === "login" && loginMode === "password") {
      // Simulate verification
      setUserName(loginIdentifier.split('@')[0] || "User");
      setStep("home");
      return;
    }

    // Default: Generate Random OTP for Signup or OTP Login
    const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(newOtp);

    setStep("otp");
    setShowOtpNotification(true);
    // Hide notification after 5 seconds
    setTimeout(() => setShowOtpNotification(false), 5000);

    setTimer(30);
    setIsTimerActive(true);
    setError(null);
  };

  // --- Step: OTP Logic ---
  useEffect(() => {
    if (!isTimerActive || timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          setIsTimerActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerActive, timer]);

  const handleOtpChange = (index: number, value: string) => {
    setError(null);
    if (value.length > 1) value = value.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 3) otpRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpValue = otp.join("");
    if (otpValue.length < 4) return;
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsLoading(false);

    if (otpValue === generatedOtp) {
      if (fullNameInput) {
        setUserName(fullNameInput);
      } else {
        setUserName("V. Sharma"); // Default for login path in this prototype
      }
      setStep("home");
    } else {
      setError("Invalid OTP");
      setTimeout(() => {
        setOtp(["", "", "", ""]);
        otpRefs.current[0]?.focus();
      }, 400);
    }
  };

  // --- Step: Home/Details Logic ---
  const toggleLike = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setDoctors(prev => prev.map(d => d.id === id ? { ...d, liked: !d.liked } : d));
  };

  const openDoctorDetails = (doc: Doctor) => {
    setSelectedDoctor(doc);
    setStep("doctor-details");
  };

  const filteredDoctors = doctors.filter(doctor =>
    doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const confirmBooking = async () => {
    if (!selectedDate || !selectedSlot) return;
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsLoading(false);
    const newId = "APT-" + Math.random().toString(36).substr(2, 6).toUpperCase();
    setAppointmentId(newId);
    setStep("appointment-success");
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-background font-sans selection:bg-brand-teal/10 overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-brand-teal/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-brand-medical/5 blur-[120px] rounded-full" />
      </div>

      <AnimatePresence mode="wait">
        {step === "welcome" && (
          <motion.div
            key="welcome-step"
            {...fadeInUp}
            className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 py-12"
          >
            {/* Branding */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="mb-12 flex flex-col items-center"
            >
              <div className="w-24 h-24 rounded-[2.5rem] bg-white shadow-premium flex items-center justify-center mb-6 border border-white/50 backdrop-blur-sm">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <rect width="48" height="48" rx="12" fill="url(#grad_welcome)" fillOpacity="0.1" />
                  <defs>
                    <linearGradient id="grad_welcome" x1="0" y1="0" x2="48" y2="48">
                      <stop offset="0%" stopColor="#0d9488" />
                      <stop offset="100%" stopColor="#0ea5e9" />
                    </linearGradient>
                  </defs>
                  <path d="M24 8C15.16 8 8 15.16 8 24s7.16 16 16 16 16-7.16 16-16S32.84 8 24 8zm0 28c-6.63 0-12-5.37-12-12S17.37 12 24 12s12 5.37 12 12-5.37 12-12 12z" fill="#0d9488" />
                  <path d="M25 18h-2v5h-5v2h5v5h2v-5h5v-2h-5v-5z" fill="#0ea5e9" />
                </svg>
              </div>
              <h2 className="text-[1rem] font-black text-brand-teal-deep tracking-[0.4em] uppercase">PearlThought</h2>
              <p className="text-[0.65rem] font-bold text-slate-400 mt-2 uppercase tracking-widest text-center">Smart Healthcare. <br />Personalized Care.</p>
            </motion.div>

            <div className="text-center mb-12 w-full max-w-[400px]">
              <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight leading-tight">Better Health <br /><span className="text-brand-teal font-extrabold">Starts Here.</span></h1>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">Book appointments with top specialists and manage your family&apos;s health in one place.</p>
            </div>

            <div className="w-full max-w-[400px] space-y-4">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className={`w-full py-5 rounded-2xl bg-white border-2 border-slate-100 text-slate-900 font-bold text-sm tracking-wide shadow-sm hover:border-slate-200 transition-all duration-300 flex items-center justify-center gap-3 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-brand-teal border-t-transparent rounded-full animate-spin" />
                    <span>Signing in...</span>
                  </div>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" /><path fill="#FF3D00" d="m6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z" /><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" /><path fill="#1976D2" d="M43.611 20.083A19.95 19.95 0 0 1 44 24c0 1.159-.115 2.29-.308 3.385l-7.087-1.348A12.01 12.01 0 0 1 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657c2.107 1.954 3.737 4.346 4.706 7.02l1.287-6.319z" /></svg>
                    Continue with Google
                  </>
                )}
              </motion.button>

              <div className="flex items-center gap-4 py-2">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-[0.6rem] font-black text-slate-400 uppercase tracking-widest">Or Use Mobile</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => setStep("signup")}
                className="w-full py-5 rounded-2xl bg-brand-teal text-white font-black text-sm uppercase tracking-[0.2em] shadow-premium hover:bg-brand-teal-deep transition-all duration-300"
              >
                Create Account
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => setStep("login")}
                className="w-full py-5 rounded-2xl bg-slate-50 border-2 border-slate-100 text-slate-900 font-bold text-sm tracking-wide hover:border-brand-teal/20 transition-all duration-300"
              >
                Sign In with Number
              </motion.button>
            </div>

            <div className="mt-12">
              <p className="text-[0.6rem] font-bold text-slate-400 uppercase tracking-widest">Trusted by 10k+ Patients</p>
            </div>
          </motion.div>
        )}

        {step === "signup" && (
          <motion.div
            key="signup-step"
            {...fadeInUp}
            className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 py-12"
          >
            <button onClick={() => setStep("welcome")} className="absolute top-8 left-8 p-3 rounded-2xl bg-white shadow-premium border border-slate-50 hover:bg-slate-50 transition-all group">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-600 group-hover:-translate-x-1 transition-transform"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
            </button>

            <div className="text-center mb-10 w-full max-w-[400px]">
              <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Create <span className="text-brand-teal">Account.</span></h1>
              <p className="text-slate-500 text-sm font-medium">Join PearlThought and start your health journey.</p>
            </div>

            <form onSubmit={startOtpFlow} className="w-full max-w-[400px] space-y-6">
              <div className="space-y-4">
                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-teal transition-colors">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                  </div>
                  <input
                    type="text" placeholder="Full Name" value={fullNameInput}
                    onChange={(e) => setFullNameInput(e.target.value)}
                    className="w-full pl-14 pr-5 py-5 rounded-2xl border-2 border-white bg-white/60 backdrop-blur-md text-slate-900 font-bold tracking-[0.05em] outline-none transition-all duration-300 shadow-sm focus:border-brand-teal focus:ring-[6px] focus:ring-brand-teal/5 focus:bg-white"
                  />
                </div>

                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-teal transition-colors">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><path d="m22 6-10 7L2 6" /></svg>
                  </div>
                  <input
                    type="email" placeholder="Email Address" value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full pl-14 pr-5 py-5 rounded-2xl border-2 border-white bg-white/60 backdrop-blur-md text-slate-900 font-bold tracking-[0.05em] outline-none transition-all duration-300 shadow-sm focus:border-brand-teal focus:ring-[6px] focus:ring-brand-teal/5 focus:bg-white"
                  />
                </div>

                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-teal transition-colors">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 1v22M5 12h14" /><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                  </div>
                  <input
                    type="password" placeholder="Create Password" value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full pl-14 pr-5 py-5 rounded-2xl border-2 border-white bg-white/60 backdrop-blur-md text-slate-900 font-bold tracking-[0.05em] outline-none transition-all duration-300 shadow-sm focus:border-brand-teal focus:ring-[6px] focus:ring-brand-teal/5 focus:bg-white"
                  />
                </div>

                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center border-r border-slate-200 pr-4 mr-4 pointer-events-none text-slate-400 group-focus-within:border-brand-teal/30 group-focus-within:text-brand-teal transition-all">
                    <span className="text-sm font-bold">+91</span>
                  </div>
                  <input
                    type="tel" inputMode="numeric" placeholder="Mobile Number"
                    value={mobileNumber} onChange={handleMobileChange}
                    className={`w-full pl-20 pr-5 py-5 rounded-2xl border-2 bg-white/60 backdrop-blur-md text-slate-900 font-bold tracking-[0.1em] outline-none transition-all duration-300 shadow-sm
                      ${error && mobileNumber.length > 0 ? 'border-red-400 ring-4 ring-red-50' : 'border-white focus:border-brand-teal focus:ring-[6px] focus:ring-brand-teal/5 focus:bg-white'}`}
                  />
                </div>
                {error && <p className="text-[0.7rem] text-red-500 font-bold pl-2 flex items-center gap-1">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                  {displayError}
                </p>}
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }} type="submit" disabled={!isFormValid || isLoading}
                className={`w-full py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] transition-all duration-300 ${isFormValid ? 'bg-brand-teal text-white shadow-premium' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
              >
                {isLoading ? "Generating OTP..." : "Continue"}
              </motion.button>
            </form>
          </motion.div>
        )}

        {step === "login" && (
          <motion.div
            key="login-step"
            {...fadeInUp}
            className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 py-12"
          >
            {/* Branding */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="mb-12 flex flex-col items-center"
            >
              <div className="w-20 h-20 rounded-[2rem] bg-white shadow-premium flex items-center justify-center mb-5 border border-white/50 backdrop-blur-sm">
                <svg width="40" height="40" viewBox="0 0 48 48" fill="none">
                  <rect width="48" height="48" rx="12" fill="url(#grad)" fillOpacity="0.1" />
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="48" y2="48">
                      <stop offset="0%" stopColor="#0d9488" />
                      <stop offset="100%" stopColor="#0ea5e9" />
                    </linearGradient>
                  </defs>
                  <path d="M24 8C15.16 8 8 15.16 8 24s7.16 16 16 16 16-7.16 16-16S32.84 8 24 8zm0 28c-6.63 0-12-5.37-12-12S17.37 12 24 12s12 5.37 12 12-5.37 12-12 12z" fill="#0d9488" />
                  <path d="M25 18h-2v5h-5v2h5v5h2v-5h5v-2h-5v-5z" fill="#0ea5e9" />
                </svg>
              </div>
              <h2 className="text-[0.75rem] font-black text-brand-teal-deep tracking-[0.3em] uppercase">PearlThought</h2>
              <p className="text-[0.6rem] font-bold text-slate-400 mt-1 uppercase tracking-widest">Premium Healthcare Concierge</p>
            </motion.div>

            <button onClick={() => setStep("welcome")} className="absolute top-8 left-8 p-3 rounded-2xl bg-white shadow-premium border border-slate-50 hover:bg-slate-50 transition-all group">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-600 group-hover:-translate-x-1 transition-transform"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
            </button>

            <div className="text-center mb-10 w-full max-w-[400px]">
              <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Welcome <span className="text-brand-teal">Back.</span></h1>
              <p className="text-slate-500 text-sm font-medium">Log in with your registered mobile number.</p>
            </div>

            <div className="w-full max-w-[400px] flex p-1.5 bg-slate-100 rounded-2xl mb-8">
              <button
                type="button"
                onClick={() => setLoginMode("otp")}
                className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${loginMode === "otp" ? "bg-white text-slate-900 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
              >
                Mobile OTP
              </button>
              <button
                type="button"
                onClick={() => setLoginMode("password")}
                className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${loginMode === "password" ? "bg-white text-slate-900 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
              >
                Password
              </button>
            </div>

            <form onSubmit={startOtpFlow} className="w-full max-w-[400px] space-y-6">
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className={`w-full py-5 rounded-2xl bg-white border-2 border-slate-100 text-slate-900 font-bold text-sm tracking-wide shadow-sm hover:border-slate-200 transition-all duration-300 flex items-center justify-center gap-3 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-brand-teal border-t-transparent rounded-full animate-spin" />
                    <span>Signing in...</span>
                  </div>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" /><path fill="#FF3D00" d="m6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z" /><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" /><path fill="#1976D2" d="M43.611 20.083A19.95 19.95 0 0 1 44 24c0 1.159-.115 2.29-.308 3.385l-7.087-1.348A12.01 12.01 0 0 1 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657c2.107 1.954 3.737 4.346 4.706 7.02l1.287-6.319z" /></svg>
                    Continue with Google
                  </>
                )}
              </motion.button>

              <div className="flex items-center gap-4 py-1">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-[0.6rem] font-black text-slate-400 uppercase tracking-widest">Or Mobile</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <div className="space-y-4">
                {loginMode === "otp" ? (
                  <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 flex items-center border-r border-slate-200 pr-4 mr-4 pointer-events-none">
                      <span className="text-sm font-bold text-slate-400">+91</span>
                    </div>
                    <input
                      type="tel" inputMode="numeric" autoFocus placeholder="Mobile Number"
                      value={mobileNumber} onChange={handleMobileChange}
                      className={`w-full pl-20 pr-5 py-5 rounded-2xl border-2 bg-white/60 backdrop-blur-md text-slate-900 font-bold tracking-[0.1em] outline-none transition-all duration-300 shadow-sm
                        ${error ? 'border-red-400 ring-4 ring-red-50' : 'border-white focus:border-brand-teal focus:ring-[6px] focus:ring-brand-teal/5 focus:bg-white'}`}
                    />
                  </div>
                ) : (
                  <>
                    <div className="relative group">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-teal transition-colors">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                      </div>
                      <input
                        type="text" placeholder="Email or Mobile" value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        className="w-full pl-14 pr-5 py-5 rounded-2xl border-2 border-white bg-white/60 backdrop-blur-md text-slate-900 font-bold tracking-[0.05em] outline-none transition-all duration-300 shadow-sm focus:border-brand-teal focus:ring-[6px] focus:ring-brand-teal/5 focus:bg-white"
                      />
                    </div>
                    <div className="relative group">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-teal transition-colors">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 1v22M5 12h14" /><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                      </div>
                      <input
                        type="password" placeholder="Password" value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="w-full pl-14 pr-5 py-5 rounded-2xl border-2 border-white bg-white/60 backdrop-blur-md text-slate-900 font-bold tracking-[0.05em] outline-none transition-all duration-300 shadow-sm focus:border-brand-teal focus:ring-[6px] focus:ring-brand-teal/5 focus:bg-white"
                      />
                    </div>
                  </>
                )}
                {error && <p className="text-[0.7rem] text-red-500 font-bold pl-2 flex items-center gap-1">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                  {displayError}
                </p>}
              </div>
              <motion.button
                whileTap={{ scale: 0.98 }} type="submit" disabled={!isFormValid || isLoading}
                className={`w-full py-5 rounded-2xl font-black text-sm tracking-[0.15em] uppercase transition-all duration-300 flex items-center justify-center gap-3
                  ${isFormValid && !isLoading ? 'bg-brand-teal text-white shadow-premium hover:bg-brand-teal-deep' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
              >
                {isLoading ? "Negotiating Access..." : "Secure Access"}
                {!isLoading && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12h14M12 5l7 7-7 7" /></svg>}
              </motion.button>
            </form>
          </motion.div>
        )}

        {step === "otp" && (
          <motion.div
            key="otp-step"
            {...slideIn}
            className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 py-12"
          >
            <div className="w-full max-w-[400px]">
              <div className="flex items-center mb-12">
                <button onClick={() => setStep("login")} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white border border-slate-100 text-slate-800 shadow-sm hover:shadow-md transition-all">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                </button>
                <div className="ml-5">
                  <h2 className="text-xl font-black text-slate-900 leading-none">Security Code</h2>
                  <p className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest mt-1">Check your messages</p>
                </div>
              </div>
              <p className="text-slate-500 text-sm mb-10 font-medium">Authentication for <span className="text-brand-teal font-black tracking-widest">+91 ••••••{mobileNumber.slice(-4)}</span></p>

              <form onSubmit={verifyOtp} className="space-y-10">
                <div className={`flex justify-between gap-4 ${error ? 'animate-shake' : ''}`}>
                  {otp.map((digit, index) => (
                    <input
                      key={index} ref={(el) => { otpRefs.current[index] = el; }}
                      type="tel" inputMode="numeric" autoFocus={index === 0} value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className={`w-full h-18 text-center text-3xl font-black rounded-2xl border-2 transition-all duration-300 outline-none
                        ${error ? 'border-red-400 bg-red-50/20' : 'border-white bg-white/60 hover:bg-white focus:border-brand-teal focus:ring-8 focus:ring-brand-teal/5 shadow-premium'}`}
                    />
                  ))}
                </div>
                {error && <p className="text-xs text-red-500 font-black text-center uppercase tracking-widest">{displayError}</p>}

                <div className="flex flex-col items-center gap-4">
                  {isTimerActive ? (
                    <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
                      <div className="w-4 h-4 rounded-full border-2 border-slate-200 border-t-brand-teal animate-spin" />
                      Resend available in {timer}s
                    </div>
                  ) : (
                    <button type="button" onClick={() => setTimer(30)} className="text-brand-teal font-black text-xs uppercase tracking-widest hover:text-brand-teal-deep">Resend Code</button>
                  )}
                </div>

                <motion.button whileTap={{ scale: 0.98 }} type="submit" disabled={otp.some(d => !d) || isLoading}
                  className={`w-full py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] transition-all duration-300 ${!otp.some(d => !d) ? 'bg-brand-teal text-white shadow-premium' : 'bg-slate-200 text-slate-400'}`}
                >
                  {isLoading ? "Verifying..." : "Validate & Entry"}
                </motion.button>
              </form>
            </div>

            {/* Simulated SMS Notification */}
            <AnimatePresence>
              {showOtpNotification && (
                <motion.div
                  initial={{ y: -100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -100, opacity: 0 }}
                  className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[400px] bg-slate-900 text-white p-5 rounded-3xl shadow-2xl z-[100] border border-white/10 flex items-center gap-4 cursor-pointer"
                  onClick={() => setShowOtpNotification(false)}
                >
                  <div className="w-12 h-12 rounded-2xl bg-brand-teal flex items-center justify-center shrink-0">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest">Messages • now</p>
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
                    </div>
                    <p className="text-xs font-bold leading-relaxed">PearlThought: Your verification code is <span className="text-brand-teal font-black text-sm ml-1">{generatedOtp}</span>. Do not share it with anyone.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {step === "home" && (
          <motion.div
            key="home-step"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col pb-28 overflow-y-auto relative z-10"
          >
            {/* Nav Header */}
            <header className="px-8 pt-10 pb-8 bg-white/80 backdrop-blur-xl shrink-0 border-b border-white/50 sticky top-0 z-20">
              <div className="flex items-center justify-between mb-6">
                <div className="flex flex-col">
                  <p className="text-[0.6rem] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Authenticated</p>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight">{userName}</h1>
                </div>
                <div className="flex items-center gap-3">
                  <button className="w-12 h-12 rounded-2xl bg-slate-50 border border-white flex items-center justify-center text-slate-800 shadow-sm hover:shadow-md transition-all relative">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
                    <span className="absolute top-3 right-3 w-3 h-3 bg-red-500 rounded-full border-2 border-white ring-2 ring-red-50" />
                  </button>
                  <div className="w-12 h-12 rounded-2xl bg-brand-teal overflow-hidden border-2 border-white shadow-md">
                    <img loading="lazy" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Vaishnavi" alt="profile" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-500 bg-brand-teal/5 px-4 py-2.5 rounded-xl w-fit border border-brand-teal/10">
                <div className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
                <span className="text-[0.6rem] font-black tracking-widest uppercase">Indraprastha, Delhi NCR</span>
              </div>
            </header>

            {/* Search Banner */}
            <div className="px-8 py-6">
              <div className="relative group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-brand-teal">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                </div>
                <input
                  type="text" placeholder="Search Specialists & Symptoms" value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-14 pr-6 py-5 rounded-2xl border-none bg-white text-sm font-bold shadow-premium focus:ring-[6px] focus:ring-brand-teal/5 transition-all outline-none"
                />
              </div>
            </div>

            {/* Specialties List */}
            <div className="px-8 flex-1">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-slate-800 tracking-tight">Top Specialists</h2>
                <button className="text-[0.65rem] font-black text-brand-teal uppercase tracking-widest bg-brand-teal/5 px-3 py-1.5 rounded-lg border border-brand-teal/10">Explore All</button>
              </div>

              <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-5 pb-10">
                {filteredDoctors.map((doc) => (
                  <motion.div
                    key={doc.id}
                    variants={fadeInUp}
                    onClick={() => openDoctorDetails(doc)}
                    className="p-5 rounded-[2rem] bg-white border border-white shadow-premium hover:translate-y-[-4px] transition-all cursor-pointer group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-teal/5 rounded-full -translate-y-16 translate-x-16 group-hover:scale-150 transition-transform duration-700" />

                    <div className="flex gap-5 relative z-10">
                      <div className="w-20 h-20 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-white shadow-sm">
                        <img loading="lazy" src={doc.image} alt={doc.name} className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-[1.05rem] font-black text-slate-900 truncate mb-0.5">{doc.name}</h3>
                            <p className="text-[0.65rem] font-black text-brand-teal/80 uppercase tracking-widest">{doc.specialty}</p>
                          </div>
                          <button onClick={(e) => toggleLike(doc.id, e)} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${doc.liked ? 'text-red-500 bg-red-50 shadow-inner' : 'text-slate-300 hover:bg-slate-50'}`}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill={doc.liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
                          </button>
                        </div>
                        <div className="flex items-center gap-3 mt-3">
                          <div className="flex items-center gap-1 text-[0.6rem] font-black bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full border border-emerald-100 uppercase tracking-tighter">
                            <div className="w-1 h-1 rounded-full bg-emerald-500" />
                            {doc.availability}
                          </div>
                          <div className="flex items-center gap-1 text-[0.6rem] font-black text-slate-400 uppercase tracking-widest">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
                            {doc.experience}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>

            {/* Bottom App Nav */}
            <nav className="fixed bottom-6 left-8 right-8 bg-slate-900/90 backdrop-blur-3xl rounded-[2.5rem] flex items-center justify-around px-4 py-4 z-50 shadow-2xl shadow-slate-900/40 border border-white/10">
              <NavItem icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>} label="Find" active />
              <NavItem icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>} label="Appts" />
              <NavItem icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" /></svg>} label="Health" />
              <NavItem icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>} label="Me" />
            </nav>
          </motion.div>
        )}

        {step === "doctor-details" && selectedDoctor && (
          <motion.div
            key="doctor-details-step"
            {...fadeInUp} transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="flex-1 flex flex-col bg-background pb-32 overflow-y-auto relative z-10"
          >
            {/* Action Bar */}
            <div className="sticky top-0 z-50 px-8 py-6 bg-background/80 backdrop-blur-xl flex items-center justify-between border-b border-white/50">
              <button
                onClick={() => setStep("home")}
                className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white border border-slate-100 text-slate-800 shadow-sm"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
              </button>
              <h2 className="text-sm font-black text-slate-900 tracking-[0.2em] uppercase">Specialist Profile</h2>
              <button onClick={() => toggleLike(selectedDoctor.id)} className={`w-12 h-12 flex items-center justify-center rounded-2xl shadow-sm transition-all ${selectedDoctor.liked ? 'text-red-500 bg-red-50' : 'text-slate-300 bg-white border border-slate-100'}`}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill={selectedDoctor.liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
              </button>
            </div>

            <div className="px-8 pb-10">
              {/* Profile Card Refined */}
              <div className="flex flex-col items-center mt-10 mb-12">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  className="w-36 h-36 rounded-[3rem] bg-slate-100 overflow-hidden border-4 border-white shadow-premium relative"
                >
                  <img loading="lazy" src={selectedDoctor.image} alt={selectedDoctor.name} className="w-full h-full object-cover" />
                  <div className="absolute bottom-4 right-4 w-8 h-8 rounded-full bg-emerald-500 border-4 border-white shadow-lg" />
                </motion.div>
                <div className="text-center mt-6">
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">{selectedDoctor.name}</h1>
                  <p className="text-sm font-black text-brand-teal uppercase tracking-[0.2em] mt-1">{selectedDoctor.specialty}</p>
                  <div className="flex items-center justify-center gap-1.5 mt-4 text-slate-400">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                    <span className="text-[0.65rem] font-black uppercase tracking-widest">{selectedDoctor.location}</span>
                  </div>
                </div>
              </div>

              {/* Advanced Stats Grid */}
              <div className="grid grid-cols-2 gap-4 mb-12">
                <CompactStat label="Satisfied Patients" value={selectedDoctor.patients} sub="Lifetime" color="bg-emerald-50" text="text-emerald-700" />
                <CompactStat label="Clinical Practice" value={selectedDoctor.experience} sub="Years" color="bg-blue-50" text="text-blue-700" />
                <CompactStat label="Trust Rating" value={selectedDoctor.rating} sub="avg score" color="bg-amber-50" text="text-amber-700" isRating />
                <CompactStat label="Peer Reviews" value={selectedDoctor.reviews} sub="verified" color="bg-purple-50" text="text-purple-700" />
              </div>

              {/* Bio & Services */}
              <div className="space-y-10">
                <section>
                  <h3 className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4">Professional Bio</h3>
                  <p className="text-sm text-slate-600 leading-[1.8] font-medium text-justify">{selectedDoctor.about}</p>
                </section>

                <section>
                  <h3 className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4">Primary Services</h3>
                  <div className="flex flex-wrap gap-2.5">
                    {selectedDoctor.services.map((service, i) => (
                      <span key={i} className="px-4 py-2.5 rounded-2xl bg-white border border-slate-100 text-[0.65rem] font-black text-slate-700 uppercase tracking-widest shadow-sm">
                        {service}
                      </span>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-[0.3em] mb-4">Practice Hours</h3>
                  <div className="p-6 rounded-[2rem] border-2 border-white bg-white/40 backdrop-blur-md shadow-premium flex items-center justify-between">
                    <div>
                      <p className="text-sm font-black text-slate-900">{selectedDoctor.workingDays}</p>
                      <p className="text-[0.6rem] font-black text-slate-400 uppercase tracking-widest mt-1">{selectedDoctor.consultationTime}</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-brand-teal/10 flex items-center justify-center text-brand-teal">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            {/* Premium CTA */}
            <div className="fixed bottom-0 left-0 w-full p-8 bg-white/60 backdrop-blur-2xl border-t border-white/50 z-50">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setStep("book-appointment")}
                className="w-full py-6 rounded-[2rem] bg-brand-teal text-white font-black text-sm uppercase tracking-[0.2em] shadow-premium hover:bg-brand-teal-deep transition-all flex items-center justify-center gap-3"
              >
                Intake Consultation
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M9 18l6-6-6-6" /></svg>
              </motion.button>
            </div>
          </motion.div>
        )}

        {step === "book-appointment" && selectedDoctor && (
          <motion.div
            key="book-appointment-step"
            {...slideIn}
            className="flex-1 flex flex-col bg-background pb-32 overflow-y-auto relative z-10"
          >
            {/* Nav */}
            <div className="sticky top-0 z-50 px-8 py-6 bg-background/80 backdrop-blur-xl flex items-center border-b border-white/50">
              <button
                onClick={() => setStep("doctor-details")}
                className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white border border-slate-100 text-slate-800 shadow-sm"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
              </button>
              <div className="ml-5">
                <h2 className="text-sm font-black text-slate-900 tracking-[0.2em] uppercase leading-none">Scheduler</h2>
                <p className="text-[0.55rem] font-bold text-slate-400 tracking-widest uppercase mt-1">Book your slot</p>
              </div>
            </div>

            <div className="px-8 pb-12">
              {/* Doctor Header Refined */}
              <div className="flex gap-5 p-6 rounded-[2.5rem] bg-white shadow-premium mt-8 mb-12 border border-white">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 overflow-hidden shrink-0 border border-slate-100 shadow-sm">
                  <img loading="lazy" src={selectedDoctor.image} alt={selectedDoctor.name} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0 flex flex-col justify-center">
                  <h3 className="text-lg font-black text-slate-900 truncate tracking-tight">{selectedDoctor.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[0.6rem] font-black text-brand-teal uppercase tracking-[0.1em]">{selectedDoctor.specialty}</span>
                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                    <span className="text-[0.55rem] font-bold text-slate-400 uppercase tracking-widest">{selectedDoctor.experience} Exp.</span>
                  </div>
                </div>
              </div>

              {/* Date Selection Premium */}
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6 px-1">
                  <h3 className="text-[0.65rem] font-black text-slate-400 uppercase tracking-[0.3em]">Select Date</h3>
                  <span className="text-[0.6rem] font-black text-brand-teal uppercase tracking-widest italic">All times in GMT+5:30</span>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-6 no-scrollbar -mx-4 px-4">
                  {dates.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setSelectedDate(d)}
                      className={`flex flex-col items-center justify-center min-w-[76px] h-[100px] rounded-[2rem] border-2 transition-all duration-500
                        ${selectedDate.id === d.id
                          ? 'bg-brand-teal border-brand-teal text-white shadow-premium scale-110 relative z-10'
                          : 'bg-white border-white text-slate-400 hover:border-brand-teal/20 shadow-sm'}`}
                    >
                      <span className={`text-[0.6rem] font-black uppercase tracking-tighter mb-1.5 ${selectedDate.id === d.id ? 'text-teal-200' : 'text-slate-400'}`}>{d.dayName}</span>
                      <span className="text-xl font-black">{d.dayNumber}</span>
                      {selectedDate.id === d.id && <motion.div layoutId="dot" className="w-1.5 h-1.5 rounded-full bg-white mt-2" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Slots Premium */}
              <div className="space-y-12">
                <SlotGroup title="Morning" slots={MORNING_SLOTS} selectedSlot={selectedSlot} onSelect={setSelectedSlot} />
                <SlotGroup title="Afternoon" slots={AFTERNOON_SLOTS} selectedSlot={selectedSlot} onSelect={setSelectedSlot} />
                <SlotGroup title="Evening & Night" slots={EVENING_SLOTS} selectedSlot={selectedSlot} onSelect={setSelectedSlot} />
              </div>
            </div>

            {/* Confirm CTA */}
            <div className="fixed bottom-0 left-0 w-full p-8 bg-white/60 backdrop-blur-2xl border-t border-white/50 z-50">
              <motion.button
                whileTap={{ scale: 0.98 }}
                disabled={!selectedSlot || isLoading}
                onClick={confirmBooking}
                className={`w-full py-6 rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl transition-all duration-500 flex items-center justify-center gap-3
                  ${selectedSlot && !isLoading
                    ? 'bg-slate-900 text-white shadow-slate-900/30'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
              >
                {isLoading ? "Validating Session..." : "Finalize Appointment"}
                {!isLoading && selectedSlot && <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 13l4 4L19 7" /></svg>}
              </motion.button>
            </div>
          </motion.div>
        )}

        {step === "appointment-success" && selectedDoctor && (
          <SuccessStep
            appointmentId={appointmentId}
            doctorName={selectedDoctor.name}
            date={selectedDate.full}
            slot={selectedSlot || ""}
            onDashboard={() => setStep("home")}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showGoogleModal && (
          <GoogleAuthModal
            onClose={() => setShowGoogleModal(false)}
            onSelect={handleGoogleAccountSelect}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Premium Sub-components ---
function NavItem({ icon, label, active = false }: { icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <button className={`flex flex-col items-center gap-1 transition-all group ${active ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}>
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${active ? 'bg-brand-teal/20 text-brand-teal scale-110' : 'group-hover:scale-110'}`}>
        {icon}
      </div>
      <span className="text-[0.55rem] font-black uppercase tracking-[0.2em]">{label}</span>
    </button>
  );
}

function CompactStat({ label, value, sub, color, text, isRating = false }: {
  label: string; value: string; sub: string; color: string; text: string; isRating?: boolean
}) {
  return (
    <div className={`p-5 rounded-[2rem] ${color} ${text} shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex flex-col justify-center border border-white/50 relative overflow-hidden group`}>
      <div className="absolute top-0 right-0 w-12 h-12 bg-white/30 rounded-full translate-x-4 -translate-y-4 group-hover:scale-150 transition-transform duration-500" />
      <div className="flex items-center gap-2 mb-1.5 relative z-10">
        {isRating && <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>}
        <span className="text-xl font-black tracking-tight">{value}</span>
      </div>
      <span className="text-[0.55rem] font-black uppercase tracking-widest block relative z-10">{label}</span>
      <span className="text-[0.5rem] font-bold opacity-60 uppercase tracking-[0.1em] mt-0.5 relative z-10">{sub}</span>
    </div>
  );
}

function SlotGroup({ title, slots, selectedSlot, onSelect }: {
  title: string;
  slots: TimeSlot[];
  selectedSlot: string | null;
  onSelect: (time: string) => void
}) {
  return (
    <div>
      <h3 className="text-[0.6rem] font-black text-slate-400 uppercase tracking-[0.4em] mb-5 px-1">{title}</h3>
      <div className="grid grid-cols-3 gap-3">
        {slots.map((slot) => (
          <button
            key={slot.time}
            disabled={!slot.available}
            onClick={() => onSelect(slot.time)}
            className={`py-4 px-2 rounded-2xl border-2 text-[0.7rem] font-black uppercase tracking-widest transition-all duration-500
              ${!slot.available
                ? 'bg-slate-50 border-slate-50 text-slate-200 cursor-not-allowed border-none'
                : selectedSlot === slot.time
                  ? 'bg-brand-teal border-brand-teal text-white shadow-premium scale-105'
                  : 'bg-white border-white text-slate-900 shadow-sm hover:border-brand-teal/20'}`}
          >
            {slot.time}
          </button>
        ))}
      </div>
    </div>
  );
}

function SuccessStep({ appointmentId, doctorName, date, slot, onDashboard }: {
  appointmentId: string;
  doctorName: string;
  date: string;
  slot: string;
  onDashboard: () => void;
}) {
  return (
    <motion.div
      key="appointment-success-step"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="flex-1 flex flex-col items-center px-8 py-16 bg-white overflow-y-auto relative z-10"
    >
      <div className="w-full max-w-[450px] flex flex-col items-center h-full">
        <motion.div
          initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", damping: 10, mass: 0.8 }}
          className="w-28 h-28 rounded-[3rem] bg-emerald-500 shadow-premium flex items-center justify-center mb-8 relative"
        >
          <div className="absolute inset-0 rounded-[3rem] border border-emerald-400 animate-pulse-ring" />
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </motion.div>

        <h1 className="text-3xl font-black text-slate-900 mb-3 text-center tracking-tight">Confirmed.</h1>
        <p className="text-slate-500 text-sm text-center mb-12 font-medium leading-relaxed max-w-[280px]">Your session with <span className="text-brand-teal font-black">{doctorName}</span> is securely scheduled.</p>

        <div className="w-full p-8 rounded-[3rem] bg-slate-900 text-white shadow-premium mb-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-20 translate-x-20 blur-2xl" />

          <div className="flex justify-between items-start mb-8 relative z-10">
            <div>
              <p className="text-[0.6rem] font-black text-slate-400 uppercase tracking-[0.3em] mb-1.5">Booking ID</p>
              <p className="text-lg font-black tracking-[0.15em]">#{appointmentId}</p>
            </div>
            <div className="bg-emerald-500 text-white px-4 py-1.5 rounded-full text-[0.6rem] font-black uppercase tracking-widest border border-white/10">
              Active
            </div>
          </div>

          <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-10 relative z-10">
            <div>
              <p className="text-[0.6rem] font-black text-slate-400 uppercase tracking-[0.3em] mb-1.5">Date</p>
              <p className="text-sm font-black text-white">{date}</p>
            </div>
            <div>
              <p className="text-[0.6rem] font-black text-slate-400 uppercase tracking-[0.3em] mb-1.5">Time</p>
              <p className="text-sm font-black text-white">{slot}</p>
            </div>
          </div>

          <button className="w-full py-4 rounded-2xl bg-white/10 border border-white/20 text-white text-[0.65rem] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-white/20 transition-all">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
            Sync to Calendar
          </button>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onDashboard}
          className="mt-auto w-full py-6 rounded-[2rem] bg-brand-teal text-white font-black text-sm uppercase tracking-[0.2em] shadow-premium transition-all"
        >
          Go to Dashboard
        </motion.button>
      </div>
    </motion.div>
  );
}

function GoogleAuthModal({ onClose, onSelect }: {
  onClose: () => void;
  onSelect: (account: { name: string; email: string; image: string }) => void
}) {
  const accounts = [
    { name: "Vaishnavi Sharma", email: "vaishnavi.sharma@gmail.com", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vaishnavi" },
    { name: "Arjun Mehta", email: "arjun.mehta@work.com", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun" }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="w-full max-w-[400px] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
      >
        <div className="px-8 pt-10 pb-6 text-center border-b border-slate-50">
          <div className="flex justify-center mb-6">
            <svg width="40" height="40" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" /><path fill="#FF3D00" d="m6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z" /><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" /><path fill="#1976D2" d="M43.611 20.083A19.95 19.95 0 0 1 44 24c0 1.159-.115 2.29-.308 3.385l-7.087-1.348A12.01 12.01 0 0 1 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657c2.107 1.954 3.737 4.346 4.706 7.02l1.287-6.319z" /></svg>
          </div>
          <h2 className="text-xl font-black text-slate-900 mb-2">Choose an account</h2>
          <p className="text-sm font-medium text-slate-500">to continue to <span className="text-brand-teal font-bold uppercase tracking-widest text-[0.7rem] ml-1">PearlThought</span></p>
        </div>

        <div className="p-4 max-h-[400px] overflow-y-auto">
          {accounts.map((acc) => (
            <button
              key={acc.email}
              onClick={() => onSelect(acc)}
              className="w-full p-4 rounded-2xl flex items-center gap-4 hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group"
            >
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-slate-50 group-hover:border-brand-teal/20 transition-all">
                <img loading="lazy" src={acc.image} alt={acc.name} className="w-full h-full object-cover" />
              </div>
              <div className="text-left">
                <p className="text-sm font-black text-slate-900 leading-none">{acc.name}</p>
                <p className="text-xs font-medium text-slate-400 mt-1.5">{acc.email}</p>
              </div>
            </button>
          ))}

          <button className="w-full p-4 rounded-2xl flex items-center gap-4 hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 mt-2">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
            </div>
            <p className="text-sm font-black text-slate-600">Use another account</p>
          </button>
        </div>

        <div className="p-8 pt-4 pb-10 text-[0.65rem] text-slate-400 font-bold leading-relaxed px-10 text-center">
          To continue, Google will share your name, email address, language preference, and profile picture with PearlThought.
          <div className="mt-6 flex items-center justify-center gap-4">
            <button onClick={onClose} className="text-slate-900 uppercase tracking-widest hover:text-brand-teal transition-colors">Cancel</button>
            <div className="w-1 h-1 bg-slate-200 rounded-full" />
            <button className="hover:text-slate-600 transition-colors uppercase tracking-widest">Help</button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
