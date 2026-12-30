import { About } from "@/components/About";
import { AnnotateDefs } from "@/components/Annotate";
import { ChromeDefs } from "@/components/ChromeGlyph";
import { Contact } from "@/components/Contact";
import { GitHubStats } from "@/components/GitHubStats";
import { Hero } from "@/components/Hero";
import { Motion } from "@/components/Motion";
import { PointerGlow } from "@/components/PointerGlow";
import { Projects } from "@/components/Projects";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { navItems } from "@/lib/content";

export default function Home() {
  return (
    <>
      <div id="top" />
      <ChromeDefs />
      <AnnotateDefs />
      <SiteHeader items={navItems} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Projects />
        <GitHubStats />
        <Contact />
      </main>
      <SiteFooter />
      <Motion />
      <PointerGlow />
    </>
  );
}
