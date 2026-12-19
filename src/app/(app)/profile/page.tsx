import type { Metadata } from "next";
import { ProfileView } from "@/components/ProfileView";

export const metadata: Metadata = { title: "Profil & privasi" };

export default function ProfilePage() {
  return <ProfileView />;
}
