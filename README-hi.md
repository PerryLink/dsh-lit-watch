# dsh-lit-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए क्रमिक Crossref साहित्य निगरानी: स्लाइडिंग समय विंडो के साथ नामित क्वेरी सहेजें, स्थानीय seen-DOI स्टोर से अंतर निकालें, और Markdown/SARIF 2.1.0 डाइजेस्ट निर्यात करें।**

![dsh-lit-watch टूल परिणाम कार्ड](docs/assets/dsh-lit-watch-tool-card-2026-12-13.png)

### पहले इसे आज़माएं

> `lit_watch_add` से एक नामित Crossref वॉच जोड़ें, `lit_watch_run` से क्रमिक अंतर चलाएं, और `lit_watch_report` से Markdown/SARIF डाइजेस्ट तैयार करें।

## अवलोकन

`dsh-lit-watch` आपकी पिछली दौड़ के बाद सहेजी गई Crossref ग्रंथसूची खोज में नए प्रकाशित लेखों को ट्रैक करता है और केवल वही नए आइटम लौटाता है। यह `.lit-watch` के भीतर नामित वॉच, स्थानीय seen-DOI स्टोर और सटीक URL रन इतिहास सहेजता है, तथा संक्षिप्त Markdown डाइजेस्ट और SARIF 2.1.0 नोट्स बनाता है।

## त्वरित शुरुआत

अपने DeepSeek Harness प्रोफ़ाइल में इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

`lit_watch_add` से वॉच सहेजें, `lit_watch_run` से एक या सभी वॉच चलाएं, और `lit_watch_report` से नवीनतम क्रमिक डाइजेस्ट बनाएं।

## मुख्य क्षमताएँ

- **नामित Crossref वॉच (`lit_watch_add`)**: Crossref `query.bibliographic` स्ट्रिंग, वैकल्पिक फ़िल्टर (जैसे `type:journal-article`), प्रारंभिक `since` दिनांक और पंक्ति सीमा सहेजता है।
- **स्लाइडिंग-विंडो क्रमिक अंतर (`lit_watch_run`)**: `api.crossref.org/works` क्वेरी करता है, `seen.json` में दर्ज DOI हटाता है, देर से इंडेक्स किए गए कार्यों को पकड़ने के लिए अगली विंडो को 1 दिन ओवरलैप करता है (`अंतिम सफल तिथि − 1 दिन`), सटीक क्वेरी URL को `runs.jsonl` में लिखता है और विफल वॉच को आगे बढ़ाए बिना त्रुटियों को अलग रखता है।
- **Markdown और SARIF 2.1.0 डाइजेस्ट (`lit_watch_report`)**: प्रत्येक वॉच के नए आइटम को Markdown तालिकाओं (DOI, शीर्षक, वर्ष, पत्रिका) और SARIF 2.1.0 नोट्स में प्रस्तुत करता है।

## यह कैसे काम करता है

![dsh-lit-watch क्रमिक अंतर और डाइजेस्ट प्रवाह](docs/assets/dsh-lit-watch-flow-v5-light.svg)

1. `lit_watch_add` वॉच परिभाषाओं को `<root>/watches.json` में सहेजता है।
2. `lit_watch_run` सटीक Crossref URL बनाता है, 6-घंटे के SHA-256 कैश की जांच करता है (`fresh: true` न होने पर), `<root>/seen.json` से अंतर निकालता है और `<root>/runs.jsonl` में मेटाडेटा जोड़ता है।
3. `lit_watch_report` हाल के रन (डिफ़ॉल्ट अंतिम 50) को Markdown डाइजेस्ट और SARIF 2.1.0 रिपोर्ट में बदलता है।

## कमांड, टूल और UI

| टूल | उद्देश्य |
| --- | --- |
| `lit_watch_add` | वैकल्पिक फ़िल्टर और `since` दिनांक के साथ नामित Crossref वॉच सहेजता या बदलता है |
| `lit_watch_run` | सहेजे गए वॉच चलाता है, `seen.json` से अंतर निकालता है, विंडो अपडेट करता है और URL लॉग करता है |
| `lit_watch_report` | हाल के वॉच रन से Markdown डाइजेस्ट और SARIF 2.1.0 नोट्स बनाता है |

## कॉन्फ़िगरेशन

कैश TTL, पोलाइट-पूल `mailto`, दर सीमाएं, रीडायरेक्ट सीमाएं, वॉच सीमाएं और त्रुटि कोड [docs/configuration.md](docs/configuration.md) में वर्णित हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-HTTPS सटीक-होस्ट अनुमति सूची**: केवल `api.crossref.org` से जुड़ता है, प्रत्येक मैनुअल रीडायरेक्ट हॉप को पुनः सत्यापित करता है, URL में क्रेडेंशियल या कस्टम पोर्ट रोकता है और केवल क्वेरी स्ट्रिंग भेजता है।
- **स्थानीय JSON स्थिति (REP रिकॉर्ड नहीं)**: स्थिति `root` के तहत `watches.json`, `seen.json`, और `runs.jsonl` में सहेजी जाती है; `dsh-research-core` केवल परिवार-व्यापी peer अनुबंध के रूप में घोषित है।
- **केवल Crossref और कॉलर-संचालित**: केवल Crossref ग्रंथसूची मेटाडेटा ट्रैक करता है (कोई पूर्ण पाठ, सार, उद्धरण संख्या या पुश वेबहुक नहीं); नया DOI प्रासंगिकता या गुणवत्ता निर्णय नहीं है।

## संगतता

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड संगत) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · लाइसेंस: Apache-2.0

## विस्तार और उन्नत उपयोग

- **शेड्यूल डाइजेस्ट**: साप्ताहिक या दैनिक नए शोधपत्रों का डाइजेस्ट पाने के लिए `lit_watch_run` और `lit_watch_report` को अपने होस्ट के आवर्ती शेड्यूल के साथ जोड़ें।

## सामान्य प्रश्न

**यदि `lit_watch_run` के दौरान Crossref टाइम आउट हो जाए तो क्या होगा?**
त्रुटि `runs[].error` में प्रति वॉच दर्ज होती है और उस वॉच का `lastRunAt` अपरिवर्तित रहता है, ताकि अगली दौड़ छूटे अंतराल को स्वचालित रूप से कवर करे।

**प्रत्येक अगली दौड़ `lastRunAt` से 1 दिन क्यों घटाती है?**
1-दिन का ओवरलैप सुनिश्चित करता है कि देर से इंडेक्स किए गए प्रकाशन न छूटें, जबकि `seen.json` किसी भी डुप्लिकेट को हटा देता है।

## पारिस्थितिकी तंत्र और अंतर-संचालनीयता

`dsh-lit-watch` PerryLink अनुसंधान प्लगइन सुइट में `dsh-lit-harvest`, `dsh-cite-verify`, और `dsh-retraction-watch` का पूरक है। संपूर्ण प्लगइन परिवार [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 License](LICENSE) के तहत लाइसेंस प्राप्त। सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं।
