import GsapInit from "@/components/animations/GsapInit";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import About from "@/components/sections/About";
import AppsRecord from "@/components/sections/AppsRecord";
import Contact from "@/components/sections/Contact";
import Experience from "@/components/sections/Experience";
import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import Stack from "@/components/sections/Stack";
import VideoShowcase from "@/components/sections/VideoShowcase";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main" className="flex-1">
        <Hero />
        <Services />
        <About />
        <VideoShowcase />
        <AppsRecord />
        <Experience />
        <Stack />
        <Contact />
      </main>
      <Footer />
      <GsapInit />
    </>
  );
}
