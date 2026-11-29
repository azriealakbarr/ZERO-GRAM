**WORLD IDEAS FOR STUDENT ESSAY (WISE) 2027**

*Theme: Bridging Divides Through Creativity: Youth Contributions to Global Social Development*

**Sub-Theme: Environment**

**ZERO-GRAM: Re-Engineering South Korea's RFID Food Waste Accountability System for Indonesia's Urban Waste Emergency**

**Written by:**

**Azrieal Akbar Zackiansyah (E31241909) — Team Leader**

Informatics Management, Jember State Polytechnic, Indonesia

**Park Hyerim (2023019770) — Team Member**

Computer Science, Kyungpook National University, South Korea

**2026**

**ZERO-GRAM: Re-Engineering South Korea's RFID Food Waste Accountability System for Indonesia's Urban Waste Emergency**

**INTRODUCTION**

Every kilogram of discarded food carries a hidden environmental cost, yet in most Indonesian cities, nobody standing at the household bin ever sees the bill. In South Korean apartment complexes equipped with Radio Frequency Identification (RFID) waste systems, disposing of kitchen scraps is a measured transaction: residents tap a household card before opening the bin, and internal scales record the exact weight discarded by that household (Lee & Jung, 2017; Yeongdeungpo-gu Office, n.d.). Across the ocean in Greater Jakarta, households routinely toss wet organic leftovers into mixed black bags without weighing, separating, or paying per kilogram. Those bags travel to the Bantar Gebang Integrated Waste Disposal Site, where waste mounds already rise 40 to 50 meters high and exceed 80 million tonnes, culminating in a fatal garbage avalanche on March 8, 2026 (Eco-Business, 2026; The Jakarta Post, 2026). Collaborating across borders as an Informatics Management student at Jember State Polytechnic in Indonesia and a Computer Science student at Kyungpook National University in South Korea led us to a direct observation: the gap between Seoul and Jakarta on urban food waste is driven less by national wealth than by system accountability.

Globally, household disposal habits sit at the core of the environmental food waste crisis. According to the United Nations Environment Programme (UNEP, 2024), the world generated 1.05 billion tonnes of food waste across retail, food service, and households in 2022, with households alone responsible for 631 million tonnes, or roughly 60 percent of the total. Although Sustainable Development Goal (SDG) Target 12.3 calls to halve global per capita food waste by 2030, rapidly urbanizing cities continue to face mounting organic loads. In Indonesia, UNEP (2024) estimates household food waste at 14.73 million tonnes annually, the largest volume in Southeast Asia. A national baseline study by Indonesia's Ministry of National Development Planning (Kementerian PPN/Bappenas, 2021) reveals an even broader toll across the full supply chain: Indonesia loses and wastes 23 to 48 million tonnes of food every year (115 to 184 kilograms per person), causing annual economic losses of IDR 213 trillion to IDR 551 trillion, equivalent to 4% to 5% of national GDP.

Data from Indonesia's National Waste Management Information System (SIPSN) highlights why food waste is Indonesia's most pressing urban environmental blind spot. Out of roughly 33.79 million tonnes of municipal waste recorded nationally in 2024, food waste constituted the single largest category at 39.36%, more than double the share of plastic waste at 19.64% (KLHK, 2024). Jakarta alone dispatches 7,400 to 9,000 tonnes of daily waste toward Bantar Gebang, a 110.3-hectare facility long strained by unstable open dumping beyond its structural capacity (BeritaJakarta, 2026; Eco-Business, 2026). When wet organic scraps enter landfills unsorted, they generate toxic leachate and potent methane emissions while destabilizing waste slopes. Remediating these environmental hazards downstream is far costlier than intercepting organic waste at the neighborhood level.

However, Indonesia cannot simply import South Korea's municipal hardware. Installing proprietary RFID kiosks across horizontal *kampung* neighborhoods ignores Indonesia's municipal budget constraints, uneven residential layouts, and millions of informal waste workers. Bridging this environmental and technological divide requires **creative re-engineering** rather than mechanical replication. Grounded in our youth-led, cross-border systems design perspective, this essay proposes **ZERO-GRAM**, a mobile-first, QRIS-integrated food waste accountability framework that translates South Korea's weight-based feedback principle onto Indonesia's existing digital payment rails while elevating informal waste pickers (*pemulung*) into salaried community stewards.

