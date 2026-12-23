import Link from 'next/link';
import LabLayout from '../../components/LabLayout';
import ApiConsole from '../../components/ApiConsole';
export default function Scenario() {
  return <LabLayout title="FS-001 · File route"><p>This example reads the lab package metadata.</p><p>Endpoint: <code>/api/vulnerable-file-read</code></p><ApiConsole endpoint="/api/vulnerable-file-read" initialBody={{"filePath": "./package.json"}} /><p>Related page: <Link href="/secure/file-access">/secure/file-access</Link>.</p></LabLayout>;
}
