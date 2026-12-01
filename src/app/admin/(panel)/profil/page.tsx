import { db } from "@/lib/db";
import { profileFields } from "@/lib/resources";
import FieldForm from "@/components/admin/FieldForm";
import { saveProfile } from "../../actions";

export default async function ProfilePage() {
  const p = await db.profile.findFirst();
  return (
    <div>
      <h1 className="font-serif text-4xl">Profil</h1>
      <p className="mt-2 mb-8 text-muted">Nama, headline hero, bio, foto, CV, dan tautan sosial.</p>
      <FieldForm fields={profileFields} values={(p ?? {}) as Record<string, unknown>} action={saveProfile} />
    </div>
  );
}