**BODY**

**A. Finding What Is Missing: Why Current Indonesian Policies Fall Short**

Before proposing a new architecture, it is essential to examine existing Indonesian policies and identify precisely where the operational gap persists. Legally, Indonesia does not lack environmental mandates. Law No. 18 of 2008 on Waste Management (Article 44) required regional governments to plan and close open-dumping landfills within five years of enactment, a deadline that lapsed in 2013 without nationwide compliance (Pemerintah Republik Indonesia, 2008). Presidential Regulation No. 97 of 2017 (*Jakstranas*) subsequently targeted 30% waste reduction at the source and 70% proper waste handling by 2025 (Pemerintah Republik Indonesia, 2017). At the municipal level, Jakarta enacted Regional Regulation (Perda) No. 1 of 2024, establishing tiered household waste retribution fees tied to residential electricity capacity, ranging from IDR 0 for 450–900 VA homes to IDR 10,000–77,000 per month for higher tiers, while waiving fees for households that actively sort waste through registered community waste banks (*bank sampah*) (Pemerintah Provinsi DKI Jakarta, 2024).

Despite these legal instruments, three structural gaps prevent upstream organic waste reduction:

1\. **Flat Proxies Instead of Marginal Weight Accountability:** Tying monthly waste fees to electricity capacity (Perda No. 1/2024) taxes approximate household wealth rather than actual disposal behavior. A household discarding 25 kilograms of leftover food per month pays the exact same fixed rate as one discarding 5 kilograms. Without real-time weight feedback or marginal cost signals at the bin, residents experience no direct incentive to alter purchasing or kitchen habits.

2\. **Dry-Centric Grassroots Infrastructure:** Indonesia's *bank sampah* network has proven valuable for aggregating dry recyclables such as PET bottles, paper, and metals (Abdillah et al., 2024). However, community waste banks rarely accept daily wet kitchen scraps because food waste decomposes within hours, demands daily collection logistics, and lacks an immediate cash-per-kilogram buyer at household scale.

3\. **Exclusion of the Informal Workforce and End-of-Pipe Reliance:** Informal waste pickers (*pemulung*) perform the recovery work that sustains Indonesian recycling chains, yet they remain largely outside formal municipal governance, facing hazardous working conditions and unstable earnings (Sasaki et al., 2014). Meanwhile, Jakarta's five-year extension of Bantar Gebang cooperation through 2031 alongside downstream Refuse-Derived Fuel (RDF) facilities continues to treat symptoms at the end of the pipeline rather than reshaping household disposal at the source (BeritaJakarta, 2026).

In short, Indonesia possesses national waste targets, dry-waste community networks, and a massive informal recovery workforce, yet it lacks an accountable, inclusive mechanism for capturing wet household food waste before it enters mixed municipal trucks.

**B. Establishing Novelty: Lessons from South Korea and Creative Re-Engineering**

South Korea demonstrates that household food waste patterns respond measurably to institutional design. Confronting severe landfill shortages in the early 1990s, South Korea launched its nationwide Volume-Based Waste Fee (VBWF) system in 1995, ending free flat-rate municipal disposal (Lee et al., 2024). In 2005, the government prohibited the direct landfilling of raw food waste, followed in 2010–2013 by nationwide volume- and weight-based food waste billing, including RFID-enabled smart bins across multi-family housing complexes (Lee et al., 2024). By 2024, the Korea Environment Corporation (K-eco, 2024) had cumulatively deployed 142,837 RFID food waste measuring units nationwide, supporting a food waste recycling rate between 95% and 98% by converting separated organics into animal feed (42%–51%), compost (26%–33%), and biogas energy (14%–16%) (Lee et al., 2024).

