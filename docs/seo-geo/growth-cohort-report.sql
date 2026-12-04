-- Bind :from and :to to UTC date-times (inclusive start, exclusive end).
-- Bun SQLite (default binding mode): statement.all({ ':from': startUtc, ':to': endUtc }).
-- One row per landing group. Sessions are anonymous same-tab cohorts, not people.
with cohort as (
  select * from growth_sessions where started_at >= :from and started_at < :to
), flags as (
  select s.id,
    max(case when e.event = 'page_view' and e.surface = 'workspace' then 1 else 0 end) as workspace_view,
    max(case when e.event = 'example_open' then 1 else 0 end) as example_open,
    max(case when e.event = 'demo_start' and e.detail = 'example' then 1 else 0 end) as example_demo_start,
    max(case when e.event = 'demo_start' then 1 else 0 end) as demo_start,
    max(case when e.event = 'relation_analysis_started' and e.surface = 'content' then 1 else 0 end) as finder_lookup,
    max(case when e.event = 'relation_analysis_success' and e.surface = 'content' and e.detail in ('direct','citation_path','coupling','co_citation') then 1 else 0 end) as finder_citation_evidence,
    max(case when e.event = 'relation_analysis_started' and e.surface = 'workspace' then 1 else 0 end) as workspace_lookup,
    max(case when e.event = 'relation_analysis_started' then 1 else 0 end) as analysis_start,
    max(case when e.event = 'relation_analysis_success' then 1 else 0 end) as any_path,
    max(case when e.event = 'relation_analysis_success' and e.detail in ('direct','citation_path','coupling','co_citation') then 1 else 0 end) as citation_evidence,
    max(case when e.event = 'relation_analysis_success' and e.detail = 'semantic_bridge' then 1 else 0 end) as semantic_bridge,
    max(case when e.event = 'relation_analysis_no_path' then 1 else 0 end) as no_path,
    max(case when e.event = 'relation_analysis_failed' then 1 else 0 end) as failed,
    max(case when e.event = 'relation_analysis_failed' and e.detail = 'rate_limited' then 1 else 0 end) as rate_limited,
    max(case when e.event = 'relation_analysis_failed' and e.detail = 'timeout' then 1 else 0 end) as timeout,
    max(case when e.event = 'new_paper_opened' then 1 else 0 end) as new_paper,
    max(case when e.event = 'github_outbound' then 1 else 0 end) as github_outbound
  from cohort s left join growth_events e on e.session_id = s.id group by s.id
)
select s.channel, s.source, s.campaign, s.locale, s.landing_surface, s.landing_path,
  count(*) as arrival_sessions,
  sum(f.workspace_view) as workspace_views, sum(f.example_open) as example_opens,
  sum(f.example_demo_start) as example_demo_starts, sum(f.demo_start) as demo_starts,
  sum(f.finder_lookup) as finder_lookup_sessions, sum(f.finder_citation_evidence) as finder_citation_evidence_sessions,
  sum(f.workspace_lookup) as workspace_lookup_sessions,
  sum(f.analysis_start) as analyses_started, sum(f.any_path) as analyses_with_path,
  sum(f.citation_evidence) as with_citation_evidence, sum(f.semantic_bridge) as with_semantic_bridge,
  sum(f.no_path) as with_no_path, sum(f.failed) as with_error,
  sum(f.rate_limited) as with_rate_limit, sum(f.timeout) as with_timeout,
  sum(f.new_paper) as with_new_paper_opened,
  sum(max(f.citation_evidence, f.new_paper)) as qualified_sessions,
  sum(f.github_outbound) as github_outbound_sessions
from cohort s join flags f on f.id = s.id
group by s.channel, s.source, s.campaign, s.locale, s.landing_surface, s.landing_path
order by arrival_sessions desc, s.channel, s.source, s.locale, s.landing_path;
