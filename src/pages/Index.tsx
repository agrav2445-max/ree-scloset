import { useEffect } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import LandingMarquee from "@/components/LandingMarquee";
import SeasonQuote from "@/components/SeasonQuote";
import AtelierStory from "@/components/AtelierStory";
import CategoryBanner from "@/components/CategoryBanner";
import SignatureLooks from "@/components/SignatureLooks";
import ProductGrid from "@/components/ProductGrid";
import LookFilmstrip from "@/components/LookFilmstrip";
import FittingRitual from "@/components/FittingRitual";
import ClientNotes from "@/components/ClientNotes";
import BoutiqueVisit from "@/components/BoutiqueVisit";
import SpecialOffer from "@/components/SpecialOffer";
import Footer from "@/components/Footer";
import { useLocation } from "react-router-dom";

const Index = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace("#", "");
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [hash]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main>
        <HeroSection />
        <LandingMarquee />
        <SeasonQuote />
        <AtelierStory />
        <CategoryBanner />
        <SignatureLooks />
        <ProductGrid />
        <LookFilmstrip />
        <FittingRitual />
        <ClientNotes />
        <BoutiqueVisit />
        <SpecialOffer />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
