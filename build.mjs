// Edit the content here, then run: node build.mjs
import {writeFileSync} from 'node:fs';
const email='gabriellacroix.cloud2@gmail.com', li='https://www.linkedin.com/in/gabriel-lacroix-338b7a277';
const jobs=[
['Senior AI/ML Engineer','Camgian, Starkville, MS','February 2026 – Present',[
'Design, develop, and deploy AI and machine learning solutions for mission-critical applications.',
'Develop and optimize pipelines for data processing, model training, and deployment.',
'Build scalable software components and APIs that integrate models into production systems.',
'Implement model validation, performance monitoring, and continuous improvement processes.',
'Work with engineering teams and stakeholders to turn operational requirements into AI capabilities, including production-level systems in secure environments.']],
['Senior Data Scientist','Camgian, Starkville, MS','November 2023 – February 2026',[
'Developed and deployed machine learning models and analytical solutions for complex business and operational challenges.',
'Applied statistical analysis and predictive modeling to extract insights from large-scale datasets.',
'Designed and evaluated models using experimentation, validation techniques, and performance metrics.',
'Developed reusable data pipelines, automation workflows, and scalable modeling approaches.',
'Communicated findings and model results to technical and non-technical stakeholders.']],
['Data Scientist','Insight Global, South Weymouth, MA','September 2022 – November 2023',[
'Built predictive models and analytical reports to support forecasting and optimization.',
'Analyzed structured and unstructured datasets to identify trends and actionable insights.',
'Performed data cleaning, preprocessing, feature engineering, and exploratory analysis.',
'Created visualizations and reports for technical and non-technical stakeholders.']],
['Data Analyst','State Street, South Weymouth, MA','April 2019 – September 2022',[
'Conducted data analysis and reporting to support operational decision-making.',
'Prepared datasets, performed quality checks, and generated insights from business data.',
'Created reports and dashboards to communicate analytical findings.']]];
const skills=[
['Languages','Python, SQL, R, Bash, Java'],
['Machine learning','Supervised, unsupervised, and reinforcement learning; deep learning; classification; regression; clustering; feature engineering; hyperparameter tuning; ensemble methods'],
['Language and generative AI','NLP, large language models, retrieval-augmented generation (RAG)'],
['Frameworks','Scikit-learn, TensorFlow, PyTorch, Keras, Pandas, NumPy, SciPy, Matplotlib, Seaborn, Jupyter Notebook'],
['MLOps and data','ML and feature pipelines, ETL/ELT, model deployment and monitoring, API development, data warehousing, query optimization'],
['Cloud and tools','AWS, Azure, Docker, Linux, Git, GitHub, CI/CD'],
['Domains','Mission-critical systems, supply chain analytics, logistics analytics, operations research']];
// Columns run oldest to newest: State Street, Insight Global, Camgian (data science), Camgian (AI/ML)
const cols=[['Data Analyst','Analyst','2019–2022'],['Data Scientist','DS','2022–2023'],['Senior Data Scientist','Sr DS','2023–2026'],['Senior AI/ML Engineer','AI/ML','2026–now']];
const map=[
['Data preparation','Prepared datasets and performed quality checks.','Performed data cleaning, preprocessing, and feature engineering to improve data quality and model performance.','Built Python-based workflows for data preparation and feature engineering.','Develops and optimizes pipelines for data processing.'],
['Analysis','Used analytical techniques to identify trends and improve business processes.','Analyzed structured and unstructured datasets to identify trends and patterns.','Performed exploratory analysis and data transformation to identify actionable insights.','Performs data analysis and feature engineering to support AI-driven solutions.'],
['Reporting and collaboration','Created reports and dashboards to communicate findings.','Created visualizations and reports for technical and non-technical stakeholders.','Translated business requirements into data-driven solutions with cross-functional teams.','Translates operational requirements into scalable AI capabilities with engineering teams and stakeholders.'],
['Modeling','', 'Built predictive models to support forecasting and optimization.','Applied statistical analysis and predictive modeling to large-scale datasets.','Builds and improves machine learning models with Python-based workflows.'],
['Validation','','','Evaluated models using experimentation, validation techniques, and performance metrics.','Implements model validation processes for AI applications.'],
['Deployment','','','Developed and deployed models for business and operational challenges.','Builds APIs and software components that put models into production systems.'],
['Monitoring','','','','Implements performance monitoring and continuous improvement for AI applications.']];
const head=(t,d)=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t}</title><meta name="description" content="${d}"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23b93a17'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='16' fill='white'%3EGL%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;600;700&display=swap">`;
const ul=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
writeFileSync('index.html',`${head('Gabriel Lacroix | Senior AI/ML Engineer','Portfolio of Gabriel Lacroix, a senior AI/ML engineer and data scientist building production machine learning systems.')}
<link rel="stylesheet" href="style.css"></head><body><a class="skip" href="#main">Skip to content</a><div class="wrap">
<nav aria-label="Main"><strong>Gabriel Lacroix</strong><a href="#path">Career map</a><a href="#experience">Experience</a><a href="#skills">Skills</a><a href="resume.html">Resume</a></nav>
<main id="main"><div class="hero"><h1>Machine learning, from data to production.</h1>
<p>I’m Gabriel Lacroix, a senior AI/ML engineer at Camgian. I build models for mission-critical applications, along with the pipelines, APIs, and monitoring they need in production.</p>
<div class="actions"><a class="btn main" href="mailto:${email}">Email me</a><a class="btn" href="resume.html">View resume</a><a class="btn" href="${li}">LinkedIn</a></div></div>
<section id="path"><h2>From analyst to AI engineer</h2><p class="lead">Since 2019, each role has taken me further along the machine learning lifecycle. Select a block to see what I did at that stage.</p>
<div class="map"><table><thead><tr><th scope="col"><span class="sr">Stage</span></th>${cols.map(c=>`<th scope="col"><b class="long">${c[0]}</b><b class="short">${c[1]}</b><span>${c[2]}</span></th>`).join('')}</tr></thead><tbody>
${map.map(r=>`<tr><th scope="row">${r[0]}</th>${r.slice(1).map((x,i)=>x?`<td><button type="button" aria-pressed="false" aria-label="${r[0]}, ${cols[i][0]}" data-h="${r[0]}, ${cols[i][0]} (${cols[i][2]})" data-t="${x}"></button></td>`:'<td class="none"><span class="sr">Not listed for this role</span></td>').join('')}</tr>`).join('\n')}
</tbody></table><div id="detail" aria-live="polite"></div></div></section>
<section id="experience"><h2>Experience</h2><p class="lead">Four roles across data analysis, data science, and AI engineering.</p>
${jobs.map(j=>`<article class="job"><header><h3>${j[0]}</h3>${j[1]}<br>${j[2]}</header>${ul(j[3])}</article>`).join('\n')}</section>
<section id="skills"><h2>Skills and education</h2><p class="lead">The languages, methods, and tools I work with.</p><dl class="skills">${skills.map(s=>`<dt>${s[0]}</dt><dd>${s[1]}</dd>`).join('')}<dt>Education</dt><dd>BS, Data Science, New Jersey City University, 2018–2020</dd></dl></section></main>
<footer id="contact"><h2>Let’s talk about your next AI system.</h2><p class="email"><a href="mailto:${email}">${email}</a></p><p><a href="${li}">Connect on LinkedIn</a></p><small>Gabriel Lacroix, South Weymouth, Massachusetts</small></footer></div>
<script>
const b=[...document.querySelectorAll('.map button')],d=document.getElementById('detail');
function pick(x){b.forEach(y=>y.setAttribute('aria-pressed',y===x));const h=document.createElement('b');h.textContent=x.dataset.h;d.replaceChildren(h,x.dataset.t)}
b.forEach(x=>x.addEventListener('click',()=>pick(x)));pick(b[b.length-2]);
</script></body></html>`);
writeFileSync('resume.html',`${head('Gabriel Lacroix | Resume','Resume of Gabriel Lacroix, senior AI/ML engineer and data scientist.')}
<style>body{margin:0;background:#e6eaee;color:#10202e;font:14.5px/1.45 "Schibsted Grotesk",system-ui,sans-serif}.bar{max-width:820px;margin:auto;padding:16px;display:flex;justify-content:space-between;align-items:center}a{color:inherit}button{font:inherit;font-weight:600;padding:9px 16px;border:0;border-radius:4px;background:#b93a17;color:#fff;cursor:pointer}main{max-width:820px;margin:0 auto 40px;background:#fff;padding:48px;box-sizing:border-box;overflow-wrap:anywhere}h1{margin:0;font-size:32px;line-height:1.1}h2{font-size:17px;margin:20px 0 8px;padding-bottom:4px;border-bottom:1px solid #cbd4dc;color:#b93a17}h3{font-size:15px;margin:0}p{margin:6px 0}.r{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 16px;margin-top:12px;break-after:avoid}ul{margin:4px 0;padding-left:18px}li{break-inside:avoid}@media(max-width:600px){main{padding:24px 16px}}@page{margin:14mm}@media print{body{background:#fff;font-size:10.5pt}.bar{display:none}main{padding:0;margin:0;max-width:none}}</style></head><body>
<div class="bar"><a href="index.html">Back to portfolio</a><button onclick="print()">Print or save as PDF</button></div><main>
<h1>Gabriel Lacroix</h1><p>South Weymouth, MA | <a href="mailto:${email}">${email}</a> | <a href="${li}">LinkedIn</a></p>
<h2>Summary</h2><p>Senior AI engineer and data scientist with 7+ years of experience across data analysis, machine learning, and production AI. Builds predictive models, data pipelines, and the software that puts them to work, in collaboration with engineering teams and stakeholders.</p>
<h2>Experience</h2>${jobs.map(j=>`<div class="r"><h3>${j[0]}, ${j[1]}</h3><span>${j[2]}</span></div>${ul(j[3])}`).join('')}
<h2>Skills</h2>${skills.map(s=>`<p><b>${s[0]}:</b> ${s[1]}</p>`).join('')}
<h2>Education</h2><div class="r" style="margin-top:0"><h3>BS, Data Science, New Jersey City University</h3><span>2018–2020</span></div></main></body></html>`);
