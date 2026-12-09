// All site content lives here. Every figure is taken from Prabudh's CV and repositories.
export const PROFILE = {
  name: 'Prabudh Raghuram',
  role: 'Data & Business Analyst',
  location: 'London, UK',
  email: 'prabudh.uk28@gmail.com',
  linkedin: 'https://www.linkedin.com/in/prabudh-raghuram/',
  github: 'https://github.com/Prabudh28',
};

const GH = 'https://github.com/Prabudh28/';

// impact (0–1) sets each tower's height in the Data City.
export const PROJECTS = [
  { id: 'colt', short: 'Colt automation', name: 'Billing automation at Colt', kicker: 'Data Analyst · Sep 2022 – Dec 2023',
    metric: '30% less manual work', impact: 1, color: 0x2bd4a4,
    body: 'Automated cross-regional billing and reconciliation across three EU regions with Python, Oracle DB and SAP, keeping 99% accuracy against SLA targets and cutting month-end reporting errors.',
    tags: ['Python', 'Oracle DB', 'SAP', 'Automation'], link: null },
  { id: 'etl', short: 'Retail ETL', name: 'Retail sales ETL to Power BI', kicker: 'Project',
    metric: '£17.7M analysed', impact: 0.9, color: 0xf5b84b,
    body: 'Python ETL into PostgreSQL on two years of UK online retail data: 1.07M rows cleaned to 805k, analysed in SQL and published as a Power BI dashboard.',
    tags: ['Python', 'PostgreSQL', 'SQL', 'Power BI'], link: GH + 'retail-sales-etl-postgres-powerbi' },
  { id: 'dbx', short: 'Customer LTV', name: 'Databricks customer LTV lakehouse', kicker: 'Project',
    metric: '1,067,371 records', impact: 0.85, color: 0xff7a59,
    body: 'Bronze, Silver and Gold Delta tables on retail transactions, RFM customer segmentation and a model predicting customer spend.',
    tags: ['Databricks', 'PySpark', 'Delta Lake', 'SQL'], link: GH + 'databricks-customer-ltv-lakehouse' },
  { id: 'barc', short: 'Barclays LCR', name: 'Barclays liquidity risk', kicker: 'MSc project',
    metric: 'LCR 111.3%', impact: 0.8, color: 0x5ab0ff,
    body: 'Rebuilt Barclays’ Basel III Liquidity Coverage Ratio from the 2023 and 2024 annual reports (102% to 111.3%) and stress-tested it: 96.8% after a 15% outflow shock.',
    tags: ['Excel modelling', 'Basel III', 'Stress testing'], link: GH + 'Barclays-Digital-Liquidity-Risk-Analysis' },
  { id: 'marl', short: 'MARL research', name: 'Multi-agent RL dissertation', kicker: 'MSc dissertation',
    metric: '6 strategies tested', impact: 0.75, color: 0x9b8cff,
    body: 'Multi-agent reinforcement learning with a shared risk-context layer, tested against PPO and three heuristics on 18 months of 5-minute Bloomberg data. Inverse-volatility weighting won; no strategy was statistically significant, and the write-up reports that honestly.',
    tags: ['Python', 'PyTorch', 'Bloomberg', 'Bootstrap tests'], link: GH + 'marl-portfolio-optimisation' },
  { id: 'rt', short: 'Live sentiment', name: 'Real-time FinTech sentiment pipeline', kicker: 'Project',
    metric: 'Streaming', impact: 0.7, color: 0xb6e36b,
    body: 'Azure pipeline that ingests simulated news and social feeds, scores sentiment in time windows and streams the shifts to a live Power BI dashboard.',
    tags: ['Azure Event Hubs', 'Stream Analytics', 'Power BI', 'Python'], link: GH + 'Real-Time-FinTech-Sentiment-Pipeline' },
  { id: 'finch', short: 'Finch Club', name: 'Finch Club', kicker: 'Full-stack product',
    metric: 'Row-level security', impact: 0.7, color: 0xff8fb8,
    body: 'Pub loyalty and AI menu platform: a React PWA on Supabase Postgres with row-level security on every table, a consent ledger and cohort analytics views.',
    tags: ['React', 'TypeScript', 'Supabase', 'Postgres'], link: GH + 'finch-club' },
  { id: 'fraud', short: 'Fraud ETL', name: 'Alteryx fraud detection ETL', kicker: 'Project',
    metric: '284k transactions', impact: 0.6, color: 0xe8c79a,
    body: 'Alteryx workflow that prepares card transactions for fraud modelling: cleaning, feature engineering and rebalancing a 99.8% / 0.2% class split.',
    tags: ['Alteryx', 'Feature engineering', 'Class rebalancing'], link: GH + 'alteryx-fraud-detection-etl' },
];