Empirical research confirms that shifting accountability from anonymous group billing to individual households drives measurable environmental change. Using Difference-in-Differences and Propensity Score Matching across Seoul apartment complexes, Lee and Jung (2017) analyzed the policy transition from community-based flat charging to an individual RFID household weight-based fee. While matched control complexes retaining shared billing showed virtually no reduction (shifting slightly in mean log disposal from 8.985 to 8.996), complexes adopting individual RFID billing recorded a significant decline in mean log food waste disposal from 9.330 to 8.888 by curbing free-riding behavior (Lee & Jung, 2017). Complementing economic pricing, such as RFID rates of 130 KRW per kilogram published by Seoul districts like Yeongdeungpo-gu, municipal guidelines from districts such as Gangseo-gu Office explicitly instruct residents to drain excess water and rinse salty foods before disposal (Gangseo-gu Office, n.d.; Yeongdeungpo-gu Office, n.d.). Together, transparent weight measurement, clear preparation rules, and point-based reduction rewards (SDG Local Action, 2024) make wasted food both visible and consequential.

True innovation for Indonesia, however, requires bridging two distinct divides simultaneously: the **global infrastructure divide** between South Korea's high-capex municipal hardware and Indonesia's urban fiscal realities, and the **domestic formal–informal divide** separating municipal agencies from *pemulung*. As summarized in Table 1, ZERO-GRAM achieves this through creative re-engineering across four core dimensions.

**Table 1.** *Creative Re-Engineering of South Korea's RFID Food Waste Model into ZERO-GRAM*

| **System Dimension** | **South Korean Model (Baseline)** | **ZERO-GRAM Adaptation (Indonesia)** | **Divide Bridged** |
| --- | --- | --- | --- |
| **User Identification & Payment** | Proprietary RFID card + monthly apartment utility bill | **QRIS & e-wallet** (GoPay, OVO, DANA) or offline proxy card | Replaces proprietary card logistics using Indonesia's 57–59M QRIS user base (Bank Indonesia, 2025) |
| **Collection Hardware** | Dedicated smart kiosk per apartment building | **Retrofitted community scale-bin** (ESP32 + load cell + drainage tray) per *RT/RW* hub | Lowers per-household capex; aligns with horizontal *RT/RW* neighborhood governance |
| **Behavioral Curve** | Immediate weight-based fee (~130 KRW/kg) + reduction points | **Reward-first onboarding** (cashback + Perda retribution waiver) before excess micro-fees | Builds trust and avoids initial public backlash against paying for disposal |
| **Labor & Processing** | Formal municipal haulers & centralized plants | \**Formalized* pemulung *("Waste Guardians")*\* + decentralized Black Soldier Fly (BSF) units | Integrates informal workers into cooperatives (Colombijn & Morbidini, 2017) |

With Indonesian internet penetration reaching 80.66%, representing 229.43 million users connected overwhelmingly via smartphones (APJII, 2025), and QRIS adoption surpassing 57 million users and 39.3 million merchants by mid-2025 (Bank Indonesia, 2025), Indonesia already possesses universal digital micro-payment rails. Rather than manufacturing millions of smart cards, ZERO-GRAM repurposes existing fintech infrastructure into a neighborhood environmental accountability engine.

**C. System Mechanism: Actors, Decisions, Workflows, and Edge Cases**

An engineering-informed proposal must specify not only what an innovation achieves, but **who** executes each step, **how** data and material move, **when** rules trigger, and **what happens if** field conditions deviate from ideal assumptions.

**1\. Core Actors (*Who*)**

• **Households (Waste Generators):** Separate kitchen scraps from inorganic trash, drain liquid at home, and deposit organic waste at their designated *RT/RW* ZERO-GRAM point.

• \**Waste Guardians (Formalized* Pemulung*): Trained neighborhood operators recruited from existing informal waste workers via cooperative partnerships, drawing on proven local precedents such as* Koperasi Pemulung Berdaya\* in South Tangerang, which connects roughly 4,000 waste pickers across Jabodetabek (RMOL, 2026). Waste Guardians verify organic purity, assist non-smartphone households, maintain bin hygiene, and transfer clean organics to local Black Soldier Fly (BSF) bioconversion or composting facilities.

• \**Neighborhood Units (*RT/RW*) & Waste Banks:*\* Host the shared community scale-bin and coordinate resident registration.

• \**Municipal Agencies (*Dinas Lingkungan Hidup*) & Fintech Partners:*\* Connect verified participation logs to Perda No. 1/2024 retribution exemptions and facilitate QRIS micro-cashback and micro-fee settlement.

**2\. Operational Workflow (*How* and *When*)**

