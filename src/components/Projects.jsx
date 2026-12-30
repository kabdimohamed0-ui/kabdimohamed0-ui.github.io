import React from 'react';
import { projects } from '../data';
import SectionHeading from './SectionHeading';
import ProjectVisual from './ProjectVisual';
import Icon from './Icon';

export default function Projects() {
  return (
    <section className="projects-section section-dark" id="projects">
      <div className="content-shell">
        <div className="projects-heading-row">
          <SectionHeading index="03" label="SELECTED BUILDS" title={<>Ideas becoming<br /><em>real things.</em></>} light />
          <p className="projects-intro">A selection of concepts and applications I'm actively shaping. Each project is a chance to learn, solve and build with purpose.</p>
        </div>
        <div className="projects-list">
          {projects.map((project) => (
            <article className={`project-card project-${project.theme}`} key={project.number}>
              <div className="project-info">
                <div className="project-meta"><span>PROJECT / {project.number}</span><span className="project-status"><i /> {project.status}</span></div>
                <p className="project-type">{project.type}</p>
                <h3>{project.name}</h3>
                <p className="project-description">{project.description}</p>
                <div className="project-stack">{project.stack.map((tech) => <span key={tech}>{tech}</span>)}</div>
                <div className="project-bottom"><span>{project.label}</span><span className="project-arrow"><Icon name="arrow" size={17} /></span></div>
              </div>
              <ProjectVisual theme={project.theme} />
            </article>
          ))}
        </div>
        <div className="project-disclaimer"><Icon name="spark" size={16} /> Project previews are visual concepts. Both builds are currently in development.</div>
      </div>
    </section>
  );
}
