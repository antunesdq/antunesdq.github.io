// Profile data for the whole site. After editing, run: node app/build.mjs
// Rule: the inData Labs client is never named. It is always "a digital health company".
window.PROFILE = {
  name: 'Matheus Duque',
  handle: 'antunesdq',
  site: 'https://www.antunesdq.me', // used for link previews
  title: 'Data & MLOps Engineer',
  location: 'Sweden',
  employer: 'Truecaller', // used only for search-engine metadata
  photo: 'images/Matt.jpg',
  focus: 'Data platforms on GCP and Databricks, ML and LLM platforms on Databricks',
  about: 'I build the pipelines, quality gates and ML platforms that other teams rely on, on BigQuery, Airflow and dbt and on Databricks on AWS.',
  // Plain-language summary for people who do not know data tooling (recruiters, search engines, AI assistants)
  plain: {
    what: 'I am a data and machine-learning platform engineer. I build the systems that move a company\'s data reliably and that let its teams train, test and run AI models safely.',
    recent: 'Leading the data engineering team behind ads and recommendations at Truecaller, and building a platform that checks the quality of AI-generated answers for a digital health company.'
  },
  // One line per section: the point a skimming reader should take away
  takeaways: {
    sql: 'Pick any skill and see where I actually used it.',
    dash: 'Eight years, from logistics intern in Brazil to leading a data team in Sweden.',
    pipe: 'Each role moved one step closer to platforms that other teams build on.',
    projects: 'A warehouse drone app from Scania, an editor extension from my spare time, and a taste of two platforms from work.',
    models: 'Three platforms in production, each one turning months or weeks of work into days or minutes.'
  },
  // Practical questions a recruiter asks, shown as a query in the SQL editor
  faq: [
    { q: 'What roles are you open to?', a: 'Staff or Lead Data Engineer, or MLOps / ML and AI Platform Engineer.' },
    { q: 'Where do you work from?', a: 'Remote only, based in Sweden.' },
    { q: 'Are you available?', a: 'Not actively looking, but open to a conversation about the right role.' },
    { q: 'Do you need visa sponsorship?', a: 'No. I have Swedish residence and can work in Sweden without sponsorship.' },
    { q: 'Which languages do you work in?', a: 'English and Portuguese fluently, Spanish at an advanced level, Swedish at a basic level.' }
  ],
  links: [
    { channel: 'email', value: 'antunesdq@gmail.com', url: 'mailto:antunesdq@gmail.com' },
    { channel: 'github', value: 'github.com/antunesdq', url: 'https://github.com/antunesdq' },
    { channel: 'linkedin', value: 'linkedin.com/in/antunesdq', url: 'https://linkedin.com/in/antunesdq' }
  ],
  kpis: [
    { label: 'Years in data and software', value: '8' },
    { label: 'Platforms in production', value: '3' },
    { label: 'Engineers led', value: '4' },
    { label: 'Clouds', value: 'GCP + AWS' }
  ],
  // uses: skills applied in that role, platform or project. It feeds the skill lookup in the SQL editor;
  // every name must match a skill below.
  // In start-date order. stack: gcp | dbx | aws | power.  status: done | active | scheduled.
  roles: [
    { id: 'early', uses: ['Python', 'SQL', 'Power BI', 'AWS', 'Pandas'], task: 'scania_logistics', title: 'Logistics and data roles (five positions)', company: 'Scania Latin America', place: 'Brazil and Sweden',
      start: '2018-05', end: '2022-08', status: 'done', stack: 'power',
      summary: 'From engineering intern to logistics developer: automating and digitalising logistics, first in Brazil and then in Sweden.',
      bullets: ['Logistics Developer, Sweden (Aug 2021 to Aug 2022): ran projects and forums with production units in Brazil, the Netherlands, Sweden and France, and started agile ways of working in the team',
        'Data Analyst, Brazil (Mar 2021 to Aug 2021): digitalisation and automation with the data governance and digital office teams',
        'Process Analyst, Brazil (Mar 2020 to Mar 2021): tools in Python, Power BI and AWS that keep the logistics flow stable and reduce cost',
        'Technician, Brazil (Oct 2018 to Mar 2020): automated processes with Python and Oracle SQL; warehouse assessments in Brazil, Sweden and the Netherlands',
        'Engineer Intern, Brazil (May 2018 to Oct 2018): Power BI dashboards and Python forecasts of warehouse occupation'] },
    { id: 'lead', uses: ['Python', 'SQL', 'Power BI'], task: 'team_leader', title: 'Team Leader, Supply Chain Developer', company: 'Scania Sverige', place: 'Södertälje, Sweden',
      start: '2022-08', end: '2024-01', status: 'done', stack: 'aws',
      summary: 'Led a digitalisation and automation team for global in-house logistics.',
      bullets: ['Responsible for solutions used worldwide', 'Connected all production units'] },
    { id: 'mlops', uses: ['Python', 'Databricks', 'MLflow', 'Apache Spark', 'AWS', 'Docker'], task: 'mlops_scania', title: 'Software Developer, MLOps', company: 'Scania Sverige', place: 'Södertälje, Sweden',
      start: '2024-02', end: '2026-04', status: 'done', stack: 'dbx',
      summary: 'DataOps, ModelOps and DevOps (MLOps) for Autonomous Solutions.',
      bullets: ['Drove the MLOps initiative for autonomous-driving teams', 'Cut the time to create a new model from months to days', 'Established a single source of truth for datasets, models and experiment results'] },
    { id: 'llm', uses: ['Python', 'SQL', 'FastAPI', 'Databricks', 'MLflow', 'Unity Catalog', 'MCP', 'LLM evaluation', 'PostgreSQL', 'SQLAlchemy', 'Terraform', 'AWS', 'Google Cloud', 'GitHub Actions', 'Claude', 'Gemini', 'JavaScript'], task: 'llm_platform', title: 'MLOps Engineer', company: 'inData Labs', place: 'Sweden',
      start: '2026-04', end: null, status: 'active', stack: 'dbx',
      summary: 'Working with a digital health company on the platform it uses to evaluate LLM outputs.',
      bullets: ['Main contributor to an LLM-as-a-judge platform: a FastAPI service on Databricks Apps, available through REST and MCP', 'Built the platform\'s MCP server, so AI agents can use the same operations as the REST API', 'Built the evaluation dataset API and a prompt registry API and web UI on MLflow and Unity Catalog', 'Cut the load time of a 974-row evaluation from 106 s to 2 s on repeat reads by indexing MLflow traces in Postgres', 'Turned a research prototype that ran on one laptop into a deployed service', 'Wrote Terraform for service identities, permissions, databases and cross-cloud storage access', 'Led the technical evaluation and architecture for a human labelling platform for LLM outputs'] },
    { id: 'consult', uses: ['Python', 'SQL', 'BigQuery', 'Airflow', 'dbt', 'Google Cloud', 'GitHub Actions'], task: 'data_foundation', title: 'Data Foundation Lead (Consultant)', company: 'Uppdraget, at Truecaller', place: 'Sweden',
      start: '2026-09', end: '2026-12', status: 'done', stack: 'gcp',
      summary: 'Leading the data engineering team that owns the data pipelines behind ads and recommendations.',
      bullets: ['Defined the team\'s target architecture and roadmap, and merged two groups of data engineers into one team', 'Built a deployment quality gate: dbt-enforced data contracts, tiers, SLAs and offline CI tests on synthetic data', 'Built health monitoring that turns failures into incidents, and an AI triage agent that diagnoses them', 'Led the design of a company-wide catalogue of data products with owners, lineage and health', 'Led the audit and redesign of the pipeline that scores user interest and intent', 'Privacy champion: mapped personal data and led the move of ML feature pipelines to per-user encryption'] },
    { id: 'staff', task: 'staff_engineer', title: 'Staff Data Engineer, Data Foundation Lead', company: 'Truecaller', place: 'Sweden',
      start: '2027-01', end: null, status: 'scheduled', stack: 'gcp',
      summary: 'Joining Truecaller directly to keep leading the same team. Planned for the first half of 2027.',
      bullets: ['Take the per-user encrypted ML feature pipelines into production', 'Roll out the redesigned interest and intent scoring pipeline', 'Build a new pipeline for partner conversion events', 'Merge the data product catalogue and the triage agent into one product'] }
  ],
  // level: 1 to 5 (0 = not rated).  icon: a file in icons/, or omitted to show initials.
  // tone: 'dark' marks a black logo (inverted on the dark theme); tone: 'light' a white one (inverted on the light theme).
  // The Home stack card shows level 4 and 5, plus unrated skills marked core: true.
  // core: true also puts a skill first in the dashboard's strongest-skills list.
  skills: [
    { name: 'Python', cat: 'Programming languages', level: 5, icon: 'python.svg', core: true },
    { name: 'SQL', cat: 'Programming languages', level: 5, core: true },
    { name: 'YAML', cat: 'Programming languages', level: 5, icon: 'YAML.svg' },
    { name: 'Markdown', cat: 'Programming languages', level: 5, icon: 'Markdown.svg', tone: 'dark' },
    { name: 'Java', cat: 'Programming languages', level: 3, icon: 'java.svg' },
    { name: 'Kotlin', cat: 'Programming languages', level: 3, icon: 'Kotlin.svg' },
    { name: 'JavaScript', cat: 'Programming languages', level: 2, icon: 'JavaScript.svg' },
    { name: 'TypeScript', cat: 'Programming languages', level: 2, icon: 'TypeScript.svg' },
    { name: 'Databricks', cat: 'Cloud & DevOps', level: 5, icon: 'databricks.svg', core: true },
    { name: 'AWS', cat: 'Cloud & DevOps', level: 4, icon: 'AWS.svg', core: true },
    { name: 'Docker', cat: 'Cloud & DevOps', level: 4, icon: 'Docker.svg' },
    { name: 'Linux', cat: 'Cloud & DevOps', level: 4, icon: 'Linux.svg' },
    { name: 'Terraform', cat: 'Cloud & DevOps', level: 4, icon: 'HashiCorp Terraform.svg', core: true },
    { name: 'Google Cloud', cat: 'Cloud & DevOps', level: 4, icon: 'Google Cloud.svg', core: true },
    { name: 'Azure', cat: 'Cloud & DevOps', level: 2, icon: 'Azure.svg' },
    { name: 'BigQuery', cat: 'Data Engineering', level: 4, icon: 'BigQuery.svg', core: true },
    { name: 'Airflow', cat: 'Data Engineering', level: 4, icon: 'Airflow.svg', core: true },
    { name: 'dbt', cat: 'Data Engineering', level: 4, icon: 'dbt.svg', core: true },
    { name: 'Apache Spark', cat: 'Data Engineering', level: 4, icon: 'Apache Spark.svg' },
    { name: 'Unity Catalog', cat: 'Data Engineering', level: 4, icon: 'databricks.svg', core: true },
    { name: 'Pandas', cat: 'Data Science', level: 5, icon: 'Pandas.svg' },
    { name: 'NumPy', cat: 'Data Science', level: 5, icon: 'NumPy.svg' },
    { name: 'Power BI', cat: 'Data Science', level: 4, icon: 'powerbi.svg' },
    { name: 'Scikit-learn', cat: 'Data Science', level: 4, icon: 'scikit-learn.svg' },
    { name: 'Matplotlib', cat: 'Data Science', level: 3, icon: 'Matplotlib.svg' },
    { name: 'Plotly', cat: 'Data Science', level: 3, icon: 'Plotly.svg' },
    { name: 'MLflow', cat: 'AI & ML', level: 5, icon: 'mlflow.svg', core: true },
    { name: 'LLM evaluation', cat: 'AI & ML', level: 4, core: true },
    { name: 'Hugging Face', cat: 'AI & ML', level: 3, icon: 'huggingface.svg' },
    { name: 'PyTorch', cat: 'AI & ML', level: 3, icon: 'PyTorch.svg' },
    { name: 'TensorFlow', cat: 'AI & ML', level: 2, icon: 'TensorFlow.svg' },
    { name: 'MCP', cat: 'LLMs & Generative AI', level: 4, icon: 'MCP.svg', core: true },
    { name: 'Claude', cat: 'LLMs & Generative AI', level: 0, core: true, icon: 'claude.svg' },
    { name: 'Gemini', cat: 'LLMs & Generative AI', level: 0, core: true, icon: 'gemini.svg' },
    { name: 'OpenAI', cat: 'LLMs & Generative AI', level: 0, core: true, icon: 'openai.svg', tone: 'light' },
    { name: 'DeepSeek', cat: 'LLMs & Generative AI', level: 0, icon: 'deepseek.png' },
    { name: 'ollama', cat: 'LLMs & Generative AI', level: 0, icon: 'ollama.png', tone: 'dark' },
    { name: 'MySQL', cat: 'Databases', level: 5, icon: 'MySQL.svg' },
    { name: 'PostgreSQL', cat: 'Databases', level: 4, icon: 'PostgreSQL.svg' },
    { name: 'SQLAlchemy', cat: 'Databases', level: 3, icon: 'SQLAlchemy.svg' },
    { name: 'MongoDB', cat: 'Databases', level: 3, icon: 'MongoDB.svg' },
    { name: 'FastAPI', cat: 'Web Development', level: 4, icon: 'FastAPI.svg', core: true },
    { name: 'Streamlit', cat: 'Web Development', level: 4, icon: 'Streamlit.svg' },
    { name: 'Django', cat: 'Web Development', level: 3, icon: 'Django.svg', tone: 'dark' },
    { name: 'Flask', cat: 'Web Development', level: 3, icon: 'Flask.svg', tone: 'dark' },
    { name: 'CSS', cat: 'Web Development', level: 3, icon: 'CSS3.svg' },
    { name: 'React', cat: 'Web Development', level: 2, icon: 'React.svg' },
    { name: 'GitHub', cat: 'Version Control & CI/CD', level: 4, icon: 'GitHub.svg', tone: 'dark' },
    { name: 'GitLab', cat: 'Version Control & CI/CD', level: 4, icon: 'GitLab.svg' },
    { name: 'GitHub Actions', cat: 'Version Control & CI/CD', level: 3, icon: 'GitHub Actions.svg' },
    { name: 'Jira', cat: 'Tools', level: 0, icon: 'Jira.svg' },
    { name: 'Confluence', cat: 'Tools', level: 0, icon: 'Confluence.svg' },
    { name: 'Cursor', cat: 'Tools', level: 0, icon: 'cursor.svg', tone: 'dark' },
    { name: 'Figma', cat: 'Tools', level: 0, icon: 'Figma.svg' },
    { name: 'Postman', cat: 'Tools', level: 0, icon: 'Postman.svg' },
    { name: 'Obsidian', cat: 'Tools', level: 0, icon: 'obsidian.svg' },
    { name: 'Anaconda', cat: 'Tools', level: 0, icon: 'Anaconda.svg' }
  ],
  // work: true marks a simulated work platform (left out of the résumé's project list).  where: the employer, for a project built at work.  demo: a key in demos.js.  media: real footage shown beside the demo, either { video, poster } or { src } for an image.
  projects: [
    { title: 'Project Mosquito', uses: ['Java'], kind: 'Android app, built at Scania', where: 'Scania', demo: 'drone', tags: ['Java', 'Android', 'DJI'], link: 'https://github.com/antunesdq/project-mosquito',
      desc: 'Connects to DJI drones, reads QR codes and barcodes from the video feed, and integrates with an ERP for warehouse cycle counting.',
      media: { video: 'videos/mosquito.mp4', poster: 'videos/mosquito-poster.jpg', caption: 'Real flight footage' } },
    { title: 'Comment-Linker', uses: ['TypeScript', 'JavaScript'], kind: 'VS Code extension, personal project', demo: 'linker', tags: ['TypeScript', 'VS Code'], link: 'https://github.com/antunesdq/Comment-Linker',
      desc: 'Creates clickable links within comments in Python files, pointing to other files, locations or specific lines in the codebase.',
      media: { src: 'gifs/CommentLinker.gif', caption: 'Recorded in VS Code' } },
    { title: 'LLM judge playground', kind: 'Work platform, simulated', work: true, demo: 'judge', tags: ['LLM evaluation', 'no real data'],
      desc: 'A taste of the evaluation platform: pick an AI answer, run three judges on it and read their verdicts and cost.' },
    { title: 'Asset Watch', kind: 'Work platform, simulated', work: true, demo: 'assets', tags: ['catalogue', 'AI triage', 'no real data'],
      desc: 'A taste of the data catalogue: search any data product, see its owner and health, and let the triage agent explain a failure.' }
  ],
  // The platforms built at work, shown as registered models.
  // plain: what it is in everyday words.  impact rows are [what, before, after].
  models: [
    { name: 'llm_judge_platform', uses: ['Python', 'FastAPI', 'Databricks', 'MLflow', 'Unity Catalog', 'MCP', 'LLM evaluation', 'PostgreSQL', 'SQLAlchemy', 'Terraform'], plain: 'LLM evaluation platform', version: 2, stage: 'Production', stack: 'dbx', where: 'inData Labs',
      desc: 'One service where the teams of a digital health company define AI judges, test them, run them on datasets and compare results. Other internal tools call it instead of building their own evaluation.',
      impact: [['Creating a new AI judge', 'weeks', 'minutes'], ['Opening a 974-row evaluation', '106 s', '2 s'], ['How teams evaluate AI answers', 'each tool built its own', 'one shared platform']],
      features: ['Judges are created, versioned, run and evaluated through one API', 'Same operations over REST and MCP, so AI agents can use it too', 'Evaluation datasets with versions, lineage and an audit log', 'Prompt registry with version aliases and history', 'Token usage and cost reporting, with prompt caching', 'Large video and audio inputs across AWS and Google Cloud'],
      tags: ['FastAPI', 'Databricks', 'MLflow', 'Postgres', 'Terraform'] },
    { name: 'mlops_platform', uses: ['Python', 'Databricks', 'MLflow'], plain: 'MLOps platform for autonomous driving', version: 1, stage: 'Production', stack: 'dbx', where: 'Scania',
      desc: 'The MLOps initiative for Autonomous Solutions: shared DataOps, ModelOps and DevOps practices so that teams can take a model from idea to deployment the same way.',
      impact: [['Creating a new model', 'months', 'days'], ['Where datasets, models and results live', 'scattered across teams', 'one source of truth']],
      features: ['DataOps: data for training handled the same way across teams', 'ModelOps: models trained, tracked and released through one path', 'DevOps: automated build and deployment'],
      tags: ['MLOps', 'Python', 'Databricks'] },
    { name: 'asset_watch', uses: ['Python', 'SQL', 'BigQuery', 'Airflow', 'dbt'], plain: 'Data catalogue, quality and AI triage platform', also: 'Plus an AI agent that diagnoses pipeline incidents on its own', version: 1, stage: 'Production', stack: 'gcp', where: 'Truecaller',
      desc: 'One place to see every data product, whether it is healthy, and who is fixing it. It combines a catalogue, a deployment quality gate and an incident triage agent.',
      impact: [['Finding information about any data asset', 'asking around', 'under 30 seconds'], ['Data contract checks', 'after the fact', 'at deploy'], ['Incident to diagnosed ticket', 'manual', 'automatic']],
      features: ['Catalogue of data products with owners, lineage, cost and health', 'Quality gate: data contracts enforced by dbt, with tiers and SLAs per pipeline', 'Offline tests on synthetic data in CI', 'Monitoring that turns freshness, volume and job failures into incidents', 'AI triage agent that diagnoses each incident and keeps one ticket per failure', 'Open to everyone in the company, not only engineers'],
      tags: ['BigQuery', 'Airflow', 'dbt', 'LLM agents'] }
  ],
  // img: a badge image, or null for an empty stamp
  certs: [
    { name: 'Certified Data Engineer Associate', issuer: 'Databricks', img: 'certificates/databricks-certified-data-engineer-associate.png', link: 'https://credentials.databricks.com/195e3c99-67f5-4122-81bb-634012f316ad#acc.XQfSaeBl' },
    { name: 'Cloud Practitioner', issuer: 'AWS', img: 'certificates/aws-certified-cloud-practitioner.png', link: 'https://www.credly.com/badges/9040f120-8699-427d-998f-7aefa9d3e36d/public_url' }
  ],
  education: [
    { name: 'B.S. Mechanical Engineering', issuer: 'Mauá Institute of Technology', years: '2014 to 2019', img: 'certificates/maua.png' }
  ],
  // level is 1 to 5 dots
  languages: [
    { name: 'Portuguese', label: 'Native', level: 5, flag: 'images/flags/brazil.png' },
    { name: 'English', label: 'Fluent', level: 5, flag: 'images/flags/us.png' },
    { name: 'Spanish', label: 'Advanced', level: 4, flag: 'images/flags/spain.png' },
    { name: 'Swedish', label: 'Basic', level: 2, flag: 'images/flags/sweden.png' }
  ]
};
