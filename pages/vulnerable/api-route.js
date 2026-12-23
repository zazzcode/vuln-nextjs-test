import Link from 'next/link';
import LabLayout from '../../components/LabLayout';
import ApiConsole from '../../components/ApiConsole';
export default function Scenario() {
  return <LabLayout title="OS-001 · Command route"><p>This example prints a harmless marker.</p><p>Endpoint: <code>/api/vulnerable-exec</code></p><ApiConsole endpoint="/api/vulnerable-exec" initialBody={{"command": "printf zazzles-command-marker"}} /><p>Related page: <Link href="/secure/command-execution">/secure/command-execution</Link>.</p></LabLayout>;
}
