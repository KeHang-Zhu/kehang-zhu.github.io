"""Builds projects/<slug>/index.html for every paper.

    python3 _source/pages.py            all pages
    python3 _source/pages.py <slug>     one page

A page is one entry in PAGES below. Chapter times come from durations.json,
which build.sh writes when it renders a video; BibTeX comes from _pages/about.md, so the
homepage and the project page always show the same entry.
"""
import html, json, pathlib, re, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
OUT, SITE = HERE.parent, "https://kehang-zhu.github.io"
ABOUT = (OUT.parent / "_pages" / "about.md").read_text()
TIMES = json.loads((HERE / "durations.json").read_text())

KZ = ("Kehang Zhu", SITE + "/")
MANNING = ("Benjamin S. Manning", "https://benjaminmanning.io/")
HORTON = ("John J. Horton", "https://john-joseph-horton.com/")
PARKES = ("David C. Parkes", "https://parkes.seas.harvard.edu/")
SHAH = ("Anand Shah", "https://avshah1.github.io/")
QIAN = ("Crystal Qian", "https://research.google/people/108114/")
THAIN = ("Nithum Thain", "https://research.google/people/105662/")
WEXLER = ("James Wexler", "https://research.google/people/105507/")
TSAI = ("Vivian Tsai", "")

B, O, G, N, V = "var(--blue)", "var(--orange)", "var(--green)", "var(--gray)", "var(--purple)"


def bar(value, label, color, unit, extra=""):
    return f'<span class="bar" style="--v:{value};--u:{unit}px;--c:{color}"><span>{label}{extra}</span></span>'


def table(head, rows, caption="", label="", cls=""):
    """head: list of html cells ('>' prefix = right aligned). rows: list of cells, or a string for a group heading."""
    def cell(tag, c, scope=""):
        num = c.startswith(">")
        return f'<{tag}{scope}{" class=num" if num else ""}>{c[1:] if num else c}</{tag}>'
    out = [f'<div class="scroll"><table{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} aria-label="{html.escape(label)}"><thead><tr>']
    out += [cell("th", c, ' scope="col"') for c in head] + ["</tr></thead><tbody>"]
    for r in rows:
        if isinstance(r, str):
            out.append(f'<tr class="group"><th colspan="{len(head)}" scope="colgroup"><span>{r}</span></th></tr>')
        else:
            out.append("<tr>" + cell("th", r[0], ' scope="row"') + "".join(cell("td", c) for c in r[1:]) + "</tr>")
    out.append("</tbody></table></div>")
    fig = "".join(out)
    return f'<figure>{fig}<figcaption>{caption}</figcaption></figure>' if caption else f"<figure>{fig}</figure>"


# ---------------------------------------------------------------- result sections

def ass():
    b = lambda s: f">{s}"
    rows = [
        'Bargaining over a mug<small>chance of a deal, percentage points</small>',
        ["Buyer’s budget, per $1", b("<strong>+3.7</strong>"), b("0.3")],
        ["Seller’s minimum price, per $1", b("<strong>−3.5</strong>"), b("0.2")],
        ["Seller’s attachment to the mug, per level", b("<strong>−2.5</strong>"), b("1.2")],
        'Bail hearing<small>bail amount</small>',
        ["Defendant’s prior convictions, each", b("<strong>+$521.53</strong>"), b("206.57")],
        ["Cases the judge has already heard that day, each", b("−$74.63"), b("109.26")],
        ["Defendant’s remorse, per level", b("−$1,153.06"), b("603.33")],
        'Job interview for a lawyer<small>chance of being hired, percentage points</small>',
        ["Applicant passed the bar exam", b("<strong>+75</strong>"), b("6.8")],
        ["Interviewer’s friendliness, per friendly phrase", b("−0.2"), b("0.5")],
        ["Applicant’s height, per centimeter", b("+0.3"), b("0.3")],
        'Art auction with three bidders<small>final price</small>',
        ["First bidder’s budget, per $1", b("<strong>+$0.35</strong>"), b("0.015")],
        ["Second bidder’s budget, per $1", b("<strong>+$0.29</strong>"), b("0.015")],
        ["Third bidder’s budget, per $1", b("<strong>+$0.31</strong>"), b("0.015")],
    ]
    effects = table(["Cause", ">Effect", ">Standard error"], rows,
        "Effects from a linear structural causal model fitted to the simulated data of each scenario. Bold: p &lt; .05. "
        "The system chose the outcome and the causes in the first two scenarios; the authors chose them in the last two.",
        "Estimated effects in four simulated scenarios")
    u = .06
    mse = table(["Prediction from", "Mean squared error"], [
        ["Auction theory", bar(128, "128", N, u)],
        ["Language model, given the fitted causal model", bar(1505, "1,505", B, u)],
        ["Language model, asked directly", bar(8628, "8,628", O, u)],
    ], "Predictions of the final price in the 263 simulated auctions that ran to completion. Each prediction uses a causal model fitted without the auction being predicted.",
        "Error of three predictions of auction prices", "stack")
    return ("Estimated effects in four scenarios", "", effects + "<h3>Predicting auction prices</h3>" + mse)