As illustrated in Figure 1, each disposal event follows a deterministic verification and incentive loop designed to combine automated weighing with human purity checks.

![Word image 1](assets/image-001.png)

*Figure 1.* ZERO-GRAM Operational Workflow and Decision Logic.

To smooth behavioral adoption, incentives activate across three progressive stages:

1\. **Phase-In Calibration (Months 1–3):** The scale-bin records household disposal weights without imposing fees, establishing a baseline adjusted for household size while building daily separation routines.

2\. **Reward-First Activation (Months 4–6):** Households maintaining clean organic separation and reducing monthly wet weight by at least 10% below baseline receive e-wallet micro-cashback and digital verification for Jakarta's Perda No. 1/2024 "sort-at-source" fee exemption, adapting Seoul's reduction-point logic (SDG Local Action, 2024).

3\. **Graduated Micro-Accountability (Month 7+):** Once habits stabilize, households discarding beyond a reasonable monthly free-tier allowance incur a transparent per-100-gram micro-fee settled via QRIS.

**3\. Edge Cases, Privacy, and Fallback Protocols (*What If?*)**

• **What if a household lacks a smartphone or digital literacy?** Waste Guardians carry physical NFC/QR proxy cards mapped to *RT*\-verified household IDs. Elderly or unbanked residents simply present their proxy card while the Guardian weighs and logs the deposit, ensuring the digital divide never blocks community participation.

• **What if neighborhood internet connectivity fails?** Relying on uninterrupted 4G coverage in dense urban *kampungs* creates a single point of failure. The scale unit, built around a low-cost ESP32 microcontroller and HX711 load-cell sensor, caches cryptographically signed weight records in local flash memory and batch-syncs over MQTT/HTTPS upon reconnection, or tethers automatically to the Waste Guardian's phone during daily collection.

• **What if excess moisture distorts weight readings?** Mirroring Gangseo-gu Office's moisture-removal guidance (Gangseo-gu Office, n.d.), each community bin features a dual-layer perforated drainage tray above a removable greywater sump, ensuring households are weighed on solid organic matter rather than cooking water while preventing foul odor buildup.

• **What if households dump scraps outside the bin to evade fees?** ZERO-GRAM mitigates illegal dumping through three safeguards: a generous baseline allowance, a reward-first entry phase before any penalty exists, and community-embedded Waste Guardians who manage bin hours and foster neighborhood peer accountability rather than distant top-down policing.

• **What about household data privacy?** Under Indonesia's Personal Data Protection Law (Law No. 27 of 2022, fully enforceable since October 2024; Pemerintah Republik Indonesia, 2022), connecting household waste logs to payment accounts demands *privacy-by-design*. ZERO-GRAM separates financial settlement from environmental telemetry using one-way tokenized household identifiers: municipal dashboards receive only anonymized *RT/RW* tonnage metrics and binary eligibility flags for Perda fee waivers, never granular household consumption profiles.

**D. Making It Realistic and Measurable: Economics, Implementation, and Youth Agency**

A technically sound environmental system still collapses if its unit economics or institutional pathway fail under scrutiny. Crucially, micro-fees from excess food waste alone **cannot** sustainably fund Waste Guardian salaries, especially if the system succeeds in reducing household waste. Therefore, ZERO-GRAM adopts a **blended circular revenue model** linking upstream accountability to downstream organic valorization via Black Soldier Fly (BSF) larvae bioconversion and composting. Empirical research in West Jakarta shows that BSF bioconversion holds substantial potential to reduce municipal food loss and waste in dense urban districts (Oemar et al., 2023), while financial viability modeling in Surabaya by Grau et al. (2023) demonstrates how decentralized versus centralized BSF processing scales economically when gate fees and larval or compost off-take revenues are aligned. Within ZERO-GRAM, behavioral micro-fees fund IoT maintenance and cashback pools, while Waste Guardian stipends and social protection are sustained through three stable pillars: (1) BSF protein/frass and compost off-take revenues, (2) municipal *avoided-tipping-fee* reallocations tied to verified landfill diversion, and (3) corporate Extended Producer Responsibility (EPR) and ESG partnerships.

**1\. Phased Implementation Roadmap & Stakeholders**

To move from university prototype to municipal policy without overwhelming local budgets, deployment is structured into three auditable phases (Table 2).

