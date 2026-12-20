import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import type { Health } from '@ceao/shared';
import { getHealth } from './api.ts';
import { Button } from './components/Button.tsx';
import { text } from './text/index.ts';

export function Home() {
  const { data, isError, isFetching, refetch } = useQuery({ queryKey: ['health'], queryFn: getHealth, retry: false });
  return (
    <>
      <title>Ceao</title>
      <section className="hero">
        <h1>{text.home.title}</h1>
        <p>{text.home.intro}</p>
      </section>
      <section className="card" aria-live="polite">
        {isError ? (
          <div className="notice"><h2>{text.home.unreachable}</h2><p>{text.home.unreachableHelp}</p></div>
        ) : data ? <Status health={data} /> : <p>{text.home.checking}</p>}
        <Button onClick={() => refetch()} aria-disabled={isFetching}>{text.home.again}</Button>
      </section>
    </>
  );
}

function Status({ health }: { health: Health }) {
  const parts = [[text.home.server, 'ok'], [text.home.database, health.database], [text.home.jobs, health.jobs]] as const;
  return (
    <ul className="status">
      {parts.map(([name, state]) => (
        <li key={name}>{name}<strong className={state}>{text.home[state]}</strong></li>
      ))}
    </ul>
  );
}

export function NotFound() {
  return (
    <section className="hero">
      <title>{`${text.notFound.title} · Ceao`}</title>
      <h1>{text.notFound.title}</h1>
      <p>{text.notFound.help}</p>
      <Link to="/">{text.notFound.home}</Link>
    </section>
  );
}