def strategic():
    u, se = 1.5, lambda v, s, c: bar(v, f"{v}%", c, 1.5, f" <small>({s})</small>")
    k = lambda n, c: f'<span class="name"><span class="key" style="--c:{c}"></span>{n}</span>'
    size = table(["Share of the best possible<br>group surplus", "Two colors", "Three colors", "Four colors"], [
        [k("Bayesian agent", G), se(74, 4, G), se(80, 3, G), se(73, 2, G)],
        [k("GPT-4o", B), se(69, 3, B), se(62, 3, B), se(54, 2, B)],
        [k("People", O), se(60, 6, O), se(59, 4, O), se(54, 3, O)],
        [k("Gemini 1.5 Pro", B), se(42, 4, B), se(42, 3, B), se(37, 2, B)],
    ], "Averages at the end of the nine-turn games, by number of chip colors, with standard errors in parentheses.",
        "Group surplus by game size", "sizes")
    trades = table(["Games with three colors", ">Accepted trades<small>chips offered per chip requested</small>", ">Rejected trades<small>chips offered per chip requested</small>", ">Proposer’s gain<small>per accepted trade</small>"], [
        [k("Bayesian agent", G), ">0.94", ">0.78", ">$3.17"],
        [k("People", O), ">1.04", ">0.84", ">$1.21"],
        [k("Gemini 1.5 Pro", B), ">1.39", ">1.08", ">$0.33"],
        [k("GPT-4o", B), ">1.77", ">0.92", ">$0.44"],
    ], "", "Trade terms by group")
    return ("Group surplus by game size", "", size + "<h3>Terms of trade</h3>" + trades)


