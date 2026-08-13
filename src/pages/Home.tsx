import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { WhatsappFloat } from '../components/layout/WhatsappFloat';
import { Hero } from '../components/home/Hero';
import { Stats } from '../components/home/Stats';
import { Sobre } from '../components/home/Sobre';
import { Servicos } from '../components/home/Servicos';
import { Portfolio } from '../components/home/Portfolio';
import { Depoimentos } from '../components/home/Depoimentos';
import { Contato } from '../components/home/Contato';
import { useSmoothAnchorScroll } from '../hooks/useSmoothAnchorScroll';

export function Home() {
  useSmoothAnchorScroll();

  return (
    <>
      <Navbar variant="home" />
      <Hero />
      <Stats />
      <Sobre />
      <Servicos />
      <Portfolio />
      <Depoimentos />
      <Contato />
      <Footer />
      <WhatsappFloat />
    </>
  );
}
