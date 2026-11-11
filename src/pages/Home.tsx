import { TopBar } from '../components/layout/TopBar';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { WhatsappFloat } from '../components/layout/WhatsappFloat';
import { Hero } from '../components/home/Hero';
import { Stats } from '../components/home/Stats';
import { Servicos } from '../components/home/Servicos';
import { ComoFunciona } from '../components/home/ComoFunciona';
import { Portfolio } from '../components/home/Portfolio';
import { Depoimentos } from '../components/home/Depoimentos';
import { ChamadaConfigurador } from '../components/home/ChamadaConfigurador';
import { Contato } from '../components/home/Contato';
import { useSmoothAnchorScroll } from '../hooks/useSmoothAnchorScroll';

export function Home() {
  useSmoothAnchorScroll();

  return (
    <>
      <TopBar />
      <Navbar variant="home" />
      <main>
        <Hero />
        <Stats />
        <Servicos />
        <ComoFunciona />
        <Portfolio />
        <Depoimentos />
        <ChamadaConfigurador />
        <Contato />
      </main>
      <Footer />
      <WhatsappFloat />
    </>
  );
}
