import Link from "next/link";
import Image from "next/image";
import { FileText, SquareKanban, Workflow, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SurfaceMockView } from "@/components/landing/SurfaceMock";
import { landing, type SurfaceIcon } from "@/app/_data/landing";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PricingTable } from "@clerk/nextjs";

const surfaceIcons: Record<SurfaceIcon, LucideIcon> = {
  workflow: Workflow,
  "file-text": FileText,
  kanban: SquareKanban,
};

const Diamond = ({ className = "" }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={`size-1.5 rotate-45 bg-primary ${className}`}
  />
);

const PRICING_TAB = 
  "rounded-full px-5 py-1.5 data-active:bg-primary data-active:text-primary-foreground dark:data-active:bg-primary dark:data-active:text-primary-foreground"

export default function Home() {
  const { hero, audiences, features, howItWorks, pricing, closing, footer } =
    landing;

  return (
    <main>
      {/* Hero */}
      <section className="topo-bg flex flex-col items-center px-6 pb-28 pt-20 text-center">
        <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
          <Diamond />
          {hero.eyebrow}
        </p>

        <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-6xl">
          {hero.headline.lead}
          <span className="text-primary">{hero.headline.accent}</span>
          {hero.headline.tail}
        </h1>

        <p className="mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
          {hero.subtitle}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href={hero.ctas[0].href}>{hero.ctas[0].label}</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href={hero.ctas[1].href}>{hero.ctas[1].label}</Link>
          </Button>
        </div>

        <div className="survey-frame scroll-tilt mt-16 w-full max-w-4xl">
          <video
            className="w-full rounded-2xl border border-border bg-card shadow-2xl shadow-black/40"
            autoPlay
            muted
            loop
            playsInline
            poster={hero.video.poster}
            aria-label={hero.video.alt}
          >
            <source src={hero.video.webm} type="video/webm" />
            <source src={hero.video.mp4} type="video/mp4" />
          </video>
        </div>
      </section>

      {/* Who it's for */}
      <section
        aria-label={audiences.label}
        className="border-y border-border bg-card/50"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-3 px-6 py-5">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {audiences.label}
          </span>
          {audiences.items.map((item, index) => (
            <span key={item} className="flex items-center gap-5">
              <span className="text-sm text-foreground/90">{item}</span>
              {index < audiences.items.length - 1 && (
                <Diamond className="size-1 bg-primary/60" />
              )}
            </span>
          ))}
        </div>
      </section>

      {/* Surfaces */}
      <section
        id={features.id}
        className="mx-auto max-w-6xl px-6 pb-32 pt-24 sm:pt-32"
      >
        <h2 className="max-w-3xl text-3xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl">
          {features.heading.lead}
          <span className="text-primary">{features.heading.accent}</span>
        </h2>
        <p className="mt-4 max-w-xl text-base text-muted-foreground">
          {features.lede}
        </p>

        <div className="mt-16 space-y-20 sm:mt-20 sm:space-y-28">
          {features.surfaces.map((surface, index) => {
            const Icon = surfaceIcons[surface.icon];
            const flipped = index % 2 === 1;

            return (
              <article
                key={surface.key}
                className={`grid items-center gap-10 md:grid-cols-2 md:gap-14 ${
                  index > 0 ? "border-t border-border pt-20 sm:pt-28" : ""
                }`}
              >
                <div className={flipped ? "md:order-2" : ""}>
                  <span className="flex size-11 items-center justify-center rounded-lg border border-border bg-card text-primary">
                    <Icon aria-hidden="true" className="size-5" />
                    <span className="sr-only">{surface.title}</span>
                  </span>

                  <h3 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
                    {surface.title}
                  </h3>
                  <p className="mt-3 max-w-[54ch] text-base text-muted-foreground">
                    {surface.description}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {surface.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-sm text-foreground/85"
                      >
                        <Diamond className="mt-1.5 size-1" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={flipped ? "md:order-1" : ""}>
                  <div className="survey-frame">
                    <SurfaceMockView mock={surface.mock} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* How it works — steps as waypoints on a route */}
      <section
        id={howItWorks.id}
        className="mx-auto max-w-6xl border-t border-border px-6 pb-28 pt-24 sm:pt-32"
      >
        <h2 className="max-w-3xl text-3xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl">
          {howItWorks.heading.lead}
          <span className="text-primary">{howItWorks.heading.accent}</span>
        </h2>
        <p className="mt-4 max-w-xl text-base text-muted-foreground">
          {howItWorks.lede}
        </p>

        <ol className="mt-16 space-y-12 md:mt-20 md:grid md:grid-cols-3 md:gap-10 md:space-y-0">
          {howItWorks.steps.map((step, index) => {
            const last = index === howItWorks.steps.length - 1;

            return (
              <li key={step.key} className="relative pl-8">
                {/* Route: vertical between waypoints on mobile */}
                {!last && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1.5 top-4 w-0 border-l border-dashed border-primary/50 md:hidden"
                    style={{ height: "calc(100% + 3rem)" }}
                  />
                )}
                {/* Route: horizontal between waypoints on desktop */}
                {!last && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1.5 top-2.5 hidden h-0 border-t border-dashed border-primary/50 md:block"
                    style={{ right: "calc(-2.5rem - 6px)" }}
                  />
                )}
                {/* Waypoint marker */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1 size-3 rotate-45 border border-primary bg-background"
                />

                <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[42ch] text-sm text-muted-foreground sm:text-base">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Pricing placeholder */}
      <section id={pricing.id} className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
          <h2 className="max-w-3xl text-3xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl mb-12">
            {pricing.heading.lead}
            <span className="text-primary">{pricing.heading.accent}</span>
          </h2>

          <Tabs defaultValue="user" className="mx-auto max-w-5xl items-center gap-10">
  <TabsList className="h-auto rounded-full border border-white/10 bg-white/3 p-1">
    <TabsTrigger value="user" className={PRICING_TAB}>Personal</TabsTrigger>
    <TabsTrigger value="organization" className={PRICING_TAB}>Team</TabsTrigger>
  </TabsList>
  <TabsContent value="user" className="w-full"><PricingTable for="user"/></TabsContent>
  <TabsContent value="organization" className="w-full"><PricingTable for="organization" /></TabsContent>
</Tabs>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="topo-bg border-t border-border">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-6 py-28 text-center">
          <Image
            src="/brand/mascot.png"
            alt=""
            width={176}
            height={176}
            className="h-32 w-auto sm:h-40"
          />
          <h2 className="mt-8 text-3xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl">
            {closing.heading.lead}
            <span className="text-primary">{closing.heading.accent}</span>
          </h2>
          <p className="mt-4 max-w-xl text-base text-muted-foreground">
            {closing.lede}
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href={closing.cta.href}>{closing.cta.label}</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-center px-6 py-8">
          <p className="text-sm text-muted-foreground">{footer.line}</p>
        </div>
      </footer>
    </main>
  );
}
