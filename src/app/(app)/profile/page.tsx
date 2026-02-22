"use client";

import { useEffect, useState } from "react";
import {
  User,
  Save,
  CheckCircle,
  Briefcase,
  Building2,
  GraduationCap,
  Tag,
  HelpCircle,
  LogOut,
} from "lucide-react";
import { getProfile, saveProfile, Profile } from "@/lib/store";
import { useAuth } from "@/contexts/AuthContext";

const FOUNDER_TYPES: {
  value: Profile["founderType"];
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}[] = [
  { value: "solopreneur", label: "Solopreneur", icon: User, description: "Building solo, wearing all hats" },
  { value: "agency_owner", label: "Agency Owner", icon: Building2, description: "Running a service-based agency" },
  { value: "brand", label: "Brand", icon: Tag, description: "Marketing an established brand" },
  { value: "student", label: "Student", icon: GraduationCap, description: "Learning and building early" },
  { value: "other", label: "Other", icon: HelpCircle, description: "Something else entirely" },
];

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<Profile>({
    name: "",
    email: "",
    founderType: "solopreneur",
  });
  const [saved, setSaved] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      const data = await getProfile();
      setProfile(data);
      setDataLoaded(true);
    }
    load();
  }, []);

  const handleSave = async () => {
    await saveProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!dataLoaded) {
    return (
      <div className="p-6 md:p-10 max-w-3xl mx-auto animate-fade-in">
        <div className="mb-10">
          <div className="h-8 w-32 bg-surface-2 rounded animate-pulse mb-2" />
          <div className="h-4 w-64 bg-surface-2 rounded animate-pulse" />
        </div>
        <div className="bg-surface border border-border rounded-xl p-6 h-96 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto animate-fade-in">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Profile</h1>
        <p className="text-muted-foreground">Your account details and founder type</p>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6 space-y-8">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center">
            <User className="w-7 h-7 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-lg">{profile.name || "Your Name"}</p>
            <p className="text-sm text-muted-foreground">{user?.email || profile.email || "email@example.com"}</p>
          </div>
        </div>

        <div className="border-t border-border pt-6 space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">Full Name</label>
            <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="John Doe" className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input type="email" value={profile.email || user?.email || ""} onChange={(e) => setProfile({ ...profile, email: e.target.value })} placeholder="you@example.com" className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm" />
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <label className="block text-sm font-medium mb-4">
            <Briefcase className="w-4 h-4 inline mr-2 text-muted-foreground" />
            Type of Founder
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {FOUNDER_TYPES.map((type) => {
              const isSelected = profile.founderType === type.value;
              return (
                <button key={type.value} onClick={() => setProfile({ ...profile, founderType: type.value })} className={`flex flex-col items-start gap-2 p-4 rounded-xl border text-left transition-all ${isSelected ? "border-primary bg-primary/5 ring-1 ring-primary/30" : "border-border hover:border-border-hover hover:bg-surface-hover"}`}>
                  <div className="flex items-center gap-2">
                    <type.icon className={`w-4 h-4 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                    <span className={`text-sm font-medium ${isSelected ? "text-primary" : "text-foreground"}`}>{type.label}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{type.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-border pt-6 flex items-center justify-between">
          <button onClick={handleSave} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary-hover transition-colors">
            {saved ? (<><CheckCircle className="w-4 h-4" />Saved!</>) : (<><Save className="w-4 h-4" />Save Profile</>)}
          </button>
          <button onClick={signOut} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border text-muted-foreground hover:text-red-400 hover:border-red-500/30 text-sm font-medium transition-colors">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