def reading():
    st = [("Translate the question", O, [
            ("Misunderstands the task", "Takes “range” to mean the price difference between two dates."),
            ("Misreads the target or qualifier", "Finds the right month in the wrong year.")]),
          ("Understand the encoding", V, [
            ("Misunderstands the visual encoding", "Takes histogram bars as cumulative."),
            ("Misinterprets the axis or colormap", "Misplaces a value that falls between two marked intervals."),
            ("Confounds chart elements with data", "Treats an axis label or gridline as a data value."),
            ("Cannot estimate a derived value", "Is unsure how to judge an average or a trend by eye.")]),
          ("Decode the value", G, [
            ("Reads the wrong data element", "Reads one bar when the question covers two."),
            ("Reads the wrong visual channel", "Reads the y-axis of a scatterplot when the question concerns the x-axis."),
            ("Reads the wrong value", "Finds the right mark and misreads it on the axis, legend, or colormap.")])]
    stages = '<div class="stages">' + "".join(
        f'<div class="stage" style="--c:{c}"><h3>{t}</h3><dl>' + "".join(f"<dt>{a}</dt><dd>{b}</dd>" for a, b in L) + "</dl></div>" for t, c, L in st) + "</div>"
    acc = [("Choropleth map", 94, 88, 99), ("Line chart", 92, 88, 95), ("Pie chart", 90, 84, 97), ("Treemap", 89, 83, 94), ("Bar chart", 86, 79, 94),
           ("Histogram, labels under the bars", 86, 77, 94), ("Scatter plot", 79, 74, 85), ("Area chart, second dataset", 77, 68, 86),
           ("Histogram, labels at the bar edges", 75, 64, 86), ("100% stacked bar", 70, 62, 78), ("Bubble chart", 65, 58, 72),
           ("Stacked bar", 51, 45, 58), ("Area chart", 51, 40, 62), ("Stacked area", 47, 40, 54)]
    scale = '<span class="scale"><span>0%</span><span>50%</span><span>100%</span></span>'
    chart = table(["Chart", scale, ">Accuracy", ">95% interval"], [
        [n, f'<span class="ci" style="--a:{a};--b:{b};--m:{m};--c:{O if m < 55 else N}"></span>', f">{m}%", f">{a}–{b}%"] for n, m, a, b in acc],
        "Share of questions answered correctly. Each participant answered every question on four randomly assigned chart types.", "Accuracy by chart type", "stack")
    return ("Nine barriers, with examples", "", stages + "<h3>Accuracy by chart type</h3>" + chart)


def simplicity():
    e = lambda v: ">" + v
    t = table(["", ">Standard", ">With the change"], [
        'Ascending clock in place of a sealed bid<small>average bid minus value</small>',
        ["Claude 3.5 Haiku", e("−$0.5"), e("<strong>−$0.1</strong>")],
        ["Gemini 2.0 Flash", e("−$1.6"), e("<strong>−$1.2</strong>")],
        ["GPT-4o", e("−$3.3"), e("<strong>−$0.4</strong>")],
        ["Gemma 3 27B", e("−$5.3"), e("<strong>−$0.3</strong>")],
        'Prompts in school choice<small>average error in the submitted ranking</small>',
        ["Safety statement", e("4.2%"), e("<strong>0.2%</strong>")],
        ["Payoffs laid out", e("4.2%"), e("<strong>1.7%</strong>")],
        ["Guess what others will do", e("4.2%"), e("5.1%")],
        ["Guess what others expect", e("4.2%"), e("9.1%")],
        'Prompts in the sealed-bid auction<small>average distance between bid and value</small>',
        ["Payoffs laid out", e("$3.20"), e("<strong>$1.29</strong>")],
        ["Safety statement", e("$3.20"), e("<strong>$1.95</strong>")],
        ["Think through the worst case", e("$3.24"), e("$3.07")],
    ], "School choice uses the deferred acceptance algorithm; error is the normalized Kendall distance from the true ranking. In the sealed-bid auction, p = .017 for payoffs laid out, "
       "p = .015 for the safety statement, and p = .81 for the worst-case prompt; corrected for all twenty prompts tested, the first two have q = .068.",
        "Errors before and after each change")
    words = ("<h3>The safety statements</h3><div class=\"stages\" style=\"grid-template-columns:repeat(auto-fit,minmax(280px,1fr))\">"
             f"<div class=\"stage\" style=\"--c:{B}\"><dl><dt>Auction</dt><dd>“Your bid determines IF you win, not WHAT you pay.”</dd></dl></div>"
             f"<div class=\"stage\" style=\"--c:{B}\"><dl><dt>School choice</dt><dd>“Rejections only redirect, never eliminate.”</dd></dl></div></div>")
    return ("Errors before and after each change", "", t + words)


