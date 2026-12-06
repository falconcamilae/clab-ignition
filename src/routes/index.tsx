import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ConvocatoriaModal } from "@/components/ConvocatoriaModal";
import { useI18n } from "@/i18n/I18nProvider";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "In The CLAB — Agencia de Marketing Deportivo en Málaga" },
      { name: "description", content: "Agencia de marketing especializada exclusivamente en deporte. Branding, redes sociales y audiovisual para clubes, academias y centros deportivos en Málaga." },
      { property: "og:title", content: "In The CLAB — Agencia de Marketing Deportivo en Málaga" },
      { property: "og:description", content: "Agencia de marketing especializada exclusivamente en deporte. Branding, redes sociales y audiovisual para clubes y academias." },
      { property: "og:url", content: "https://clabagency.com/" },
      { property: "og:image", content: "https://clabagency.com/media/og-image.jpg" },
      { name: "twitter:image", content: "https://clabagency.com/media/og-image.jpg" },
    ],
    links: [{ rel: "canonical", href: "https://clabagency.com/" }],
  }),
  component: Home,
});

export default function Home() {
  const { t } = useI18n();
  const services = t<{ t: string; d: string }[]>("home.services");
  const plans = t<{ n: string; p: string }[]>("home.plans");

  return (
    <div className="bg-white text-black">
      <Navbar />
      <ConvocatoriaModal />

      {/* HERO */}
      <section id="main-content" tabIndex={-1} className="relative min-h-screen flex items-end overflow-hidden bg-black text-white pt-24">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/media/bk-trainer.jpg"
          className="absolute inset-0 w-full h-full object-cover opacity-50 grayscale bg-black"
        >
          <source src="/media/bk.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <div className="relative mx-auto max-w-7xl w-full px-5 md:px-10 pb-20 md:pb-28">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <p className="text-xs md:text-sm uppercase tracking-[0.3em] text-white/70 mb-6">
              {t<string>("home.heroLabel")}
            </p>
            <h1 className="text-5xl md:text-8xl lg:text-9xl font-bold leading-[0.95] tracking-tight uppercase">
              {t<string>("home.heroTitle1")}<br/>{t<string>("home.heroTitle2")}<br/>
              <span className="text-white/50">{t<string>("home.heroTitle3")}</span><br/>
              <span className="italic font-light">{t<string>("home.heroTitle4")}</span>
            </h1>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/contacto" className="group inline-flex items-center gap-3 bg-white text-black px-7 py-4 text-sm uppercase tracking-widest font-semibold hover:bg-white/90">
                {t<string>("home.ctaPlan")} <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform"/>
              </Link>
              <Link to="/servicios" className="inline-flex items-center gap-3 border border-white px-7 py-4 text-sm uppercase tracking-widest font-semibold hover:bg-white hover:text-black">
                {t<string>("home.ctaServices")}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* MANIFESTO */}
      <section className="py-24 md:py-40 px-5 md:px-10">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs uppercase tracking-[0.3em] text-black/40 mb-8">{t<string>("home.manifestoLabel")}</p>
          <h2 className="text-3xl md:text-6xl font-bold leading-tight tracking-tight">
            {t<string>("home.manifesto")}
          </h2>
        </div>
      </section>

      {/* WHY CLAB */}
      <section className="py-24 md:py-32 px-5 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-black/40 mb-4">{t<string>("home.whyLabel")}</p>
              <h2 className="text-4xl md:text-6xl font-bold uppercase tracking-tight max-w-3xl">
                {t<string>("home.whyTitle")}
              </h2>
            </div>
            <Link to="/nosotros" className="inline-flex items-center gap-2 text-sm uppercase tracking-widest hover:opacity-60">
              {t<string>("home.whyCta")} <ArrowUpRight size={16}/>
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-px bg-black/10">
            {t<{ t: string; d: string }[]>("home.whyItems").map((s, i) => (
              <motion.div
                key={s.t}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.08 }}
                className="bg-white p-8 md:p-10 hover:bg-black hover:text-white transition-colors duration-500"
              >
                <span className="text-xs font-mono opacity-50">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-2xl md:text-3xl font-bold uppercase">{s.t}</h3>
                <p className="mt-4 text-sm leading-relaxed opacity-70">{s.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="bg-black text-white py-24 md:py-32 px-5 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/40 mb-4">{t<string>("home.servicesLabel")}</p>
              <h2 className="text-4xl md:text-6xl font-bold uppercase tracking-tight">{t<string>("home.servicesTitle")}</h2>
            </div>
            <Link to="/servicios" className="inline-flex items-center gap-2 text-sm uppercase tracking-widest hover:opacity-60">
              {t<string>("home.viewAll")} <ArrowUpRight size={16}/>
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10">
            {services.map((s, i) => (
              <motion.div
                key={s.t}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="bg-black p-8 md:p-10 hover:bg-white hover:text-black transition-colors duration-500 group cursor-default"
              >
                <span className="text-xs font-mono opacity-50">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-2xl md:text-3xl font-bold uppercase">{s.t}</h3>
                <p className="mt-4 text-sm leading-relaxed opacity-70 group-hover:opacity-100">{s.d}</p>
                <ArrowUpRight size={20} className="mt-8 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all"/>
              </motion.div>
            ))}
          </div>
        </div>
      </section>



      {/* PLANS */}
      <section className="bg-black text-white py-24 md:py-32 px-5 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/40 mb-4">{t<string>("home.plansLabel")}</p>
              <h2 className="text-4xl md:text-6xl font-bold uppercase tracking-tight">{t<string>("home.plansTitle")}</h2>
            </div>
            <Link to="/planes" className="inline-flex items-center gap-2 text-sm uppercase tracking-widest hover:opacity-60">
              {t<string>("home.viewDetail")} <ArrowUpRight size={16}/>
            </Link>
          </div>
          <p className="text-sm md:text-base text-white/60 max-w-3xl mb-16 leading-relaxed">
            {t<string>("home.plansSubtext")}
          </p>
          <div className="grid md:grid-cols-3 gap-6 items-stretch">
            {plans.map((p, i) => {
              const highlighted = i === 1;
              return (
                <div
                  key={p.n}
                  className={`p-8 md:p-10 border flex flex-col h-full ${highlighted ? "bg-white text-black border-white" : "border-white/20"}`}
                >
                  <h3 className="text-sm uppercase tracking-widest font-semibold opacity-70">{p.n}</h3>
                  <div className="mt-6">
                    <span className="text-3xl md:text-4xl font-bold leading-tight">{p.p}</span>
                  </div>
                  <div className="mt-auto pt-8">
                    <Link to="/planes" className={`self-start inline-flex items-center gap-2 text-sm uppercase tracking-widest font-semibold border px-5 py-2 ${highlighted ? "border-black hover:bg-black hover:text-white" : "border-white hover:bg-white hover:text-black"}`}>
                      {t<string>("home.planCta")} <ArrowRight size={14}/>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section className="py-24 md:py-40 px-5 md:px-10 bg-white">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-3xl md:text-5xl font-bold leading-tight tracking-tight">
            {t<string>("home.quote")}
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-black text-white py-24 md:py-32 px-5 md:px-10">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="text-5xl md:text-7xl font-bold uppercase tracking-tight leading-none">
            {t<string>("home.ctaTitle1")}<br/><span className="italic font-light">{t<string>("home.ctaTitle2")}</span>
          </h2>
          <Link to="/contacto" className="mt-12 inline-flex items-center gap-3 bg-white text-black px-8 py-5 text-sm uppercase tracking-widest font-semibold hover:bg-white/90">
            {t<string>("home.ctaBtn")} <ArrowRight size={16}/>
          </Link>
          <p className="mt-8 max-w-2xl mx-auto text-sm md:text-base text-white/70 leading-relaxed">
            {t<string>("home.ctaNote")}
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
