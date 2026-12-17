import { q } from "./db";

export type Child = {
  id: string; nickname: string; age_range: string; avatar: string; level: number; comm: string[]; sense: string[]; plan: string[];
};
const COLS = "id, nickname, age_range, avatar, level, comm, sense, plan";

export const listChildren = (accountId: string) =>
  q<Child>(`select ${COLS} from ausym.children where account_id=$1 order by created_at`, [accountId]);

export async function getChild(accountId: string, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return (await q<Child>(`select ${COLS} from ausym.children where account_id=$1 and id=$2`, [accountId, id]))[0] ?? null;
}

export type Stats = { child_id: string; stars: number; retries: number; started: number; finished: number };
export const statsFor = (accountId: string) =>
  q<Stats>(
    `select c.id child_id,
       count(*) filter (where e.outcome='correct')::int stars,
       count(*) filter (where e.outcome='retry')::int retries,
       count(*) filter (where e.outcome='started')::int started,
       count(*) filter (where e.outcome='finished')::int finished
     from ausym.children c left join ausym.learning_events e on e.child_id=c.id
     where c.account_id=$1 group by c.id`,
    [accountId]
  );

const TZ = process.env.APP_TZ || "Asia/Kolkata";

export const listWords = (childId: string) =>
  q<{ id: string; label: string }>("select id, label from ausym.custom_words where child_id=$1 order by created_at", [childId]);

export async function totalStars(childId: string) {
  const [r] = await q<{ n: number }>("select count(*)::int n from ausym.learning_events where child_id=$1 and outcome='correct'", [childId]);
  return r.n;
}

/** Activities this child has finished today (in the app's time zone). */
export async function finishedToday(childId: string) {
  const rows = await q<{ activity: string }>(
    `select distinct activity from ausym.learning_events
     where child_id=$1 and outcome='finished' and (created_at at time zone $2)::date = (now() at time zone $2)::date`,
    [childId, TZ]
  );
  return rows.map((r) => r.activity);
}

/** Gentle level suggestion: only a suggestion for the grown-up, never applied automatically. */
export async function levelHint(childId: string, level: number) {
  const [r] = await q<{ correct: number; retry: number }>(
    `select count(*) filter (where outcome='correct')::int correct, count(*) filter (where outcome='retry')::int retry
     from (select outcome from ausym.learning_events where child_id=$1 and level=$2 and outcome in ('correct','retry')
           order by created_at desc limit 30) t`,
    [childId, level]
  );
  return level < 4 && r.correct >= 12 && r.retry <= r.correct * 0.15;
}
