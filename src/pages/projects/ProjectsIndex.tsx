import { Github } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { allProjects } from '@/lib/projects';
import { GITHUB_URL } from '@/lib/site';

const ProjectsIndex = () => {
  return (
    <>
      <SEO
        title="Projects"
        description="Case studies of AI systems I've built: the problem, the architecture, the trade-offs and the results."
        url="/projects"
      />
      <div className="min-h-screen pt-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="curtain-reveal">
            {/* Header */}
            <div className="mb-12 text-center sm:text-left">
              <h1 className="text-4xl md:text-5xl font-bold mb-3">
                <span className="gradient-text">Projects</span>
              </h1>
              <p className="text-xl text-foreground-muted max-w-3xl leading-relaxed">
                Case studies of things I've built: the problem, the architecture, the trade-offs and the results.
              </p>
            </div>

            {allProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                {allProjects.map((project) => (
                  <ProjectCard key={project.slug} project={project} />
                ))}
              </div>
            ) : (
              <Card className="p-10 sm:p-14 mb-16 text-center bg-gradient-to-r from-purple/5 to-pink/5 border-purple/20">
                <h2 className="text-2xl font-semibold mb-3">New case studies are on the way</h2>
                <p className="text-foreground-muted mb-6 max-w-xl mx-auto">
                  In the meantime, you can browse my code on GitHub.
                </p>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                  <Button className="bg-gradient-to-r from-purple to-blue hover:from-purple-dark hover:to-blue-dark">
                    <Github className="w-4 h-4 mr-2" />
                    View my GitHub
                  </Button>
                </a>
              </Card>
            )}
          </div>
        </div>
        <Footer />
      </div>
    </>
  );
};

export default ProjectsIndex;
