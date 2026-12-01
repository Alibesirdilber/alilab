export const meta = {
  title: "AliLab — My Digital Workshop",
  description: "AliLab is the personal technology portfolio of Ali Beşir Dilber, an Electrical and Electronics Engineering student exploring programming, electronics and web development.",
  lang: "en"
};
export const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Ali Beşir Dilber",
  "description": "Electrical and Electronics Engineering student interested in programming and technology.",
  "url": "https://alilab.bycasso.com",
  "email": "alibesirdilber@icloud.com",
  "sameAs": ["https://github.com/Alibesirdilber"]
};
const skills = [{
  title: "Programming",
  tag: "01 / CODE",
  items: ["C", "Python · learning"]
}, {
  title: "Electronics",
  tag: "02 / BUILD",
  items: ["Arduino", "Embedded Systems"]
}, {
  title: "Web Development",
  tag: "03 / WEB",
  items: ["HTML", "CSS", "JavaScript · learning"]
}];
export default function Home() {
  return <>
      <header className="topbar">
        <nav className="nav wrap" aria-label="Main navigation">
          <a className="brand" href="#home">Ali<span>Lab</span></a>
          <div className="navlinks">
            <a href="#about">About</a>
            <a href="#projects">Projects</a>
            <a href="#experiments">Experiments</a>
            <a href="#skills">Learning</a>
            <a href="#contact">Contact</a>
          </div>
        </nav>
      </header>
      <main>
        <section className="hero" id="home">
          <div className="wrap rise">
            <div className="eyebrow">AliLab · My Digital Workshop</div>
            <h1>HELLO, WORLD.<br />I’m <em>Ali Beşir Dilber.</em></h1>
            <p className="role">Electrical &amp; Electronics Engineering Student | Tech Enthusiast</p>
            <div className="terminal" aria-label="Terminal: AliLab ready"><span className="terminal-prompt">ali@lab</span><span className="terminal-path">:~$</span> <span className="terminal-command">explore --build --learn</span><span className="terminal-cursor" aria-hidden="true">▋</span></div>
            <p>A personal workshop for the things I’m learning, building, and curious enough to take apart.</p>
            <div className="actions">
              <a className="button primary" href="#projects">Explore My Projects <span aria-hidden="true">↘</span></a>
              <a className="button secondary" href="#about">About Me</a>
            </div>
            <p className="eyebrow" style={{
            marginTop: 38,
            letterSpacing: '.08em',
            textTransform: 'none'
          }}>“Debugging life, one line at a time.”</p>
          </div>
        </section>
        <section className="section" id="about">
          <div className="wrap about-grid">
            <div>
              <div className="eyebrow">A little about me</div>
              <h2>Learning by making.</h2>
            </div>
            <div>
              <p>I’m an Electrical and Electronics Engineering student with a growing interest in programming and technology. AliLab is where I share projects, explore ideas, and document what I’m learning—one experiment at a time.</p>
              <p className="about-note">Still learning, always curious. This is a work in progress, just like the best projects.</p>
            </div>
          </div>
        </section>
        <section className="section" id="projects">
          <div className="wrap">
            <div className="eyebrow">Selected work · 01</div>
            <h2>Projects</h2>
            <p className="section-intro">A first project from the workshop.</p>
            <article className="project-card">
              <div>
                <div className="eyebrow">Featured project</div>
                <h3>Ne Yapsak?</h3>
                <p>An activity discovery platform designed to help people find interesting things to do.</p>
                <p style={{
                marginTop: 20
              }}>
                  <a className="text-link" href="https://neyapsak.bycasso.com" target="_blank" rel="noreferrer">Visit Ne Yapsak? ↗</a>
                </p>
              </div>
              <div className="project-mark" aria-hidden="true">N?</div>
            </article>
          </div>
        </section>
        <section className="section" id="skills">
          <div className="wrap">
            <div className="eyebrow">Tools in progress</div>
            <h2>Learning journey</h2>
            <p className="section-intro">A snapshot of the technologies I’m exploring and building familiarity with.</p>
            <div className="skill-grid">{skills.map(s => <article className="skill" key={s.title}>
                <small>{s.tag}</small>
                <h3>{s.title}</h3>
                <div className="chips">{s.items.map(i => <span className="chip" key={i}>{i}</span>)}</div>
              </article>)}</div>
          </div>
        </section>
        <section className="section" id="experiments">
          <div className="wrap">
            <div className="eyebrow">Workbench / open-ended</div>
            <h2>Experiments</h2>
            <div className="experiment-box">
              <h3>Room for what’s next.</h3>
              <p>Arduino builds, electronics explorations, Python practice, and other programming experiments will find a home here as they take shape.</p>
            </div>
          </div>
        </section>
        <section className="section" id="contact">
          <div className="wrap contact-row">
            <div>
              <div className="eyebrow">Have an idea or a question?</div>
              <h2>Let’s connect.</h2>
              <p className="section-intro" style={{
              marginBottom: 0
            }}>I’m happy to hear from you.</p>
            </div>
            <div>
              <a className="contact-address" href="mailto:alibesirdilber@icloud.com">alibesirdilber@icloud.com</a>
              <p>
                <a className="text-link" href="https://github.com/Alibesirdilber" target="_blank" rel="noreferrer">GitHub profile ↗</a>
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="wrap footer-inner">
          <span>AliLab · My Digital Workshop</span>
          <span>Debugging life, one line at a time.</span>
        </div>
      </footer>
    </>;
}
