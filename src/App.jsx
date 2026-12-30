import { BrowserRouter } from 'react-router-dom';

import {
  About,
  Contact,
  Experience,
  Education,
  Hero,
  Navbar,
  Tech,
  Works,
  Footer,
} from './components';
import FuturisticCursor from './components/FuturisticCursor';
import GlobalSceneCanvas from './components/canvas/GlobalScene';
import Highlights from './components/Highlights';
import Statement from './components/Statement';
import WordTunnel from './components/WordTunnel';
import Terminal from './components/Terminal';
import Preloader from './components/Preloader';
import useSmoothScroll from './utils/useSmoothScroll';
import CommandPalette from './components/CommandPalette';

/* CSS-only section divider */
const SectionDivider = () => (
  <div className="relative w-full h-px my-6 bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
);

const App = () => {
  useSmoothScroll();

  return (
    <BrowserRouter>
      <div className='relative z-0 bg-primary overflow-x-clip'>
        {/* Futuristic cursor (CSS + Canvas, no WebGL) */}
        <FuturisticCursor />
        <div className="grain" aria-hidden="true" />

        {/* Scroll-driven 3D computer */}
        <GlobalSceneCanvas />

        <Preloader />
        <CommandPalette />
        <Terminal />

        {/* Navigation */}
        <Navbar />

        {/* Liquid hero */}
        <Hero />

        {/* Statement: scroll-drawn ribbon + words lighting up */}
        <Statement />

        <About />

        <Highlights />

        <Experience />

        <SectionDivider />
        <Education />

        {/* Skills — Canvas #3: NeuralNetwork */}
        <Tech />

        <SectionDivider />
        <Works />

        {/* Finale: words fly toward you */}
        <WordTunnel />

        {/* Contact: liquid pool */}
        <div className='relative z-0'>
          <Contact />
        </div>

        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
