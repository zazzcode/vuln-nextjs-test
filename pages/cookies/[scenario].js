import Link from 'next/link';
import LabLayout from '../../components/LabLayout';
import ApiConsole from '../../components/ApiConsole';
const credentials = { username: 'alice', password: 'alice-lab-only' };
const scenarios = {
  'script-readable': { id: 'COOKIE-001' },
  'plain-transport': { id: 'COOKIE-002' },
  'misleading-name': { id: 'COOKIE-003' },
  'overridden-options': { id: 'COOKIE-005', safe: 'overridden-options' },
  'attribute-in-name': { id: 'COOKIE-006', safe: 'lowercase-attributes' },
  'replaced-header': { id: 'COOKIE-007', safe: 'replaced-header' },
  'several-cookies': { id: 'COOKIE-004' },
};
export default function CookieLab({ scenario }) {
  const example = scenarios[scenario];
  return <LabLayout title={example.id}>
    <nav className="tabs">{Object.keys(scenarios).sort((a, b) => scenarios[a].id.localeCompare(scenarios[b].id)).map((key) => <Link key={key} href={`/cookies/${key}`}>{scenarios[key].id}</Link>)}</nav>
    <p>Sign in with the same lab credentials on both routes and compare the <code>Set-Cookie</code> response headers.</p>
    <h2>First route</h2>
    <ApiConsole endpoint={`/api/cookies/unsafe/${scenario}`} initialBody={credentials} label="Sign in (first route)" />
    <h2>Second route</h2>
    <ApiConsole endpoint={`/api/cookies/safe/${example.safe ?? 'session'}`} initialBody={credentials} label="Sign in (second route)" />
  </LabLayout>;
}
export function getServerSideProps({ params }) {
  if (!Object.hasOwn(scenarios, params.scenario)) return { notFound: true };
  return { props: { scenario: params.scenario } };
}
