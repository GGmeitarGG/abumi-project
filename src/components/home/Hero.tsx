export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary-light via-cream to-page px-4 py-12 sm:py-16 md:py-24">
      <div className="pointer-events-none absolute top-6 left-6 text-3xl opacity-25 animate-float sm:text-4xl" aria-hidden="true">&#9729;&#65039;</div>
      <div className="pointer-events-none absolute top-14 right-14 text-2xl opacity-20 animate-bounce-gentle sm:text-3xl" aria-hidden="true" style={{ animationDelay: "0.5s" }}>&#11088;</div>
      <div className="pointer-events-none absolute bottom-10 left-1/4 text-2xl opacity-20 animate-float sm:text-3xl" aria-hidden="true" style={{ animationDelay: "1.5s" }}>&#127752;</div>
      <div className="pointer-events-none absolute bottom-16 right-1/3 text-xl opacity-15 animate-bounce-gentle sm:text-2xl" aria-hidden="true" style={{ animationDelay: "2s" }}>&#128171;</div>
      <div className="pointer-events-none absolute top-1/3 right-8 hidden text-2xl opacity-15 animate-float sm:block" aria-hidden="true" style={{ animationDelay: "1s" }}>&#127880;</div>
      <div className="pointer-events-none absolute bottom-8 left-12 hidden text-2xl opacity-15 animate-bounce-gentle sm:block" aria-hidden="true" style={{ animationDelay: "2.5s" }}>&#129419;</div>

      <div className="relative mx-auto max-w-3xl text-center">
        <h1 className="mb-4 text-2xl leading-relaxed font-bold text-heading sm:mb-6 sm:text-3xl md:text-5xl md:leading-relaxed">
          {"משעמם במקלט? בואו ליהנות יחד "}
          <span className="inline-block animate-wiggle">&#127918;</span>
          {"💛"}
        </h1>
        <p className="mx-auto max-w-xl text-base leading-relaxed text-body sm:text-lg md:text-xl">
          {"משחקים שעובדים, סרטונים מצחיקים ופעילויות מרגיעות — הכל במקום אחד"}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3 sm:mt-8">
          <a href="#categories" className="rounded-2xl bg-primary px-5 py-2.5 font-medium text-white shadow-md transition-all hover:bg-primary-dark hover:shadow-lg active:scale-95 sm:px-6 sm:py-3">
            {"🎯 בחרו קטגוריה"}
          </a>
        </div>
      </div>
    </section>
  );
}
