import Image from "next/image";
import { ProjectPlot } from "./Figures";

/** A project's screenshot when `image` is set in data/projects.js, its schematic figure otherwise. */
export default function ProjectVisual({ project, labels, priority = false }) {
  if (project.image) {
    return (
      <Image
        src={project.image}
        alt={project.title}
        width={1600}
        height={1000}
        sizes="(max-width: 900px) 100vw, 640px"
        priority={priority}
        style={{ width: "100%", height: "auto" }}
      />
    );
  }
  return <ProjectPlot project={project} labels={labels} />;
}