export const ABOUT = {
  kicker: 'Data & Business Analyst · London', name: 'Prabudh Raghuram', metric: 'Open to work',
  body: 'MSc FinTech with Business Analytics (Distinction) and 1.5 years as a Data Analyst at Colt Technology Services. Looking for analyst roles in retail, e-commerce or FinTech.',
  tags: ['SQL', 'Python', 'Power BI', 'Azure', 'Databricks'], link: null,
};

// Journey globe stops. Chapters point at a stop by index.
export const STOPS = [
  { name: 'Bengaluru, India', lat: 12.97, lon: 77.59, color: 0x2bd4a4 },
  { name: 'Awaji Island, Japan', lat: 34.36, lon: 134.84, color: 0x9b8cff },
  { name: 'London, UK', lat: 51.51, lon: -0.13, color: 0xf5b84b },
];

export const CHAPTERS = [
  { stop: 0, when: '2018 – 2022', title: 'BE Computer Science, First Class',
    body: 'East West Institute of Technology (VTU). Student technical coordinator for the labs and department website. Final-year project on deep-learning traffic violation detection, published in IRJET (2022).' },
  { stop: 0, when: 'Sep 2022 – Dec 2023', title: 'Data Analyst, Colt Technology Services',
    body: 'Automated billing and reconciliation for three EU regions with Python, Oracle DB and SAP: 30% less manual work at 99% SLA accuracy.' },
  { stop: 1, when: 'Apr – Jun 2024', title: 'Awaji Kizuna Challenge winner',
    body: 'Ten-week sustainability consulting challenge with Pasona Group. Co-developed “Awaji Eco Creations” for circular economy and artisan livelihoods, and presented it to stakeholders.' },
  { stop: 2, when: 'Sep 2024 – 2025', title: 'MSc FinTech with Business Analytics, Distinction',
    body: 'University of Westminster. Barclays liquidity model, Azure streaming, Databricks lakehouse and a multi-agent RL dissertation. Platinum Award as a Practera student consultant; FIBE 2025 delegate in Berlin.' },
  { stop: 2, when: 'Now', title: 'Open to Data & Business Analyst roles',
    body: 'Based in London, looking for retail, e-commerce or FinTech teams that want clean pipelines and honest analysis.' },
];

export const SKILLS = {
  'Data & analytics': ['SQL', 'Python', 'PySpark', 'Databricks', 'R', 'SAS', 'ETL'],
  'BI & reporting': ['Power BI', 'Tableau', 'Advanced Excel', 'Alteryx'],
  'Cloud & engineering': ['Azure Event Hubs', 'Stream Analytics', 'PostgreSQL', 'Git'],
  'Enterprise systems': ['Oracle DB', 'SAP', 'SharePoint', 'Power Automate'],
  'Business analysis': ['Financial modelling', 'Risk analysis', 'LTV analysis', 'PESTLE', 'SWOT'],
};

export const CERTS = [
  'Microsoft Azure AI Fundamentals (AI-900)',
  'Power BI certification, Microsoft',
  'Bloomberg Market Concepts',
  'Alteryx for Financial Services, LinkedIn Learning',
];

// Offline answers for the chat, used when the AI endpoint is unavailable (local dev, quota reached).
export const FAQ = [
  { q: 'Why should we hire you?', k: ['hire', 'why', 'strength', 'good at'],
    a: 'I have done the job and studied the theory: 30% less manual billing work at Colt across three EU regions, then an MSc FinTech with Distinction adding cloud data engineering and risk modelling.', s: 'Experience' },
  { q: 'How strong is your SQL?', k: ['sql', 'database', 'postgres', 'query'],
    a: 'I use it daily. My retail project loads 1.07M rows into PostgreSQL with Python, then answers revenue and product questions in SQL feeding Power BI: £17.7M of revenue analysed.', s: 'Retail ETL project' },
  { q: 'Any finance experience?', k: ['finance', 'bank', 'risk', 'barclays', 'fintech', 'basel'],
    a: 'I rebuilt Barclays’ Basel III Liquidity Coverage Ratio from its annual reports (102% in 2023, 111.3% in 2024) and stress-tested it to 96.8% under a 15% outflow shock.', s: 'Barclays liquidity project' },
  { q: 'What did your dissertation find?', k: ['dissertation', 'marl', 'research', 'reinforcement', 'thesis'],
    a: 'An honest negative result: inverse-volatility weighting won, my multi-agent model with shared risk alerts lost 4%, and no strategy was statistically significant.', s: 'MARL dissertation' },
  { q: 'Are you available now?', k: ['available', 'start', 'notice', 'location', 'london'],
    a: 'Yes. I am looking for Data or Business Analyst roles in retail, e-commerce or FinTech, based in London, and can start quickly. For specifics, email me.', s: 'Profile' },
];
