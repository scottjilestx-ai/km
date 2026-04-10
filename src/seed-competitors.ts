import fs from "fs";
import path from "path";
import { getDb, migrate } from "./db/schema";
import { KmRepository, KmEntry } from "./db/repository";

const dataDir = path.join(__dirname, "../data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = getDb();
migrate(db);
const repo = new KmRepository(db);

/**
 * Curated competitor/peer content sources for algo & AI trading.
 * Each entry represents a notable public resource from firms,
 * individual practitioners, or researchers in the space.
 */
const COMPETITOR_ENTRIES: Omit<KmEntry, "id" | "created_at" | "updated_at">[] = [
  // ── Notable Firms & Institutional Research ──────────────────────────
  {
    type: "article",
    title: "Two Sigma: Modeling with Data — How We Use ML in Finance",
    url: "https://www.twosigma.com/articles/a-brief-introduction-to-machine-learning-for-engineers/",
    author: "Two Sigma",
    source: "Two Sigma Blog",
    summary:
      "Two Sigma's public overview of how they apply machine learning to financial modeling. Covers feature engineering for market data, model validation challenges unique to finance (regime changes, non-stationarity), and their emphasis on rigorous backtesting to avoid overfitting.",
    key_concepts:
      "Machine learning in finance, feature engineering for market data, non-stationarity, regime detection, backtesting rigor, overfitting prevention, cross-validation for time series",
    business_relevance:
      "Two Sigma manages ~$60B and is one of the most successful quant hedge funds. Their public writings reveal engineering practices we should adopt: strict train/test separation, walk-forward validation, and skepticism of in-sample results.",
    tags: ["competitor", "quant-fund", "machine-learning", "institutional"],
    asset_classes: ["equities", "futures", "options"],
    strategy_types: ["statistical-arbitrage", "factor-investing", "ml-driven"],
  },
  {
    type: "article",
    title: "Renaissance Technologies: The Medallion Fund's Approach to Markets",
    url: "https://en.wikipedia.org/wiki/Renaissance_Technologies",
    author: "Gregory Zuckerman / Public Domain",
    source: "Wikipedia / The Man Who Solved the Market",
    summary:
      "Overview of Renaissance Technologies and the legendary Medallion Fund, which returned ~66% annually before fees from 1988-2018. Jim Simons built a team of mathematicians and physicists (not Wall Street traders) who treat markets as a signal-processing problem. Key insight: they look for non-obvious, short-lived statistical patterns rather than economic narratives.",
    key_concepts:
      "Signal processing approach to markets, non-narrative trading, pattern recognition, high-frequency statistical patterns, team composition (scientists over traders), extreme secrecy, capacity constraints",
    business_relevance:
      "The gold standard for systematic trading. Key lessons: hire for math/science not finance, keep strategies secret, accept capacity limits on alpha, and reinvest heavily in data infrastructure. Their success validates the pure quantitative approach.",
    tags: ["competitor", "quant-fund", "legendary", "institutional", "signal-processing"],
    asset_classes: ["equities", "futures", "forex", "commodities"],
    strategy_types: ["statistical-arbitrage", "high-frequency", "mean-reversion"],
  },
  {
    type: "article",
    title: "DE Shaw: Systematic Investing and Computational Finance",
    url: "https://www.deshaw.com/what-we-do",
    author: "D.E. Shaw Group",
    source: "DE Shaw Website",
    summary:
      "D.E. Shaw Group overview of their computational approach to finance. Founded by David Shaw (former CS professor), they pioneered applying computational methods to trading. They combine systematic strategies with discretionary macro views. Known for their technology-first culture and heavy R&D investment.",
    key_concepts:
      "Computational finance, hybrid systematic/discretionary, technology-first culture, R&D investment, multi-strategy approach, talent from tech/academia",
    business_relevance:
      "DE Shaw demonstrates that combining systematic quant with discretionary insight can work at scale ($60B+ AUM). Their hybrid approach is relevant to our strategy — we can use AI for signal generation while applying human judgment for regime/macro context.",
    tags: ["competitor", "quant-fund", "institutional", "hybrid-strategy"],
    asset_classes: ["equities", "fixed-income", "forex", "derivatives"],
    strategy_types: ["statistical-arbitrage", "macro", "multi-strategy"],
  },
  {
    type: "article",
    title: "Citadel Securities: Market Making with Machine Learning",
    url: "https://www.citadelsecurities.com/",
    author: "Citadel Securities",
    source: "Citadel Securities",
    summary:
      "Citadel Securities is the world's largest market maker, handling ~25% of US equity volume. They use advanced ML and low-latency infrastructure to provide liquidity across asset classes. Ken Griffin's firm demonstrates how technology at scale can dominate market microstructure.",
    key_concepts:
      "Market making, liquidity provision, low-latency infrastructure, order flow analysis, adverse selection, inventory management, co-location",
    business_relevance:
      "While we won't compete with Citadel on latency, understanding market microstructure helps us avoid being adversely selected. Their dominance in market making means our orders interact with their algos — knowing how market makers think improves our execution quality.",
    tags: ["competitor", "market-maker", "institutional", "infrastructure"],
    asset_classes: ["equities", "options", "futures", "fixed-income", "forex"],
    strategy_types: ["market-making", "high-frequency"],
  },

  // ── Individual Practitioners & Educators ────────────────────────────
  {
    type: "video",
    title: "QuantConnect Community: Open-Source Algorithmic Trading Platform",
    url: "https://www.youtube.com/@QuantConnect",
    author: "QuantConnect",
    source: "YouTube",
    summary:
      "QuantConnect's YouTube channel features tutorials, strategy walkthroughs, and community showcases. Their LEAN engine is open-source and supports backtesting across equities, forex, futures, options, and crypto. The community shares strategy ideas and discusses implementation challenges openly.",
    key_concepts:
      "Open-source backtesting, LEAN engine, multi-asset support, community-driven strategy development, paper trading integration, live deployment workflow",
    business_relevance:
      "QuantConnect's LEAN engine is a potential tool for our backtesting pipeline. Their community is a rich source of strategy ideas to evaluate. We should monitor their forums and tutorials for novel approaches we can adapt.",
    tags: ["peer", "platform", "open-source", "backtesting", "community"],
    asset_classes: ["equities", "forex", "futures", "options", "crypto"],
    strategy_types: ["momentum", "mean-reversion", "factor-investing", "ml-driven"],
  },
  {
    type: "video",
    title: "Nicholas Renotte: AI Trading Bot Development Tutorials",
    url: "https://www.youtube.com/@NicholasRenotte",
    author: "Nicholas Renotte",
    source: "YouTube",
    summary:
      "Nicholas Renotte creates detailed tutorials on building AI/ML trading systems with Python. Covers reinforcement learning for trading, sentiment analysis for market signals, and end-to-end bot development. Practical, code-heavy approach with emphasis on modern ML techniques applied to financial data.",
    key_concepts:
      "Reinforcement learning for trading, sentiment analysis, Python trading bots, deep learning for price prediction, practical ML implementation, Stable Baselines, OpenAI Gym for trading",
    business_relevance:
      "His RL-based trading approach is directly relevant to our research pipeline. The sentiment analysis tutorials could help us build an alternative data signal. Good reference for practical ML implementation patterns.",
    tags: ["peer", "educator", "ai-trading", "reinforcement-learning", "python"],
    asset_classes: ["equities", "crypto"],
    strategy_types: ["ml-driven", "sentiment-based", "reinforcement-learning"],
  },
  {
    type: "video",
    title: "Algovibes: Algorithmic Trading & Quantitative Finance",
    url: "https://www.youtube.com/@Algovibes",
    author: "Algovibes",
    source: "YouTube",
    summary:
      "Algovibes covers algorithmic trading strategies with detailed Python implementations. Topics include pairs trading, mean reversion, momentum strategies, and options pricing. Known for clear explanations of quantitative concepts with reproducible code examples.",
    key_concepts:
      "Pairs trading, cointegration, mean reversion, momentum, options Greeks, Python quantitative finance, strategy implementation, Zipline/Backtrader",
    business_relevance:
      "Good source for tested strategy implementations we can evaluate in our backtesting pipeline. His pairs trading and mean reversion content is particularly relevant to our statistical arbitrage research.",
    tags: ["peer", "educator", "quant-finance", "python", "strategy-development"],
    asset_classes: ["equities", "options", "crypto"],
    strategy_types: ["pairs-trading", "mean-reversion", "momentum", "options"],
  },
  {
    type: "video",
    title: "CodingJesus: Quantitative Finance & Trading Systems",
    url: "https://www.youtube.com/@CodingJesus",
    author: "CodingJesus",
    source: "YouTube",
    summary:
      "CodingJesus produces content on building trading systems from scratch, with emphasis on quantitative methods and proper software engineering practices. Covers strategy development, risk management frameworks, and deployment of trading systems to production.",
    key_concepts:
      "Trading system architecture, risk management, portfolio optimization, strategy evaluation metrics, production deployment, proper backtesting methodology",
    business_relevance:
      "His emphasis on production-grade trading system architecture aligns with our engineering goals. The risk management framework content is particularly valuable for our live trading deployment pipeline.",
    tags: ["peer", "educator", "system-design", "risk-management"],
    asset_classes: ["equities", "crypto", "futures"],
    strategy_types: ["systematic", "risk-parity", "momentum"],
  },
  {
    type: "post",
    title: "Marcos López de Prado: Advances in Financial Machine Learning",
    url: "https://www.quantresearch.org/",
    author: "Marcos López de Prado",
    source: "QuantResearch.org / Publications",
    summary:
      "Marcos López de Prado is a leading researcher in applying ML to finance, formerly at Guggenheim and AQR. His book 'Advances in Financial Machine Learning' is considered essential reading. Key contributions: triple-barrier labeling, meta-labeling, fractionally differentiated features, and proper cross-validation for financial data.",
    key_concepts:
      "Triple-barrier labeling, meta-labeling, fractional differentiation, purged cross-validation, feature importance in finance, bet sizing, structural breaks, microstructural features",
    business_relevance:
      "His techniques are foundational for any ML-driven trading system. We should implement triple-barrier labeling and purged cross-validation in our research pipeline. His work on avoiding backtest overfitting is critical for our strategy validation.",
    tags: ["peer", "researcher", "machine-learning", "essential-reading", "methodology"],
    asset_classes: ["equities", "futures", "forex"],
    strategy_types: ["ml-driven", "statistical-arbitrage", "factor-investing"],
  },
  {
    type: "article",
    title: "Ernest Chan: Quantitative Trading and Machine Learning",
    url: "https://epchan.blogspot.com/",
    author: "Dr. Ernest P. Chan",
    source: "Quantitative Trading Blog",
    summary:
      "Dr. Ernest Chan's blog covers practical quantitative trading, from basic pairs trading to advanced ML techniques. Author of 'Quantitative Trading', 'Algorithmic Trading', and 'Machine Trading'. Known for accessible explanations of complex quant concepts and honest discussion of what actually works in practice.",
    key_concepts:
      "Mean reversion strategies, cointegration, Kelly criterion, regime switching, practical backtesting, strategy capacity, transaction cost modeling, Sharpe ratio optimization",
    business_relevance:
      "Chan's work is highly practical and directly applicable. His mean reversion strategies and Kelly criterion position sizing should be in our strategy library. His honesty about strategy decay and capacity constraints helps us set realistic expectations.",
    tags: ["peer", "researcher", "educator", "practical-quant", "essential-reading"],
    asset_classes: ["equities", "futures", "forex", "etf"],
    strategy_types: ["mean-reversion", "pairs-trading", "statistical-arbitrage"],
  },
  {
    type: "post",
    title: "Andrej Karpathy on AI Agents and Autonomous Systems",
    url: "https://x.com/kaboroshin",
    author: "Andrej Karpathy",
    source: "X (Twitter)",
    summary:
      "Andrej Karpathy (former Tesla AI Director, OpenAI founding member) regularly posts insights on AI architecture, LLM capabilities, and autonomous agent systems. His recent threads on AI agents making real-world decisions are directly relevant to autonomous trading systems. Key insight: the gap between demo and production AI is mostly about reliability and edge cases.",
    key_concepts:
      "LLM agents, autonomous decision-making, production AI reliability, transformer architecture insights, AI scaling laws, agent reliability, tool use in AI systems",
    business_relevance:
      "Karpathy's insights on AI agents inform how we should think about autonomous trading. His emphasis on reliability over capability aligns with our need for robust live trading systems. His views on LLM-as-reasoning-engine are relevant to our strategy research pipeline.",
    tags: ["peer", "ai-researcher", "llm-agents", "thought-leader"],
    asset_classes: [],
    strategy_types: ["ml-driven", "ai-agent"],
  },

  // ── AI/ML Practitioners Applying Models to Markets ─────────────────
  {
    type: "paper",
    title: "AQR Capital: Factor-Based Investing and Quantitative Research",
    url: "https://www.aqr.com/Insights/Research",
    author: "AQR Capital Management",
    source: "AQR Research Papers",
    summary:
      "AQR, founded by Cliff Asness, publishes extensive research on factor investing, momentum, value, and risk premia. Their public research library is one of the best free resources for understanding systematic investing strategies backed by academic rigor. Key papers cover momentum crashes, factor timing, and the limits of arbitrage.",
    key_concepts:
      "Factor investing (value, momentum, quality, low-vol), risk premia harvesting, momentum crashes, factor timing, transaction cost-aware portfolio construction, academic rigor in strategy design",
    business_relevance:
      "AQR's research is a goldmine for factor-based strategy ideas. Their work on momentum and value factors should inform our equity strategy research. Understanding factor crowding and momentum crashes helps us manage risk in factor-based strategies.",
    tags: ["competitor", "quant-fund", "factor-investing", "research", "institutional"],
    asset_classes: ["equities", "fixed-income", "futures", "forex"],
    strategy_types: ["factor-investing", "momentum", "value", "risk-premia"],
  },
  {
    type: "article",
    title: "Man Group / AHL: Machine Learning in Systematic Trading",
    url: "https://www.man.com/ahl/research",
    author: "Man AHL",
    source: "Man Group Research",
    summary:
      "Man AHL (part of Man Group, $150B+ AUM) publishes research on applying ML to systematic trading. Their Oxford-Man Institute collaboration produces cutting-edge work on realized volatility estimation, alternative data, and ML-based signal generation. Known for trend-following and CTA strategies.",
    key_concepts:
      "Trend following, CTA strategies, realized volatility estimation, alternative data signals, ML for signal generation, Oxford-Man Institute, systematic macro",
    business_relevance:
      "Man AHL's trend-following research is relevant if we explore CTA-style strategies. Their work on alternative data signals (satellite imagery, web scraping, NLP on news) gives us ideas for novel data sources to explore.",
    tags: ["competitor", "quant-fund", "trend-following", "alternative-data", "institutional"],
    asset_classes: ["futures", "equities", "forex", "commodities"],
    strategy_types: ["trend-following", "cta", "systematic-macro", "ml-driven"],
  },
  {
    type: "video",
    title: "Sentdex: Python Programming for Finance and ML Trading",
    url: "https://www.youtube.com/@sentdex",
    author: "Sentdex (Harrison Kinsley)",
    source: "YouTube",
    summary:
      "Sentdex is one of the most popular Python/ML educators with extensive content on applying machine learning to financial markets. Covers deep learning for stock prediction, reinforcement learning trading agents, and NLP sentiment analysis for market signals. Also created QuantConnect tutorials and custom trading environments.",
    key_concepts:
      "Deep learning for finance, NLP sentiment analysis, reinforcement learning trading, Python finance libraries, custom trading environments, TensorFlow/PyTorch for trading, real-time data processing",
    business_relevance:
      "Large library of practical ML-for-trading tutorials. His sentiment analysis pipeline and RL trading agent code are directly reusable in our research. Good source for staying current on Python ML ecosystem changes relevant to our stack.",
    tags: ["peer", "educator", "machine-learning", "python", "sentiment-analysis"],
    asset_classes: ["equities", "crypto"],
    strategy_types: ["ml-driven", "sentiment-based", "reinforcement-learning"],
  },
  {
    type: "article",
    title: "Quantopian Legacy: Lessons from a Failed Quant Platform",
    url: "https://en.wikipedia.org/wiki/Quantopian",
    author: "Community / John Fawcett",
    source: "Wikipedia / Community Archives",
    summary:
      "Quantopian (2011-2020) was a crowd-sourced quant hedge fund and free backtesting platform. Despite raising $50M+ and building a 300K+ user community, they shut down because crowd-sourced alpha didn't translate to live returns at scale. Key lessons: backtesting != live performance, alpha decays fast, most retail strategies don't survive transaction costs.",
    key_concepts:
      "Crowd-sourced alpha, backtesting pitfalls, strategy decay, look-ahead bias, survivorship bias, transaction cost impact, alpha capacity limits, the gap between paper and live",
    business_relevance:
      "Critical cautionary tale for our pipeline. Quantopian's failure validates our approach of paper trading before live. We must be rigorous about transaction cost modeling, slippage, and capacity constraints. Their Zipline backtesting engine lives on as open-source.",
    tags: ["peer", "platform", "cautionary-tale", "backtesting-pitfalls", "lessons-learned"],
    asset_classes: ["equities"],
    strategy_types: ["factor-investing", "statistical-arbitrage", "ml-driven"],
  },
  {
    type: "post",
    title: "Stefan Jansen: Machine Learning for Algorithmic Trading",
    url: "https://ml4trading.io/",
    author: "Stefan Jansen",
    source: "ML4Trading.io",
    summary:
      "Stefan Jansen authored 'Machine Learning for Algorithmic Trading' (2nd edition), one of the most comprehensive books on applying ML to financial markets. Covers everything from linear models to deep reinforcement learning, with full Python code. His website and GitHub provide extensive code examples and Jupyter notebooks.",
    key_concepts:
      "End-to-end ML trading pipeline, alternative data (SEC filings, earnings calls, satellite), deep learning for alpha, NLP for financial text, portfolio optimization with ML, Zipline integration",
    business_relevance:
      "His book is practically a blueprint for our ML research pipeline. The alternative data chapters are particularly valuable — we should evaluate SEC filing NLP and earnings call sentiment as potential signals. His code repos are directly usable.",
    tags: ["peer", "researcher", "educator", "ml-trading", "essential-reading", "alternative-data"],
    asset_classes: ["equities", "etf"],
    strategy_types: ["ml-driven", "nlp-based", "factor-investing", "deep-learning"],
  },
  {
    type: "article",
    title: "WorldQuant: Democratizing Quantitative Finance",
    url: "https://www.worldquant.com/",
    author: "WorldQuant",
    source: "WorldQuant",
    summary:
      "WorldQuant (founded by Igor Tulchinsky, $7B+ AUM) takes a unique approach: they crowdsource alpha from a global network of 'WebSim' quant researchers. Their BRAIN platform allows anyone to develop and test trading signals. They also run WorldQuant University offering free MS in Financial Engineering.",
    key_concepts:
      "Crowdsourced alpha generation, WebSim platform, global quant research network, alpha combination, signal decay management, free quant education, democratized finance",
    business_relevance:
      "WorldQuant's WebSim platform is worth monitoring for signal ideas. Their alpha combination techniques (combining many weak signals into strong portfolios) are relevant to our multi-strategy approach. The free university program is a talent pipeline indicator.",
    tags: ["competitor", "quant-fund", "crowdsourced-alpha", "institutional", "education"],
    asset_classes: ["equities", "futures"],
    strategy_types: ["statistical-arbitrage", "factor-investing", "multi-signal"],
  },
  {
    type: "video",
    title: "The Trading Fraternity / Chat With Traders: Practitioner Interviews",
    url: "https://www.youtube.com/@chatwithtraders",
    author: "Aaron Fifield",
    source: "YouTube",
    summary:
      "Chat With Traders is a long-running podcast/YouTube channel featuring interviews with professional traders, quant developers, and hedge fund managers. Guests share real trading experiences, strategy development processes, and risk management lessons. Over 300 episodes covering systematic and discretionary trading.",
    key_concepts:
      "Practitioner interviews, real trading experiences, strategy development process, risk management in practice, psychology of trading, career paths in quant finance",
    business_relevance:
      "Excellent for learning from practitioners' real experiences rather than just theory. The systematic trading episodes give us insight into how professional shops operate. Good for identifying new strategy ideas mentioned by guests.",
    tags: ["peer", "podcast", "interviews", "practitioner-insights"],
    asset_classes: ["equities", "futures", "forex", "options", "crypto"],
    strategy_types: ["systematic", "discretionary", "momentum", "mean-reversion"],
  },
  {
    type: "paper",
    title: "Bridgewater Associates: Understanding the Machine Economy",
    url: "https://www.bridgewater.com/research-and-insights",
    author: "Bridgewater Associates",
    source: "Bridgewater Research",
    summary:
      "Bridgewater (world's largest hedge fund, $120B+ AUM) publishes selected macro research. Ray Dalio's 'principles-based' approach to systematic macro investing is well-documented. Their All Weather portfolio and risk parity concepts have influenced the entire industry. Recent research focuses on AI's impact on economic cycles.",
    key_concepts:
      "Risk parity, All Weather portfolio, systematic macro, economic machine framework, debt cycles, principles-based investing, scenario analysis, correlation regime changes",
    business_relevance:
      "Risk parity concepts should inform our portfolio construction. Their macro framework helps us think about regime changes that could affect our strategies. Even if we don't trade macro, understanding the macro environment protects us from correlated drawdowns.",
    tags: ["competitor", "quant-fund", "macro", "risk-parity", "institutional", "legendary"],
    asset_classes: ["equities", "fixed-income", "commodities", "forex"],
    strategy_types: ["risk-parity", "systematic-macro", "all-weather"],
  },
];

async function main() {
  console.log("=== Seeding Competitor/Peer Content Sources ===\n");

  let inserted = 0;
  let skipped = 0;

  for (const entry of COMPETITOR_ENTRIES) {
    // Check for duplicate by URL
    if (entry.url) {
      const existing = db
        .prepare("SELECT id FROM entries WHERE url = ?")
        .get(entry.url) as any;
      if (existing) {
        console.log(`  SKIP (exists): ${entry.title}`);
        skipped++;
        continue;
      }
    }

    repo.insert(entry);
    console.log(`  ADD: ${entry.title} [${entry.tags?.join(", ")}]`);
    inserted++;
  }

  const total = repo.count();
  console.log(`\n=== Done. Inserted: ${inserted}, Skipped: ${skipped}, Total entries: ${total} ===`);
  db.close();
}

main().catch(console.error);