**Table 2.** *ZERO-GRAM Phased Implementation Roadmap and Stakeholder Roles*

| **Phase** | **Timeline** | **Core Activities** | **Key Stakeholders** | **Target Milestone** |
| --- | --- | --- | --- | --- |
| **Phase 1: Prototype & Co-Design** | Months 1–6 | University CS & Environmental teams build open-source QRIS webhook app, ESP32 load-cell terminal, and offline sync; co-design proxy workflows with *pemulung* | University Innovation Hubs, Waste4Change / local waste-tech startups, *pemulung* cooperatives | Working TRL-5 hardware/software kit validated for moisture drainage & offline reliability |
| **Phase 2: Controlled Urban Pilot** | Months 7–15 | Deploy across 5 urban *RT/RW* clusters in South Jakarta or Bandung (~250–300 households); formalize 10–15 Waste Guardians linked to local BSF facilities | *RT/RW* leaders, *Dinas Lingkungan Hidup*, *Bank Sampah*, local BSF operators | 90-day baseline + 6-month reward/micro-fee dataset measuring weight drop & purity |
| **Phase 3: Municipal & Policy Scaling** | Years 2–4 | Connect anonymized telemetry APIs to Perda No. 1/2024 retribution waivers; integrate corporate EPR funding; replicate across Tier-2 cities | Provincial Governments, Bank Indonesia / QRIS aggregators, Bappenas, KLHK | Integration into regional *Jakstrada* waste action plans |

**2\. Strategic Risks, Counterarguments, and SWOT Matrix**

Two common objections warrant direct responses. First, critics argue that smart waste hardware is unaffordable for developing cities. By sharing one retrofitted community terminal across 40–60 households and replacing proprietary RFID cards with residents' existing QRIS-enabled smartphones, hardware expenditure per household drops sharply, representing a fraction of Indonesia's IDR 213–551 trillion annual food waste loss (Kementerian PPN/Bappenas, 2021). Second, critics warn of cultural resistance to paying for garbage. South Korea itself faced public pushback when introducing VBWF in 1995 (Lee et al., 2024). ZERO-GRAM directly addresses this friction by inverting the onboarding curve, leading with e-wallet cashback and retribution exemptions before introducing excess-only micro-fees. Table 3 synthesizes these internal capabilities and external risks.

**Table 3.** *ZERO-GRAM Strategic SWOT Matrix*

| **Helpful Factors** | **Harmful Factors** |
| --- | --- |
| **Strengths:**<br><br>1\. Eliminates proprietary card issuance by riding on 57–59M QRIS users.<br><br>2\. Integrates *pemulung* as salaried Waste Guardians rather than displacing them.<br><br>3\. Offline-resilient ESP32 telemetry with UU PDP-compliant tokenization.<br><br>4\. Reward-first behavioral design lowers early adoption friction. | **Weaknesses:**<br><br>1\. Requires consistent household education on separating wet vs. dry waste.<br><br>2\. Relies on steady downstream BSF/compost off-take capacity.<br><br>3\. *RT/RW* bin placement requires neighborhood consensus on maintenance and odor control. |
| **Opportunities:**<br><br>1\. Directly operationalizes Perda DKI Jakarta No. 1/2024 sorting exemptions.<br><br>2\. Strong fit for FMCG EPR/ESG financing and campus startup incubators.<br><br>3\. Generates Indonesia's first granular, verifiable household organic waste dataset. | **Threats:**<br><br>1\. Illegal dumping into street drains if excess micro-fees are calibrated too harshly.<br><br>2\. Coordination silos between municipal sanitation offices and fintech partners.<br><br>3\. Market price fluctuations for compost and BSF feed outputs. |

**3\. Measurable Success Indicators (KPIs)**

Consistent with rigorous engineering evaluation, Phase 2 pilot effectiveness must be audited against four quantitative indicators rather than subjective impressions:

1\. **Recorded Organic Weight Reduction:** Target a ≥15% reduction in monthly solid food waste deposited per household within six months of activating weight feedback, benchmarked against the statistically significant disposal reductions documented in Seoul's RFID transition (Lee & Jung, 2017).

