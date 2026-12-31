import { useCallback, useState } from 'react';
import type { LanguageId } from './content';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Journey } from './components/Journey';
import { Medicine } from './components/Medicine';
import { Manifesto } from './components/Manifesto';
import { Nav } from './components/Nav';
import { OffChain } from './components/OffChain';
import { Profile } from './components/Profile';
import { Projects, type ProjectFilter } from './components/Projects';
import { Skills } from './components/Skills';

export default function App() {
  // Le filtre des projets est partagé : cliquer un langage dans « Compétences » filtre « Projets ».
  const [filter, setFilter] = useState<ProjectFilter>('all');

  const pickLanguage = useCallback((id: LanguageId) => {
    setFilter(id);
    document.getElementById('projets')?.scrollIntoView({ block: 'start' });
  }, []);

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Manifesto />
        <Profile />
        <Medicine />
        <Skills onPickLanguage={pickLanguage} />
        <Projects filter={filter} onFilter={setFilter} />
        <Journey />
        <OffChain />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
