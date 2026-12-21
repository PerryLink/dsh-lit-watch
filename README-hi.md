<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-tool-card-2026-12-13.png" width="100%" alt="dsh-lit-watch का वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में lit_watch_report कॉल खुला हुआ, उसके इनपुट आर्ग्युमेंट और टूल का वास्तविक आउटपुट">

<sub>वास्तविक स्क्रीनशॉट (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): Web UI <code>lit_watch_report</code> का परिणाम रेंडर करता है — एक वास्तविक Crossref रन पर Markdown सारांश: क्वेरी <code>retrieval-augmented generation citation attribution</code>, 9115 मिलानों में से 5 नए DOI, 5 पहले देखे गए। रन ने अस्थायी स्टेट रूट से api.crossref.org को वास्तव में क्वेरी किया; सत्र टूल के वास्तविक आउटपुट से बना होस्ट-सत्यापित v4 fixture है, कोई mockup नहीं।</sub>

# dsh-lit-watch

वर्तमान संस्करण `0.1.16`।

**इस खोज में पिछली बार से नया क्या है — और केवल वही।**

*समय विंडो के साथ सहेजी गई Crossref ग्रंथ-सूची क्वेरी, एक seen-DOI स्टोर ताकि दोहराए गए रन केवल वास्तव में नए आइटम लौटाएँ, और एक Markdown सारांश + SARIF।*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()

</div>

---

## यह क्या करता है

- **`lit_watch_add`** — एक नामित watch सहेजता है: एक Crossref `query.bibliographic` स्ट्रिंग, वैकल्पिक अतिरिक्त फ़िल्टर (`type:journal-article`), एक निश्चित `since` तिथि और पंक्तियों की संख्या।
- **`lit_watch_run`** — Crossref से क्वेरी करता है, केवल वे DOI रखता है जो स्थानीय seen स्टोर में नहीं हैं, सटीक URL दर्ज करता है, समय विंडो आगे बढ़ाता है और `runs.jsonl` में जोड़ता है। नेटवर्क विफलता प्रति watch रिपोर्ट होती है और उस watch को **आगे नहीं बढ़ाती**।
- **`lit_watch_report`** — Markdown सारांश (प्रति watch एक तालिका) + नए आइटम के लिए SARIF 2.1.0 नोट्स।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-flow-v5-light.svg" width="100%" alt="dsh-lit-watch संरचना: एक सहेजी गई Crossref क्वेरी और एक since विंडो मिलकर एक api.crossref.org/works URL बनाते हैं, नए DOI स्थानीय seen स्टोर से तुलना होते हैं, रन सटीक URL के साथ runs.jsonl में जुड़ता है, और Markdown सारांश तथा SARIF रेंडर होते हैं; विफल रन प्रति watch रिपोर्ट होता है और विंडो आगे नहीं बढ़ाता">
</picture>

*संरचना: क्वेरी → अंतर → रिकॉर्ड; `runs[]` और सारांश + SARIF दो आउटपुट हैं, और seen स्टोर ही वह चीज़ है जो दोहराए गए रन को केवल वास्तव में नए आइटम लौटाने देती है। डायग्राम के अंदर टोकन लेबल असली टूल और फ़ील्ड के नाम हैं, इसलिए एक ही चित्र पाँचों भाषाओं के लिए काम आता है।*

## सत्यापित प्रदाता क्षमता

`GET /works?query.bibliographic=…&filter=from-pub-date:…&rows=…&select=…` को 2026-11-08 को लाइव सत्यापित किया गया (HTTP 200, `total-results` और आइटम पार्स हुए)। प्लगइन बिल्कुल इसी रूप का उपयोग करता है; हर रन के साथ URL संग्रहीत होता है ताकि सारांश दोबारा बनाया जा सके।

## यह क्या नहीं करता

- **कोई प्रासंगिकता निर्णय नहीं।** एक watch एक `तिथि विंडो × क्वेरी` है; नया ≠ महत्वपूर्ण, और Crossref की कवरेज/देरी लागू होती है।
- **कोई पूर्ण पाठ, कोई सार, कोई उद्धरण गणना नहीं।** केवल `select` में माँगे गए फ़ील्ड।
- **कोई ईमेल/webhook अलर्ट नहीं।** रन कॉलर द्वारा संचालित होते हैं (होस्ट शेड्यूलर या उपयोगकर्ता)।
- **Crossref के अलावा कोई स्रोत नहीं।** PubMed/arXiv/CNKI watches दायरे से बाहर हैं।
- **कोई REP एविडेंस नहीं।** स्थिति स्थानीय JSON (`watches.json`, `seen.json`, `runs.jsonl`) है, REP रिकॉर्ड नहीं; यह स्पष्ट कहा गया है, जताया नहीं गया।

