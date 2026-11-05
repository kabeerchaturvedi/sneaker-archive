import { Navbar } from './components/Navbar/Navbar';
import { Hero } from './components/Hero/Hero';
import { sneakers } from './data/sneakers';

export default function App() {
  return (
    <>
      <Navbar />
      <main id="top">
        <Hero sneakers={sneakers} />
      </main>
    </>
  );
}
