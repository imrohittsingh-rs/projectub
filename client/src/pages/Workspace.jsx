import { useParams } from 'react-router-dom'
import ProjectDetails from '../components/ProjectDetails'

// Workspace is the project-level view; keying by projectId resets state cleanly on navigation
const Workspace = () => {
  const { projectId } = useParams()
  return <ProjectDetails key={projectId} />
}

export default Workspace