## समय विंडो

- किसी watch का पहला रन: `from-pub-date` नहीं, जब तक watch में `since` न हो।
- बाद के रन: `since = अंतिम सफल रन की तिथि − 1 दिन` (ओवरलैप), ताकि देर से इंडेक्स हुआ प्रकाशन छूटे नहीं; seen स्टोर ओवरलैप के डुप्लिकेट हटा देता है।
- विफल रन `lastRunAt` को अछूता छोड़ता है, इसलिए अगला रन अंतराल को छोड़ने के बजाय फिर से कवर करता है।

## टूल

### `lit_watch_add`

`{ name, query, filter?, since?, rows?, replace? }` → `{ ok, watch }`.

### `lit_watch_run`

`{ name?, fresh? }` → `{ ok, runs, totalNew, warnings }`.

### `lit_watch_report`

`{ runs? }` (डिफ़ॉल्ट: इतिहास से अंतिम 50) → `{ ok, markdown, sarif }`.

### त्रुटि कोड

टूल विफलताएँ: `INVALID_INPUT` · `WATCH_UNKNOWN` · `WATCH_EXISTS` · `LIMIT` · `STORE_ERROR`.

प्रति-watch रन त्रुटियाँ (`runs[].error` के अंदर): `blocked_host` · `invalid_url` · `too_many_redirects` · `timeout` · `http_error` · `invalid_response` · `network_error`.

## अनुकूलता और इंस्टॉल

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.4` (2026-12-18 को सत्यापित); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; DSH peer श्रेणियाँ `package.json` में हैं। |
| Node | `^22.19.0 \|\| >=24.9.0` (`24.22.1` पर परीक्षित), केवल ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| रनटाइम निर्भरताएँ | **शून्य** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-lit-watch
dsh --profile <name> --dump-config | grep dsh-lit-watch
```

> **परिवार-व्यापी peer नोट:** `@perrylink/dsh-research-core` को पूरे रिसर्च परिवार में एक ही, एकरूप इंस्टॉल अनुबंध के लिए peer के रूप में घोषित किया गया है, भले ही यह पैकेज रनटाइम पर उसे इम्पोर्ट नहीं करता।

## कॉन्फ़िगरेशन

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `enabled` | `true` | `false` कुछ भी माउंट नहीं करता |
| `root` | `.lit-watch` | watches, seen स्टोर, रन इतिहास, कैश |
| `userAgent` / `mailto` | `dsh-lit-watch/0.1.0 …` / — | Crossref polite pool |
| `timeoutMs` / `minIntervalMs` | `15000` / `150` | अनुरोध सीमाएँ |
| `retries` / `maxRedirects` | `1` / `3` | सीमित पुनः प्रयास/रीडायरेक्ट |
| `cacheTtlMs` | `21600000` | 6 घंटे का रिस्पॉन्स कैश (`fresh` इसे बायपास करता है) |
| `maxResults` / `maxWatches` | `100` / `50` | पंक्ति सीमा और watch सीमा |

## सुरक्षा सीमाएँ

- केवल HTTPS, सटीक-होस्ट अनुमति सूची (`api.crossref.org`), मैनुअल रीडायरेक्ट हर हॉप पर फिर से सत्यापित।
- URL में कोई क्रेडेंशियल नहीं, कोई कस्टम पोर्ट नहीं; क्वेरी टेक्स्ट के अलावा कोई उपयोगकर्ता डेटा नहीं भेजा जाता।
- गैर-2xx स्थितियाँ और गैर-JSON बॉडी watch को विफल करती हैं, खाली परिणाम नहीं मानी जातीं; रिस्पॉन्स कैश सटीक URL के SHA-256 से कुंजीबद्ध है।
- watch फ़ाइलें स्थानीय JSON हैं; लेखन केवल `root` के अंतर्गत होता है।

## मूल्यांकन

