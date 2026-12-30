<a href="https://shivrastogi.vercel.app/"><img src="assets/hero.svg" width="100%" alt="Shiv Rastogi, full-stack AI engineer. Building GrowthIQ at MarketsandMarkets, Bangalore."></a>

<p>
<a href="https://shivrastogi.vercel.app"><img src="assets/btn-portfolio.svg" alt="Open my portfolio"></a>
<a href="https://www.linkedin.com/in/shiv-rastogi-8285a5239/"><img src="assets/btn-linkedin.svg" alt="LinkedIn"></a>
<a href="mailto:rastogishiv004@gmail.com"><img src="assets/btn-email.svg" alt="Email me"></a>
</p>

I build AI products end to end: the chat window people type into, the backend that streams the answer, and the agents that do the work in between. Before that I did computer vision research, which led to two published papers and a patent application.

## Walk through my story in 3D

Watch thousands of dots become my face, race my 70% speedup, take a shot at the hoop, and **ask me anything**: a search engine built into the page finds the answer in my career and I tell you. **[Start the story](https://shivrastogi.vercel.app/)**

<a href="https://shivrastogi.vercel.app/"><img src="assets/play-3d.webp" width="100%" alt="Preview of the 3D story: a portrait made of dots turns into a 3D Shiv, who searches reports, races a stopwatch, answers the question Why should we hire you, and ends beside his real face. Click to open."></a>

## How I work

How market sizing went from manual work to a question you can type, in five panels.

<img src="assets/story-0.svg" width="100%" alt="An anime-style Shiv waves: Hi, I'm Shiv. This is how I work. Listen, plan, build, speed up, ship.">

<p>
<img src="assets/story-1.svg" width="400" alt="1. Listen. The research team says: we do all of this by hand. Shiv answers: show me how.">
<img src="assets/story-2.svg" width="400" alt="2. Plan. Shiv maps it on a whiteboard: sizing rules, market data, clear answer.">
<img src="assets/story-3.svg" width="400" alt="3. Build. Shiv codes with React, Node.js, Python and MongoDB.">
<img src="assets/story-4.svg" width="400" alt="4. Speed up. 70% less time with gevent and Redis.">
</p>

<img src="assets/story-5.svg" width="100%" alt="5. Ship. A user asks how big a market is and the chat widget answers. Shiv: Now anyone can just ask.">

## Experience, month by month

<img src="assets/guide-experience.svg" width="100%" alt="Shiv: First, where I've been. Four internships, then full time.">

<img src="assets/career.svg" width="100%" alt="Timeline, one dot per month. Samsung PRISM, August 2024 to January 2025. CSIR-CSIO, February 2025 to June 2026. Intel, February to April 2025. MarketsandMarkets internship, September 2025 to June 2026. MarketsandMarkets full time, July 2026 to now.">

### What came out of it

<p>
<img src="assets/work-sizing.svg" width="400" alt="70% less time: market sizing, now with gevent and Redis">
<img src="assets/work-slides.svg" width="400" alt="Excel to slides: client report decks, built automatically">
<img src="assets/work-drone.svg" width="400" alt="Drone vision: object detection research at CSIR-CSIO">
<img src="assets/work-depth.svg" width="400" alt="Depth from video: Samsung PRISM, 30% less compute">
</p>

<details>
<summary><b>See every role in detail</b></summary>
<br>

| When | Where | What |
|:--|:--|:--|
| Jul 2026 to now | **MarketsandMarkets**, full-stack AI engineer | GrowthIQ: chat widget, backend, sizing agent, micro-artifact agents, connectors |
| Sep 2025 to Jun 2026 | **MarketsandMarkets**, technology intern | Excel-to-PowerPoint generator and the GrowthIQ sign-up flow |
| Feb 2025 to Jun 2026 | **CSIR-CSIO**, project intern | Deep learning for object detection in drone imagery and video |
| Feb to Apr 2025 | **Intel**, AI research intern | An AI tutor that adapts to each student |
| Aug 2024 to Jan 2025 | **Samsung PRISM**, computer vision intern | Video depth estimation for mobile: 30% less compute, 25% better accuracy, Certificate of Excellence |
| 2022 to 2026 | **SRM University, Chennai** | B.Tech in Computer Science, CGPA 9.88/10 |

</details>

## GrowthIQ at MarketsandMarkets

<img src="assets/guide-growthiq.svg" width="100%" alt="Shiv: Now, what I'm building. Ask a market question and watch.">

[GrowthIQ](https://www.marketsandmarkets.com/GrowthIQ/index_static.asp) is an AI-powered market research platform. I joined as an intern in September 2025 and became a full-time engineer in July 2026.

<img src="assets/growthiq.svg" width="100%" alt="Animated walk-through. A question typed in the chat widget passes through the backend API, AI agent, sizing engine and data layer, then the answer streams back.">

### Micro-artifact agents

A user schedules a research task once. An agent runs it, turns out small, finished pieces of research in minutes, and notifies the user when something relevant changes in the market.

<img src="assets/micro-artifacts.svg" width="100%" alt="Animated walk-through. A schedule starts an agent, the agent does the research, micro-artifacts are ready in minutes, and the user is notified when the market changes.">

<sub>Both animations are simplified illustrations. The code is private to the company, so there is no public repository.</sub>

### Ask me about it

Pick a question to open the answer.

<details open>
<summary><b>What did you build?</b></summary>
<br>

- **Chat widget and backend.** Users ask a research question and the answer streams back live over WebSockets. Built with React, Node.js, Python and MongoDB.
- **RAG over published reports.** Turns the company's existing research into something the AI can search and answer from.
- **Market-sizing agent.** Uses RAG and tool calling to apply the company's sizing rules to its published market data.
- **Micro-artifact agents.** Run on a schedule, produce research outputs in minutes and notify users when a market changes.
- **Enterprise connectors.** Bring in documents from SharePoint and OneDrive, with Celery handling background jobs.
- **Sign-up flow.** The website, landing page and free-credit onboarding, in Next.js, TypeScript and Express.js.

</details>

<details>
<summary><b>What was the hardest performance problem?</b></summary>
<br>

Market sizing. The research team used to do it by hand. I turned their rules into a sizing engine, ran the work concurrently with gevent and used Redis as an in-memory cache, which cut processing time by **70%**.

</details>

<details>
<summary><b>What did you ship as an intern?</b></summary>
<br>

A generator that turns client transcript data in Excel into formatted PowerPoint decks. It removed a recurring manual step for the research team. I also launched GrowthIQ's sign-up flow.

</details>

## AI and LLM work

### PageProof: a RAG system that catches its own AI making things up

<a href="https://shiv-pageproof.vercel.app"><img src="assets/pageproof.webp" width="100%" alt="PageProof. The AI claims the framework is mandatory, and the sentence is crossed out: the source says otherwise."></a>

Ask it about AI risk and security. It shows the proof highlighted on the real page, and crosses out any sentence the source doesn't support. Built with hybrid search, four small open models and no API key. In testing, checking by word similarity caught 3 of 12 false claims; my proof step caught 11.

**[Try it live](https://shiv-pageproof.vercel.app)** · **[Read the code](https://github.com/Shivrastogi004/pageproof)**

### At MarketsandMarkets

At MarketsandMarkets I build RAG over the research reports the company has already published, so its analysts' work becomes something an AI can search and answer from.

<img src="assets/rag.svg" width="100%" alt="Animated RAG pipeline. Published reports are split into chunks, searched by meaning, and used to write the answer.">

| Skill | What I have done with it |
|:--|:--|
| **RAG** | Retrieval over published research reports, so answers come from them |
| **LLM agents and tool calling** | A market-sizing agent that applies the research team's rules to published market data |
| **Agentic workflows** | Scheduled agents that do the research, produce micro-artifacts and notify the user |
| **LLM observability with Langfuse** | Tracing LLM calls to debug them, and benchmarking the results |
| **Evaluating AI output** | Validating market-sizing results with the research team |
| **LLM performance** | 70% less processing time, using gevent and Redis |
| **LLM products** | A chat widget and backend that stream answers live over WebSockets |
| **Generative AI apps** | Gemini and Genkit in FinTrack, FinSim and EcoSight |

I also work with LangChain, Qdrant, embeddings and prompt engineering.

## Skills, and where I used them

<img src="assets/guide-skills.svg" width="100%" alt="Shiv: No skill bars here. Each line leads to real work.">

The map lights up one place at a time and shows the skills behind it.

<img src="assets/skills.svg" width="100%" alt="Skill map. GrowthIQ: RAG, agents, generative AI, Python, FastAPI, Node.js, WebSockets, Celery, gevent, MongoDB, Redis, React, Next.js, TypeScript. AI web apps: generative AI, React, Next.js, TypeScript, Firebase. AI tutor: generative AI, Python, FastAPI, TensorFlow. Vision projects: Python, TensorFlow, OpenCV, MediaPipe.">

<details>
<summary><b>See the full list</b></summary>
<br>

| | |
|:--|:--|
| **AI** | LLM agents, RAG, tool calling, LangChain, Langfuse, Qdrant |
| **Backend** | Python, FastAPI, Django, Node.js, Express.js, WebSockets, Celery, gevent |
| **Data** | MongoDB, Redis, SQL, Firebase |
| **Frontend** | React, Next.js, TypeScript |
| **Vision and ML** | PyTorch, TensorFlow, OpenCV, YOLO, MediaPipe |

</details>

## Projects

<img src="assets/guide-projects.svg" width="100%" alt="Shiv: Want to see code? Pick any card below.">

<p>
<a href="https://github.com/Shivrastogi004/FinTrack_Financial_Tracking_Platform"><img src="assets/fintrack.svg" width="400" alt="FinTrack: AI personal finance for students"></a>
<a href="https://github.com/Shivrastogi004/finsim-ai-trading-simulator"><img src="assets/finsim.svg" width="400" alt="FinSim: stock-market sandbox with AI insights"></a>
<a href="https://github.com/Shivrastogi004/EcoSight"><img src="assets/ecosight.svg" width="400" alt="EcoSight: climate risk forecasts, explained"></a>
<a href="https://github.com/Shivrastogi004/Basketball_Shooting_analysis"><img src="assets/basketball.svg" width="400" alt="Shot analysis: real-time basketball computer vision, a team project"></a>
<a href="https://github.com/Shivrastogi004/Diabetic_Retinopathy_Detection_RETINA-VISTA"><img src="assets/retina.svg" width="400" alt="Retina-Vista: diabetic retinopathy detection"></a>
<a href="https://github.com/Shivrastogi004/Ai_Personal_Tutor"><img src="assets/tutor.svg" width="400" alt="AI Personal Tutor: adapts questions to each learner"></a>
</p>

Try them live: [FinTrack](https://fin-track-financial-tracking-platfo.vercel.app) · [FinSim](https://finsim-ai-trading-simulator.vercel.app) · [B-Role Scout](https://b-role-scout.vercel.app)

## Research and awards

- **Patent application** 202541067543 A: real-time basketball shot analysis, 92% classification accuracy (July 2025)
- **IEEE ICBMESH**: CNN-based brain tumour classification and segmentation (August 2025)
- **Springer ICCIDS**: defect detection on robot-painted surfaces (February 2025)
- **1st prize**, Mozohack '25
- **3rd prize**, Techxelerate at BITS Hyderabad, SaaS track, 4,000+ teams
- **3rd prize**, Ossome Hacks '25

## Get in touch

<img src="assets/guide-contact.svg" width="100%" alt="Shiv: That's my story. What are you building?">

If you are hiring for AI or full-stack engineering, email me at [rastogishiv004@gmail.com](mailto:rastogishiv004@gmail.com) or message me on [LinkedIn](https://www.linkedin.com/in/shiv-rastogi-8285a5239/). You can also [download my CV](https://shivrastogi.vercel.app/Shiv_Rastogi_Resume.pdf).
