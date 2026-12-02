import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { projects } from "../data/portfolio";
import SectionTitle from "./SectionTitle";

// Every image in src/assets/projects/<id>/ becomes a file in that project's folder.
const files = import.meta.glob("../assets/projects/*/*.{png,jpg,jpeg,webp}", {
  eager: true,
  import: "default",
});

function shotsFor(project) {
  return Object.entries(files)
    .filter(([path]) => path.includes(`/projects/${project.id}/`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, src]) => {
      const file = path.split("/").pop();
      const key = file.replace(/\.\w+$/, "");
      const fallback = key.replace(/^\d+[-_]?/, "").replace(/[-_]/g, " ");
      return { src, file, caption: project.captions?.[key] ?? fallback };
    });
}

// The folder window: a grid of files, and a full-size view of one file.
function FolderWindow({ project, shots, onClose }) {
  const dialogRef = useRef(null);
  const [index, setIndex] = useState(null);
  const count = shots.length;
  const go = (step) => setIndex((i) => (i + step + count) % count);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    const onKey = (e) => {
      if (index === null) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    dialog.addEventListener("keydown", onKey);
    return () => dialog.removeEventListener("keydown", onKey);
  });

  const shot = index === null ? null : shots[index];

  return (
    <dialog
      ref={dialogRef}
      className="folder-window"
      aria-label={`${project.name} screenshots`}
      onClose={onClose}
      onCancel={(e) => {
        // First Escape returns to the file list, the second one closes the folder.
        if (index !== null) {
          e.preventDefault();
          setIndex(null);
        }
      }}
      onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()}
    >
      <header className="folder-window__bar">
        <nav className="folder-window__path" aria-label="Location">
          <Icon icon="ph:folder-open-duotone" aria-hidden="true" />
          {shot ? (
            <>
              <button type="button" onClick={() => setIndex(null)}>
                {project.folder}
              </button>
              <Icon icon="ph:caret-right-bold" aria-hidden="true" className="sep" />
              <span>{shot.file}</span>
            </>
          ) : (
            <span>
              {project.folder} <small>{count} files</small>
            </span>
          )}
        </nav>
        <button
          type="button"
          className="folder-window__close"
          onClick={() => dialogRef.current.close()}
          aria-label="Close folder"
        >
          <Icon icon="ph:x-bold" />
        </button>
      </header>

      {shot ? (
        <div className="folder-window__view">
          <img src={shot.src} alt={`${project.name}: ${shot.caption}`} />
          <footer>
            <button type="button" className="folder-window__back" onClick={() => setIndex(null)}>
              <Icon icon="ph:squares-four-bold" /> All files
            </button>
            <p>
              <strong>{shot.caption}</strong>
              <span>
                {index + 1} of {count}
              </span>
            </p>
            <div className="folder-window__nav">
              <button type="button" onClick={() => go(-1)} aria-label="Previous screenshot">
                <Icon icon="ph:arrow-left-bold" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next screenshot">
                <Icon icon="ph:arrow-right-bold" />
              </button>
            </div>
          </footer>
        </div>
      ) : (
        <ul className="folder-window__grid">
          {shots.map((s, i) => (
            <li key={s.src} style={{ "--i": i }}>
              <button type="button" onClick={() => setIndex(i)}>
                <img src={s.src} alt="" loading="lazy" />
                <span className="folder-window__name">
                  <Icon icon="ph:image-duotone" aria-hidden="true" />
                  {s.caption}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  );
}

// A folder with the first screenshots peeking out of it.
function Folder({ project, shots, onOpen }) {
  const peek = shots.slice(0, 3);
  return (
    <button
      type="button"
      className="folder"
      onClick={onOpen}
      disabled={!shots.length}
      aria-label={`Open ${project.folder} folder, ${shots.length} screenshots`}
    >
      <span className="folder__back" aria-hidden="true" />
      <span className="folder__papers" aria-hidden="true">
        {peek.map((s, i) => (
          <img key={s.src} src={s.src} alt="" style={{ "--i": i }} loading="lazy" />
        ))}
      </span>
      <span className="folder__front">
        <span className="folder__label">
          <Icon icon="ph:folder-simple-duotone" aria-hidden="true" />
          {project.folder}
        </span>
        <span className="folder__count">
          {shots.length ? `${shots.length} screenshots` : "Screenshots coming soon"}
          {shots.length > 0 && <Icon icon="ph:arrow-up-right-bold" aria-hidden="true" />}
        </span>
      </span>
    </button>
  );
}

function Project({ project }) {
  const shots = shotsFor(project);
  const [open, setOpen] = useState(false);

  return (
    <article className="project reveal">
      <div className="project__gallery">
        <Folder project={project} shots={shots} onOpen={() => setOpen(true)} />
      </div>

      <div className="project__info">
        <header>
          <h3>{project.name}</h3>
          <p className="project__meta">
            {project.company} · {project.period}
          </p>
        </header>
        <p className="project__summary">{project.summary}</p>
        <h4>What I built</h4>
        <ul className="project__points">
          {project.contributions.map((c) => (
            <li key={c}>
              <Icon icon="ph:check-bold" aria-hidden="true" />
              {c}
            </li>
          ))}
        </ul>
        <ul className="chips chips--small">
          {project.stack.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>

      {open && <FolderWindow project={project} shots={shots} onClose={() => setOpen(false)} />}
    </article>
  );
}

function Projects() {
  return (
    <section id="projects" className="section section--tinted">
      <div className="container">
        <SectionTitle
          title="Selected Projects"
          lead="Two systems I build and maintain day to day. Open a folder to browse the screenshots."
        />
        <div className="projects">
          {projects.map((project) => (
            <Project key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Projects;