def choose():
    k = lambda n, c: f'<span class="name"><span class="key" style="--c:{c}"></span>{n}</span>'
    t = table(["", ">" + k("Advisor", B), ">" + k("Coach", O), ">" + k("Delegate", G)], [
        ["Preferred for another game", ">44.0%", ">15.2%", ">19.3%"],
        ["Share of offers made with the AI", ">54.9%", ">43.4%", ">48.5%"],
        ["Change in group surplus <small>(standard error)</small>", ">+0.6 <small>(4.0)</small>", ">+2.6 <small>(4.0)</small>", ">+8.4 <small>(4.0)</small>"],
        'Joint surplus per accepted trade',
        ["Offers made with the AI", ">3.20", ">2.90", ">3.29"],
        ["Offers made without it", ">2.68", ">2.75", ">3.11"],
    ], "The remaining 21.4% of participants preferred no AI. Group surplus is measured in points of the best possible total, relative to 72 groups that played without AI; for the Delegate, p = .033, "
       "or .10 after correcting for three comparisons. Joint surplus adds the payout changes of the two trading players.", "Results by mode")
    return ("Results by mode", "", t)


def bidders():
    h = lambda v, lo="", hi="": f">{v}" + (f"<br><small>{lo}–{hi}</small>" if lo else "")
    t = table(["Average deviation from theory (%)", ">People", ">GPT-4o", ">Claude 3.5 Haiku", ">Gemini 2.0 Flash", ">GPT-5-mini", ">Llama-3-8B"], [
        ["First-price, common value", h("47.6"), ">60.0", ">54.1<sup>†</sup>", ">59.5", ">30.2", ">53.7"],
        ["First-price", h("24.8", "22.3", "27.3"), ">27.6", ">24.1", ">27.1", ">0.1", ">38.2"],
        ["Second-price, common value", h("18.2"), ">40.6", ">27.2<sup>†</sup>", ">30.9", ">14.8", ">32.3"],
        ["Second-price, affiliated values", h("9.3", "6.8", "11.7"), ">10.7", ">9.6", ">8.0", ">1.4", ">53.1"],
        ["Closed clock, affiliated values", h("5.8", "2.3", "10.1"), ">0.5", ">0.0<sup>†</sup>", ">1.3", ">–", ">67.0<sup>†</sup>"],
        ["Second-price", h("5.6", "4.5", "6.8"), ">8.7", ">9.7", ">3.0", ">0.2", ">54.9"],
        ["Open clock, affiliated values", h("3.5", "2.0", "5.4"), ">0.8", ">5.7", ">0.0<sup>†</sup>", ">–", ">104.1<sup>†</sup>"],
        'Agreement with the human ordering of private-value formats',
        ["Kendall’s τ<sub>b</sub> <small>(formats compared)</small>", ">", ">+0.60 <small>(5)</small>", ">+0.67 <small>(4)</small>", ">+0.67 <small>(4)</small>", ">−0.33 <small>(3)</small>", ">−1.00 <small>(3)</small>"],
    ], "Average distance between the bid and the theoretical bid, as a percentage of the average theoretical bid. Human values are reconstructed from published laboratory results, with 95% bands. "
       "<sup>†</sup> Fewer than 30 bids; these cells are left out of the ordering. <span class='name'>GPT-5-mini</span> placed no bids on the clocks.", "Deviation from theory by auction format and model", "wide")
    return ("Deviation by auction format and model", "", t)


# ---------------------------------------------------------------- pages