2\. **Organic Purity Rate:** ≥85% of collected batches passing Waste Guardian inspection free from plastic, glass, or hazardous contamination.

3\. **Informal Worker Livelihood Uplift:** Verified improvement in monthly income stability, PPE compliance, and formal social-security enrollment (*BPJS Ketenagakerjaan*) for participating Waste Guardians relative to baseline dumpsite vulnerability (Sasaki et al., 2014).

4\. **Landfill Diversion & Telemetry Reliability:** Total neighborhood tonnage diverted from municipal landfill transport to BSF/composting, paired with ≥95% bin-to-cloud sync uptime.

**4\. Youth as Cross-Border System Builders**

WISE 2027 asks how youth creativity can bridge global divides. As an Indonesian–South Korean student team combining Informatics Management and Computer Science, we see youth not as passive commentators on global disparities, but as practical system integrators. Working together across Jember State Polytechnic and Kyungpook National University allowed us to validate how household RFID accountability operates on the ground in South Korea while designing around the lived infrastructure and informal labor realities of Indonesian neighborhoods. The technical stack behind ZERO-GRAM (microcontroller telemetry, QRIS webhook reconciliation, privacy-preserving tokenization, and open-data dashboards) lies squarely within the capabilities of university capstone teams. Combined with environmental and economics peers designing behavioral nudges and BSF off-take contracts alongside *pemulung* cooperatives, youth become the creative bridge turning proven global accountability principles into locally owned environmental infrastructure.

**CONCLUSION**

Indonesia's urban food waste emergency persists not because citizens lack concern or laws lack ambition, but because flat-rate disposal systems hide the environmental cost of every wasted gram inside anonymous mixed garbage bags. With food scraps accounting for 39.36% of Indonesia's municipal waste (more than double the share of plastic) and Bantar Gebang's 80-million-tonne mounds tragically underscoring the human and ecological cost of open-dumping failure, delaying upstream reform is unsustainable. Meanwhile, South Korea's trajectory in lifting food waste recycling to 95%–98% through volume-based pricing, landfill bans, and weight-based household accountability demonstrates that structured incentives can decisively reshape urban disposal behavior.

ZERO-GRAM bridges the divide between these two realities without importing expensive proprietary hardware. By re-engineering South Korea's weight-based feedback principle onto Indonesia's existing QRIS digital payment ecosystem, embedding privacy-by-design compliance, leading with positive rewards, and formalizing *pemulung* as Waste Guardians linked to circular BSF processing, the framework turns both an infrastructure gap and a social divide into an inclusive environmental solution. Prototyped by cross-border youth teams and audited against transparent diversion, purity, and livelihood benchmarks, ZERO-GRAM offers a realistic, measurable pathway to keep organic waste out of Indonesia's overflowing landfills while honoring the workers who keep our cities clean.

**REFERENCES**

Abdillah, A., Widianingsih, I., Buchari, R. A., & Nurasa, H. (2024). Trends in community-based waste management practice through waste bank in Indonesia: Towards local environmental resilience. *Local Environment*, *29*(8), 1004–1007. https://doi.org/10.1080/13549839.2024.2353043

Asosiasi Penyelenggara Jasa Internet Indonesia (APJII). (2025). *Survei penetrasi internet dan perilaku pengguna internet Indonesia 2025*. APJII.

Bank Indonesia. (2025). *QRIS Jelajah Indonesia 2025 dorong digitalisasi dengan wisata budaya* (Siaran Pers No. 27/170/DKom). Bank Indonesia.

BeritaJakarta. (2026, October 26). *Jakarta-Bekasi perpanjang kerja sama pengelolaan TPST Bantargebang*. Pemerintah Provinsi DKI Jakarta.

Colombijn, F., & Morbidini, M. (2017). Pros and cons of the formation of waste-pickers' cooperatives: A comparison between Brazil and Indonesia. *Decision*, *44*(2), 91–101. https://doi.org/10.1007/s40622-017-0149-5

Eco-Business. (2026, March 26). *Indonesia landfill disaster raises alarm over systemic failures*. Eco-Business.

Gangseo-gu Office. (n.d.). *음식물류 폐기물 배출 방법 안내 \[Food waste disposal method guidelines\]*. Seoul Gangseo-gu Office. https://www.gangseo.seoul.kr

