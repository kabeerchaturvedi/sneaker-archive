import { BackgroundGrid } from './components/BackgroundGrid/BackgroundGrid';
import { Navbar } from './components/Navbar/Navbar';
import { Hero } from './components/Hero/Hero';
import { sneakers } from './data/sneakers';

export default function App() {
  return (
    <>
      <BackgroundGrid />
      <Navbar count={sneakers.length} />
      <main id="top">
        <Hero sneakers={sneakers} />
      </main>
    </>
  );
}