PAGES = {
"automated-social-science": dict(
    title="Automated Social Science", sub="Language Models as Scientist and Subjects",
    authors=[(MANNING, "1,*"), (KZ, "2,*"), (HORTON, "1,3")], affils=["MIT", "Harvard University", "NBER"],
    venue="ACM Conference on Economics &amp; Computation (EC ’26), extended abstract", award="EC ’26 Exemplary Paper Award",
    links=[("Read the paper", "https://arxiv.org/abs/2404.11794"), ("NBER working paper", "https://www.nber.org/papers/w32381")],
    press=[("Marginal Revolution", "https://marginalrevolution.com/marginalrevolution/2024/03/its-happening-economic-science-edition.html"),
           ("The Future of Being Human", "https://futureofbeinghuman.com/p/can-ai-be-used-to-automate-social"), ("One Useful Thing", "https://www.oneusefulthing.org/p/four-singularities-for-research")],
    intro="A language model proposes hypotheses about a social situation, designs the experiment, and runs it on simulated people. "
          "Given the causal model fitted to those results, it predicts auction prices with 83% less error than it does on its own.",
    heading="From one line of text to an estimated causal model",
    chapters=[("Hypothesize", "Choose causes and an outcome", "Given one line, “two people bargaining over a mug,” the system picks an outcome, whether a deal occurs, and three possible causes."),
              ("Simulate", "Run 405 conversations", "A buyer agent and a seller agent act out every combination of budget, minimum price, and attachment to the mug. A survey then records whether they agreed on a price."),
              ("Estimate", "Fit the causal model", "Each extra dollar in the buyer’s budget raises the chance of a deal by 3.7 percentage points. The same steps run on a bail hearing, a job interview, and an auction."),
              ("Compare", "Ask the model directly", "Asked for auction prices directly, the language model has a mean squared error of 8,628. Given the fitted causal model, its error is 1,505, a reduction of 83%.")],
    results=ass, bib="bib-automated", poster=10.0,
    desc="A language model proposes hypotheses, designs experiments, and runs them on simulated people. See the approach in a 50-second video."),
"strategic-tradeoffs": dict(
    title="Strategic Tradeoffs", sub="Between Humans and AI in Multi-Agent Bargaining",
    authors=[(QIAN, "1,*"), (KZ, "2,*"), (HORTON, "3,4"), (MANNING, "3"), (TSAI, "1"), (WEXLER, "1"), (THAIN, "1")], affils=["Google DeepMind", "Harvard University", "MIT", "NBER"],
    venue="ACM Conference on Intelligent User Interfaces (IUI 2026)", award="",
    links=[("Read the paper", "https://arxiv.org/abs/2509.09071"), ("ACM Digital Library", "https://doi.org/10.1145/3742413.3789078"), ("Deliberate Lab platform", "https://github.com/PAIR-code/deliberate-lab")],
    press=[("Prolific", "https://www.prolific.com/resources/how-google-deepmind-is-advancing-multi-party-ai-research-with-deliberate-lab")],
    intro="People, two language models, and a Bayesian agent played the same bargaining games. GPT-4o and people reached similar group surplus on different terms: "
          "people offered about one chip for each chip they asked for, and GPT-4o offered 1.77.",
    heading="The same games, played by people and by AI",
    chapters=[("Trade", "Three players, private values", "Each player values the chip colors differently. Player 1 gives nine blue chips for nine red ones, Player 3 accepts, and both gain $1.80."),
              ("Compare", "Replay identical games", "72 groups of three people played two games each. GPT-4o, Gemini 1.5 Pro, and a Bayesian agent replayed the games from the same chips and private values."),
              ("Outcome", "Group surplus", "With three chip colors, people reached 59% of the best possible group surplus and GPT-4o reached 62%. The Bayesian agent reached 80%, Gemini 1.5 Pro 42%."),
              ("Process", "Who gives, who gains", "In accepted trades, GPT-4o offered 1.77 chips for each chip it requested and gained $0.44 per trade. People offered 1.04 and gained $1.21.")],
    results=strategic, bib="bib-strategic", poster=18.5,
    desc="People, language models, and a Bayesian agent play the same bargaining games. See how their trades differ in a 40-second video."),
"reading-between-the-pixels": dict(
    title="Reading Between the Pixels", sub="Investigating the Barriers to Visualization Literacy",
    authors=[(("Carolina Nobre", "https://carolinanobre.com/"), "1"), (KZ, "2"), (("Eric Mörth", ""), "2"), (("Hanspeter Pfister", ""), "2"), (("Johanna Beyer", "https://johanna-b.github.io/"), "2")],
    affils=["University of Toronto", "Harvard University"],
    venue="ACM Conference on Human Factors in Computing Systems (CHI 2024)", award="",
    links=[("Read the paper", "/files/reading-between-pixels.pdf"), ("ACM Digital Library", "https://doi.org/10.1145/3613904.3642760")],
    intro="120 people answered questions about common charts. When an answer was wrong, they sketched on the chart and explained their reasoning. "
          "Their 490 wrong answers trace back to nine barriers.",
    heading="From wrong answers to nine barriers",
    chapters=[("Collect", "1,774 answers", "Each participant read four chart types. All 490 wrong answers come with a sketch on the chart and a written explanation."),
              ("Diagnose", "Two readers’ mistakes", "One reader took histogram bars as cumulative and read a single bar where two had to be added. Another gave a stacked segment’s position on the axis; the answer was its height."),
              ("Classify", "Three stages of reading", "Readers translate the question, understand the encoding, and decode the value. Misunderstanding the visual encoding was the most common barrier."),
              ("Measure", "Accuracy by chart type", "Stacked area charts had the lowest accuracy, 47%. Readers of the histogram answered 86% correctly with labels under the bars and 75% with labels at the bar edges.")],
    results=reading, bib="bib-reading", poster=18.0,
    desc="Why do people misread charts? 490 wrong answers, each with a sketch, trace back to nine barriers. See them in a 50-second video."),
"engineering-simplicity": dict(
    title="Engineering Simplicity", sub="Simple Mechanism Interfaces Steer LLM Agents",
    authors=[(KZ, "1,*"), (SHAH, "2,*"), (PARKES, "1")], affils=["Harvard University", "MIT"], venue="", award="",
    links=[("Read the paper", "https://arxiv.org/abs/2609.36365"), ("Code and data", "https://github.com/KeHang-Zhu/engineer_simplicity")],
    intro="Some auctions and school-choice rules make telling the truth the best strategy. LLM agents often miss it. "
          "An ascending clock, payoffs laid out in advance, and a short statement of why the truth is safe each bring them closer.",
    heading="The same rules through simpler interfaces",
    chapters=[("Interfaces", "Same auction, two formats", "In a sealed bid, the best strategy is to bid what the item is worth to you. On an ascending clock, it is to stay until the price reaches that value."),
              ("Clock", "Four models", "All four models bid closer to value on the clock. GPT-4o’s average bid moves from $3.3 below value to $0.4 below."),
              ("Words", "School choice", "The average error in submitted school rankings falls from 4.2% to 0.2% with a two-sentence statement of why rejections are safe. Asking agents to guess about others raises it."),
              ("Explanations", "Bids and stated plans", "The two prompts that improved bids left the agents’ stated plans about the same. A worst-case prompt changed the plans and left the bids about the same.")],
    results=simplicity, bib="bib-engineering", poster=11.0,
    desc="Simple interfaces and short safety statements bring LLM agents closer to the best strategy in auctions and school choice. See how in a 40-second video."),
"choose-your-agent": dict(
    title="Choose Your Agent", sub="Tradeoffs in Adopting AI Advisors, Coaches, and Delegates in Multi-Party Negotiation",
    authors=[(KZ, "1"), (THAIN, "2"), (TSAI, "2"), (WEXLER, "2"), (QIAN, "2")], affils=["Harvard University", "Google DeepMind"],
    venue="AAMAS 2026 ES Workshop", award="",
    links=[("Read the paper", "https://arxiv.org/abs/2602.12089"), ("Deliberate Lab platform", "https://github.com/PAIR-code/deliberate-lab")],
    intro="243 people bargained in groups of three with the same AI in three roles. They preferred the Advisor, and groups gained the most when they had access to the Delegate.",
    heading="One AI in three roles",
    chapters=[("Modes", "Three ways to use the AI", "The Advisor suggests an offer, the Coach comments on yours, and the Delegate plays the turn for you. Each group played three games, one with each mode."),
              ("Preference", "What people chose", "Asked which mode they would use if they played again, 44% chose the Advisor, 21% no AI, 19% the Delegate, and 15% the Coach."),
              ("Surplus", "What groups gained", "Compared with groups that had no AI, access to the Delegate raised group surplus by 8.4 points of the best possible total, with a 95% interval from 0.6 to 16.2."),
              ("Filter", "What people did with the AI", "People edited 29% of the Advisor’s offers before sending them and kept their own offer 70% of the time after the Coach’s feedback. The Delegate’s offers went out as written.")],
    results=choose, bib="bib-choose", poster=11.5,
    desc="People bargain with the same AI as an Advisor, a Coach, or a Delegate. See what they preferred and what groups gained in a 40-second video."),
"llm-bidders": dict(
    title="LLM Bidders", sub="Preserve the Mechanism-Level Orderings of Human Bidders",
    authors=[(SHAH, "1,*"), (KZ, "2,*"), (("Arif K. Dayi", ""), "2"), (("Yanchen Jiang", "https://yanchenjiang.github.io/"), "3"), (HORTON, "1,4"), (("Jeffrey G. Wang", ""), "5"), (PARKES, "2")],
    affils=["MIT", "Harvard University", "Google Research", "NBER", "OpenAI"],
    venue="NeurIPS 2024 Workshop · ACM EC 2024 Poster", award="",
    links=[("Read the paper", "https://arxiv.org/abs/2507.09083"), ("Code and data", "https://github.com/KeHang-Zhu/llm-auction")],
    intro="Five language models bid in seven auction formats from the laboratory literature. Their deviations from theory differ from people’s in size and direction. "
          "Formats that are hard for people are mostly hard for GPT-4o, Claude 3.5 Haiku, and Gemini 2.0 Flash as well.",
    heading="Three ways to compare LLM bidders with people",
    chapters=[("Question", "Size, direction, ordering", "Laboratory studies show how people deviate from auction theory. The paper checks whether LLM bidders deviate by the same amount, in the same direction, and in the same order across formats."),
              ("Deviations", "Where they differ", "In the second-price auction with a common value, GPT-4o deviates by 41% on average and people by 18%. People mostly bid above value, GPT-4o below."),
              ("Ordering", "Where they agree", "Eight of the ten pairs of private-value formats rank the same way for GPT-4o as for people. Both exceptions involve the closed clock."),
              ("Application", "Two closing rules", "With a fixed end, 63% of GPT-4o’s auctions are decided in the last period. When late bids extend the auction, 7% are. Field data from eBay and Amazon show the same ordering.")],
    results=bidders, bib="bib-benchmarking", poster=31.5,
    desc="Do LLM bidders deviate from auction theory as people do? Size and direction differ, and the ordering of formats agrees. See the evidence in a 40-second video."),
}