Grau, M. G. P., Dortmans, B. M. A., Egger, J., Virard, G., & Zurbrügg, C. (2023). Modelling the financial viability of centralised and decentralised black soldier fly larvae waste processing units in Surabaya, Indonesia. *Journal of Insects as Food and Feed*, *9*(3), 303–316. https://doi.org/10.3920/JIFF2022.0012

Kementerian Lingkungan Hidup dan Kehutanan (KLHK). (2024). *Sistem Informasi Pengelolaan Sampah Nasional (SIPSN): Capaian kinerja pengelolaan sampah tahun 2024*. KLHK Republik Indonesia.

Kementerian PPN/Bappenas. (2021). *Laporan kajian food loss and waste di Indonesia: Dalam rangka mendukung penerapan ekonomi sirkular dan pembangunan rendah karbon*. Kementerian PPN/Bappenas, WRI Indonesia, & Waste4Change.

Korea Environment Corporation (K-eco). (2024). *RFID-based food waste management system operational statistics*. Korea Environment Corporation.

Lee, E., Shurson, G., Oh, S.-H., & Jang, J.-C. (2024). The management of food waste recycling for a sustainable future: A case study on South Korea. *Sustainability*, *16*(2), 854. https://doi.org/10.3390/su16020854

Lee, S., & Jung, K. (2017). Exploring effective incentive design to reduce food waste: A natural experiment of policy change from community based charge to RFID based weight charge. *Sustainability*, *9*(11), 2046. https://doi.org/10.3390/su9112046

Oemar, T., Purwaningrum, P., Ruhiyat, R., & Ashardiono, F. (2023). Potential of Black Soldier Fly (BSF) in reducing municipal food loss and waste (FLW) at Taman Sari District, West Jakarta. *Indonesian Journal of Urban and Environmental Technology*, *6*(2), 132–144. https://doi.org/10.25105/urbanenvirotech.v6i2.16932

Pemerintah Provinsi DKI Jakarta. (2024). *Peraturan Daerah (Perda) Provinsi DKI Jakarta Nomor 1 Tahun 2024 tentang Pajak Daerah dan Retribusi Daerah*.

Pemerintah Republik Indonesia. (2008). *Undang-Undang Nomor 18 Tahun 2008 tentang Pengelolaan Sampah*.

Pemerintah Republik Indonesia. (2017). *Peraturan Presiden Nomor 97 Tahun 2017 tentang Kebijakan dan Strategi Nasional Pengelolaan Sampah Rumah Tangga dan Sampah Sejenis Sampah Rumah Tangga (Jakstranas)*.

Pemerintah Republik Indonesia. (2022). *Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi*.

RMOL. (2026, October 17). *13 negara pelajari model daur ulang sampah di Serpong*. Rakyat Merdeka Online.

Sasaki, S., Araki, T., Tambunan, A. H., & Prasadja, H. (2014). Household income, living and working conditions of dumpsite waste pickers in Bantar Gebang: Toward integrated waste management in Indonesia. *Resources, Conservation and Recycling*, *89*, 11–21. https://doi.org/10.1016/j.resconrec.2014.05.006

SDG Local Action. (2024). *Seoul's pay-as-you-throw system to reduce food waste*. SDG Local Action.

The Jakarta Post. (2026, March 12). *Ticking waste time bomb* \[Editorial\]. The Jakarta Post.

United Nations Environment Programme (UNEP). (2024). *Food Waste Index Report 2024: Think Eat Save – Tracking progress to halve global food waste*. UNEP. https://www.unep.org/resources/publication/food-waste-index-report-2024

Yeongdeungpo-gu Office. (n.d.). *Food waste disposal guidelines (음식물류 폐기물 배출 안내)*. Seoul Yeongdeungpo-gu Office. https://www.ydp.go.kr/site/www/contents/contents.do?key=2736

**ATTACHMENT**

![Word image 2](assets/image-002.png)

*Figure A1.* ZERO-GRAM End-to-End Hardware-to-Cloud Architecture.

![Word image 3](assets/image-003.png)

*Figure A2.* ZERO-GRAM Mobile Application Interface Mockups (Household QRIS Scan, Monthly Baseline Tracker, and Waste Guardian Purity Verification).