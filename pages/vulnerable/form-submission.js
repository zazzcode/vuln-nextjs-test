import LabLayout from '../../components/LabLayout';
import ApiConsole from '../../components/ApiConsole';
export default function Scenario() {
  return <LabLayout title="JS-002 \u00b7 Form submission"><p>Submit the form fields below.</p><p>Endpoint: <code>/api/vulnerable-submit</code></p><ApiConsole endpoint="/api/vulnerable-submit" initialBody={{"name": "Lab user", "message": "' + (6 * 7) + '"}} /></LabLayout>;
}