![dsh-lit-watch: रिपॉज़िटरी के गेटों का एक वास्तविक रन — TypeScript बिल्ड, 5 फ़ाइलों की टेस्ट सूट और पैकेज-सतह जाँच, सब ऑफ़लाइन](https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-demo.gif)

*इलस्ट्रेटिव मॉकअप — वास्तविक कमांड आउटपुट से रेंडर किए गए फ़्रेम; यह स्क्रीनशॉट नहीं है।*

*एनिमेटेड: रिपॉज़िटरी के अपने `pnpm run build` → `pnpm test` → `pnpm run verify:package` का वास्तविक stdout (ऑफ़लाइन fixture, कोई नेटवर्क नहीं; 2026-11-21 को पुनः चलाया गया)। सूट 5 फ़ाइलों में 31 परीक्षण पास करता है।*

**31 परीक्षण**: URL निर्माण (क्वेरी, संयुक्त फ़िल्टर, mailto), तिथि/नाम सत्यापन जिसमें असंभव कैलेंडर तिथियाँ भी शामिल हैं, आइटम पार्सिंग (DOI/शीर्षक आवश्यक, वर्ष/पत्रिका/लेखक) और विकृत रिस्पॉन्स की अस्वीकृति, केस-असंवेदनशील अंतर, तीन रनों में रनटाइम डीडुप (2 → 0 → 1 नए) विंडो उन्नयन के साथ, सटीक-URL कैश हिट, `fresh` बायपास और विकृत बॉडी को कैश करने से इनकार, विंडो उन्नयन के बिना स्थानीय नेटवर्क-विफलता अलगाव, watch प्रतिस्थापन/अज्ञात/सीमाएँ, भ्रष्ट स्टोर की अस्वीकृति, सारांश + इतिहास, HTTP सीमाएँ (अनुमति सूची, प्रति-हॉप रीडायरेक्ट पुनः सत्यापन, रीडायरेक्ट सीमा, गैर-2xx अस्वीकृति, 429 पुनः प्रयास, timeout, थ्रॉटल), टूल स्कीमा, add→run→report एंड-टू-एंड, विफलता शाखाएँ, प्लगइन अनुबंध, पैकेज अनुबंध।

कोई बेंचमार्क का दावा नहीं: मूल्य एक निश्चित seen स्टोर के विरुद्ध अंतर की शुद्धता है, जिसे परीक्षण पिन करते हैं; कोई लेबल किया गया प्रासंगिकता कॉर्पस नहीं है।

README का hero अब **वास्तविक टूल-परिणाम स्क्रीनशॉट** है, <code>docs/assets/dsh-lit-watch-tool-card-2026-12-13.png</code>: सत्र fixture टूल के वास्तविक आउटपुट से <code>make-session.mjs</code> द्वारा बनाया गया, होस्ट के v4 रीडर से सत्यापित, अलग <code>DSH_HOME</code> में DSH <code>dsh-v0.3.0-rc.1</code> Web UI द्वारा रेंडर और Playwright से 1440×900 पर कैप्चर किया गया (2026-12-13; कैप्चर पाइपलाइन: <a href="https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md"><code>00-live/fleet-2026-12-13/assets/toolview-capture/README.md</code></a>)। निर्मित इनपुट का आधार <code>capture.json</code> के <code>input_constructed</code>/<code>input_construction</code> फ़ील्ड में दर्ज है; पुराने प्रोग्रामेटिक hero, फ़्लो डायग्राम और डेमो चित्र बाहरी लिंक के लिए <code>docs/assets/</code> में बने रहते हैं।

## ज्ञात सीमाएँ (v0.1)

- `query.bibliographic` की रैंकिंग Crossref की है; एक watch उन प्रासंगिक आइटम चूक सकता है जो `rows` से नीचे रैंक होते हैं।
- कच्चे Crossref `filter` पास-थ्रू के अलावा कोई ORCID/संबद्धता फ़िल्टर नहीं।
- शीर्षक से कोई डीडुप नहीं (DOI-रहित रिकॉर्ड डिज़ाइन से छोड़े जाते हैं)।
- seen स्टोर हर नए DOI के साथ बढ़ता है; v0.1 में कोई स्वचालित प्रूनिंग नहीं।

## लाइसेंस

Apache-2.0. कोई तृतीय-पक्ष रनटाइम कोड नहीं।

## परिवार और आभार

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
