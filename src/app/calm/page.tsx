import type { Metadata } from "next";
import Link from "next/link";
import { BreathingExercise } from "@/components/calm/BreathingExercise";
import { AmbientSounds } from "@/components/calm/AmbientSounds";

export const metadata: Metadata = {
  title: "פינת רוגע — אבומי",
  description: "תרגילי נשימה ומרחב שקט לילדים ומשפחות",
};

export default function CalmPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <Link
          href="/"
          className="mb-4 inline-block rounded-xl px-3 py-1.5 text-sm text-body transition-colors hover:bg-surface-hover"
        >
          → חזרה לדף הבית
        </Link>
        <h1 className="text-2xl font-bold text-heading sm:text-3xl">🌙 פינת רוגע</h1>
        <p className="mt-1 text-sm text-body sm:mt-2 sm:text-base">
          מקום שקט ונעים להירגע ולנשום. קחו רגע לעצמכם 💙
        </p>
      </div>

      <section className="mb-8 rounded-2xl bg-gradient-to-b from-lavender to-surface p-5 sm:mb-12 sm:rounded-3xl sm:p-10">
        <h2 className="mb-2 text-center text-xl font-bold text-heading sm:text-2xl">
          🫁 תרגיל נשימה
        </h2>
        <p className="mb-6 text-center text-sm text-body">
          עקבו אחרי העיגול — שאפו, החזיקו, נשפו
        </p>
        <BreathingExercise />
      </section>

      <section className="mb-8 rounded-2xl bg-gradient-to-b from-primary-light to-surface p-5 sm:mb-12 sm:rounded-3xl sm:p-10">
        <h2 className="mb-2 text-center text-xl font-bold text-heading sm:text-2xl">
          🎵 צלילים מרגיעים
        </h2>
        <p className="mb-6 text-center text-sm text-body">
          בחרו צלילי רקע מרגיעים — אפשר לשלב כמה ביחד
        </p>
        <AmbientSounds />
      </section>

      <section className="rounded-2xl bg-mint-light p-6 text-center sm:rounded-3xl sm:p-8">
        <p className="text-base font-medium text-heading sm:text-lg">
          🌟 אתם חזקים ואמיצים. הכל יהיה בסדר.
        </p>
        <p className="mt-2 text-sm text-body">
          זה בסדר להרגיש מפוחדים — הנשימה עוזרת לגוף להירגע
        </p>
      </section>
    </div>
  );
}
