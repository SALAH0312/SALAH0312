// Lit les données publiques GitHub et les enregistre dans profile/data/github.json.
import fs from 'node:fs';
const ici = new URL('./', import.meta.url);
const { utilisateur } = JSON.parse(fs.readFileSync(new URL('config.json', ici)));
const jeton = process.env.GITHUB_TOKEN;
if (!jeton) { console.log('GITHUB_TOKEN absent : aucune donnée lue.'); process.exit(0); }
const query = `query($u:String!){user(login:$u){
  contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}
  pullRequests{totalCount} issues{totalCount}
  repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount nodes{stargazerCount languages(first:20,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`;
const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${jeton}`, 'content-type': 'application/json', 'user-agent': 'profile-cards' }, body: JSON.stringify({ query, variables: { u: utilisateur } }) });
const j = await r.json();
if (!r.ok || j.errors || !j.data?.user) throw new Error(`GitHub a répondu ${r.status} : ${JSON.stringify(j.errors ?? j)}`);
const u = j.data.user, langues = {};
for (const d of u.repositories.nodes) for (const e of d.languages.edges) langues[e.node.name] = (langues[e.node.name] ?? 0) + e.size;
const niveau = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const donnees = {
  stats: { commits: u.contributionsCollection.totalCommitContributions, PRs: u.pullRequests.totalCount, issues: u.issues.totalCount, stars: u.repositories.nodes.reduce((s, d) => s + d.stargazerCount, 0), repos: u.repositories.totalCount },
  langues, total: u.contributionsCollection.contributionCalendar.totalContributions,
  semaines: u.contributionsCollection.contributionCalendar.weeks.map((s) => s.contributionDays.map((d) => ({ date: d.date, n: d.contributionCount, niveau: niveau[d.contributionLevel] }))),
};
fs.mkdirSync(new URL('data/', ici), { recursive: true });
fs.writeFileSync(new URL('data/github.json', ici), JSON.stringify(donnees));
console.log(donnees.stats, 'contributions :', donnees.total);
