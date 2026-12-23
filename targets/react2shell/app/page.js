async function echo(formData) {
  'use server';
  // Ordinary Server Action. Keep application processing benign.
  console.log('Zazzles lab echo:', String(formData.get('message') || '').slice(0, 200));
}
export default function React2ShellTarget() {
  return <main>
    <p>Zazzles vulnerability lab / SCA-001</p>
    <h1>React2Shell</h1>
    <p>Lab target: Next.js 16.5.3, React 19.0.0, App Router, Node runtime.</p>
    <p>Run only in an isolated local environment.</p>
    <form action={echo}><label>Benign Server Action message <input name="message" defaultValue="Hello lab" /></label> <button>Submit</button></form>
    <p><a href="http://127.0.0.1:3000">Main lab</a></p>
  </main>;
}