TROPHY = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
          '<path d="M7 3h10v5a5 5 0 0 1-10 0V3Z"/><path d="M7 5H4v2a4 4 0 0 0 4 4M17 5h3v2a4 4 0 0 1-4 4M12 13v4M8 21h8M9 17h6"/></svg>')


def bibtex(key):
    m = re.search(rf'id="{key}">(.*?)</script>', ABOUT, re.S)
    return m.group(1).strip()


def page(slug, p):
    t, url = TIMES[slug], f"{SITE}/projects/{slug}/"
    full = f"{p['title']}: {p['sub']}" if not p["sub"].startswith(("Between", "Preserve")) else f"{p['title']} {p['sub']}"
    esc = html.escape
    sup = lambda s: f"<sup>{s}</sup>" if len(p["affils"]) > 1 else ""
    authors = "".join(f'<li>{f"<a href={chr(34)}{u}{chr(34)}>{esc(n)}</a>" if u else esc(n)}{sup(a)}</li>' for (n, u), a in p["authors"])
    affils = "".join(f"<span><sup>{i}</sup>{a}</span>" for i, a in enumerate(p["affils"], 1)) + ("<span><sup>*</sup>Equal contribution</span>" if any("*" in a for _, a in p["authors"]) else "")
    links = "".join(f'<a class="button{" primary" if i == 0 else ""}" href="{u}">{esc(n)}</a>' for i, (n, u) in enumerate(p["links"]))
    tabs = "".join(f'<button class="tab" type="button" data-start="{c["start"]}" data-name="{n}"{" aria-current=step" if i == 0 else ""}>{n}<small>{s}</small><i></i></button>'
                   for i, ((n, s, _), c) in enumerate(zip(p["chapters"], t["chapters"])))
    caps = "".join(f'<p{" class=on" if i == 0 else ""}>{c}</p>' for i, (_, _, c) in enumerate(p["chapters"]))
    press = "".join(f'<p class="press">In the press: {", ".join(f"<a href={chr(34)}{u}{chr(34)}>{esc(n)}</a>" for n, u in p["press"])}</p>\n' for _ in "x" if p.get("press"))
    head, lead, body = p["results"]()
    assert len(p["chapters"]) == len(t["chapters"]), slug
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(full)}</title>
<meta name="description" content="{esc(p['desc'])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Kehang Zhu">
<meta property="og:title" content="{esc(full)}">
<meta property="og:description" content="{esc(p['desc'])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{url}poster.jpg">
<meta property="og:image:width" content="1920">
<meta property="og:image:height" content="1080">
<meta property="og:video" content="{url}video.mp4">
<meta property="og:video:type" content="video/mp4">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" type="image/svg+xml" href="/images/favicon.svg">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&amp;display=swap">
<link rel="stylesheet" href="../assets/project.css">
<script src="../assets/project.js" defer></script>
</head>
<body>
<a class="skip" href="#video">Skip to the video</a>
<header class="hero wrap">
<h1>{esc(p['title'])} <span>{esc(p['sub'])}</span></h1>
<ul class="authors">{authors}</ul>
<p class="affiliations">{affils}</p>
{f'<p class="venue">{p["venue"]}</p>' if p["venue"] else ''}{f'<p class="award">{TROPHY}{p["award"]}</p>' if p["award"] else ''}
<nav class="links" aria-label="Paper and resources">{links}</nav>
{press}<p class="intro">{p['intro']}</p>
</header>
<main class="wrap">
<section id="video" aria-labelledby="video-title">
<h2 id="video-title">{p['heading']}</h2>
<div class="explainer" data-length="{t['duration']}">
<div class="tabs" role="group" aria-label="Chapters of the video">{tabs}</div>
<video src="video.mp4" poster="poster.jpg" width="1920" height="1080" preload="metadata" muted playsinline controls aria-label="Silent {round(t['duration'])}-second video about the paper; the text below it covers each chapter"></video>
<div class="captions">{caps}</div>
<div class="controls"><button class="play" type="button">Play</button><input type="range" min="0" max="{t['duration']}" step="0.05" value="0" aria-label="Position in the video"><button class="full" type="button"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M1.5 5v-3.500h3.500M9 1.500h3.500v3.500M12.500 9v3.500h-3.500M5 12.500h-3.500v-3.500"/></svg>Full screen</button></div>
</div>
</section>
<section class="results" aria-labelledby="results-title">
<h2 id="results-title">{head}</h2>
{f'<p>{lead}</p>' if lead else ''}{body}
</section>
<details class="cite"><summary>Cite this paper</summary><pre>{esc(bibtex(p['bib']))}</pre><button type="button">Copy BibTeX</button></details>
</main>
<footer class="wrap"><span><a href="{SITE}/">Kehang Zhu</a></span><span><a href="{SITE}/#my-research">More research</a></span></footer>
</body>
</html>
"""


if __name__ == "__main__":
    for slug in sys.argv[1:] or PAGES:
        d, p = OUT / slug, PAGES[slug]
        d.mkdir(exist_ok=True)
        (d / "index.html").write_text(page(slug, p))
        video, poster = d / "video.mp4", d / "poster.jpg"
        if not poster.exists() or poster.stat().st_mtime < video.stat().st_mtime:
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(p["poster"]), "-i", video, "-frames:v", "1", "-q:v", "3", poster], check=True)
        print(f"projects/{slug}/  video {video.stat().st_size / 1e6:.1f} MB, {TIMES[slug]['duration']} s")
