import { Navbar } from './components/Navbar/Navbar';
import { Hero } from './components/Hero/Hero';
import { Footer } from './components/Footer/Footer';
import { sneakers, socialLinks, ESTABLISHED_YEAR } from './data/sneakers';

export default function App() {
  return (
    <>
      <Navbar />
      <main id="top">
        <Hero sneakers={sneakers} />
      </main>
      <Footer total={sneakers.length} established={ESTABLISHED_YEAR} socialLinks={socialLinks} />
    </>
  );
}
