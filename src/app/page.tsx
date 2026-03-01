import { Hero } from "@/components/home/Hero";
import { CategoryCards } from "@/components/home/CategoryCards";
import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoryCards />

      <section className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <h2 className="mb-4 text-center text-xl font-bold text-heading sm:mb-6 sm:text-2xl">
          {"✨ קצת על אבומי"}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <div className="rounded-2xl bg-primary-light p-5 text-center sm:rounded-3xl sm:p-6">
            <span className="mb-2 block text-2xl sm:mb-3 sm:text-3xl">{"🎮"}</span>
            <p className="font-bold text-heading">{"10+ משחקים"}</p>
            <p className="mt-1 text-sm text-body">{"משחקים שעובדים ישר בדפדפן, בלי הורדות"}</p>
          </div>
          <div className="rounded-2xl bg-peach-light p-5 text-center sm:rounded-3xl sm:p-6">
            <span className="mb-2 block text-2xl sm:mb-3 sm:text-3xl">{"🖼️"}</span>
            <p className="font-bold text-heading">{"גלריית ציורים"}</p>
            <p className="mt-1 text-sm text-body">{"ציירו, פרסמו, וראו ציורים של ילדים אחרים"}</p>
          </div>
          <div className="rounded-2xl bg-lavender p-5 text-center sm:rounded-3xl sm:p-6">
            <span className="mb-2 block text-2xl sm:mb-3 sm:text-3xl">{"🌙"}</span>
            <p className="font-bold text-heading">{"פינת רוגע"}</p>
            <p className="mt-1 text-sm text-body">{"נשימות ומרחב שקט להירגעות"}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-3 sm:py-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <Link href="/games" className="group rounded-2xl bg-gradient-to-l from-mint-light to-primary-light p-5 transition-all hover:shadow-lg sm:rounded-3xl sm:p-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <span className="text-3xl transition-transform group-hover:scale-110 sm:text-4xl">{"🎮"}</span>
              <div>
                <p className="text-base font-bold text-heading sm:text-lg">{"משחקים חדשים!"}</p>
                <p className="text-sm text-body">{"נחש, איקס עיגול, סיימון, חידון חשבון ועוד..."}</p>
              </div>
            </div>
          </Link>
          <Link href="/gallery" className="group rounded-2xl bg-gradient-to-l from-peach-light to-lavender p-5 transition-all hover:shadow-lg sm:rounded-3xl sm:p-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <span className="text-3xl transition-transform group-hover:scale-110 sm:text-4xl">{"🖼️"}</span>
              <div>
                <p className="text-base font-bold text-heading sm:text-lg">{"גלריית ציורים"}</p>
                <p className="text-sm text-body">{"ציירו משהו יפה ופרסמו לכל הילדים!"}</p>
              </div>
            </div>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-8 text-center sm:py-12">
        <div className="rounded-2xl bg-mint-light p-6 sm:rounded-3xl sm:p-8">
          <p className="text-base font-medium text-heading sm:text-lg">
            {"🤗 הכל כאן בשבילכם — בחרו קטגוריה והתחילו ליהנות!"}
          </p>
          <p className="mt-2 text-sm text-body">
            {"האתר בטוח, ללא פרסומות, ומותאם לשימוש במקלט"}
          </p>
        </div>
      </section>
    </>
  );
}
