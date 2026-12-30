import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';

//import css in order
import 'normalize.css';
import 'bootstrap/dist/css/bootstrap.css';
import './style.css';
import './realm/ember.css';

//import components
import Navbar from './components/navbar/Navbar';
import MatrixBackground from './components/background/MatrixBackground';
import Intro from './components/intro/Intro';
import Profile from './components/profile/Profile';
import Experiences from './components/experiences/Experiences';
import ProjectsSection from './components/projects/ProjectsSection';
import EmulatorSection from './components/emulator/EmulatorSection';
import Contact from './components/contact/Contact';
import LazySection from './components/shared/LazySection';
import EmberBackground from './realm/EmberBackground';
import HomeServerSection from './realm/HomeServerSection';
import RealmOverlay from './realm/RealmOverlay';
import { currentTheme } from './realm/realm';

const App: React.FC = () => {
    const [showMatrixBackground, setShowMatrixBackground] = useState(false);
    const [theme, setTheme] = useState(currentTheme);

    // The menu changes the look on the page itself; follow it
    useEffect(() => {
        const observer = new MutationObserver(() => setTheme(currentTheme()));
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const userAgent = window.navigator.userAgent;
        const isFirefox = /firefox/i.test(userAgent) && !/seamonkey/i.test(userAgent);
        document.documentElement.setAttribute("data-browser", isFirefox ? "firefox" : "default");

        let timeoutId: number | null = null;
        const frameId = window.requestAnimationFrame(() => {
            timeoutId = window.setTimeout(() => {
                setShowMatrixBackground(true);
            }, 0);
        });

        return () => {
            window.cancelAnimationFrame(frameId);
            if (timeoutId !== null) {
                window.clearTimeout(timeoutId);
            }
            document.documentElement.removeAttribute("data-browser");
        };
    }, []);

    return (
        <React.Fragment>
            {theme === 'ember' ? <EmberBackground /> : showMatrixBackground ? <MatrixBackground /> : null}
            {theme === 'ember' ? <RealmOverlay /> : null}
            <a className="skip-link" href="#main-content">
                Skip to main content
            </a>
            <div className="app-content">
                <Navbar />
                <main id="main-content" className="app-main">
                    <Intro />
                    <LazySection minHeight={700} revealOnEvent="reveal-profile">
                        <Profile />
                    </LazySection>
                    <LazySection minHeight={900} revealOnEvent="reveal-experiences">
                        <Experiences />
                    </LazySection>
                    <LazySection minHeight={400} revealOnEvent="reveal-projects">
                        <ProjectsSection />
                    </LazySection>
                    <LazySection minHeight={900} revealOnEvent="reveal-homeserver">
                        <HomeServerSection />
                    </LazySection>
                    <EmulatorSection />
                    <Contact />
                </main>
            </div>
        </React.Fragment>
    );
};

const root = document.getElementById('root');
if (root) {
    ReactDOM.createRoot(root).render(<App />);
}
