# AirAlly — 85-Second Demo Walkthrough Script

> **Challenge 6: Urban Air Quality Assistant for families and communities**  
> Target Duration: ~85 seconds | Word Count: ~210 words

---

## Timed Walkthrough Table

| Time | On-Screen Action | Voiceover Narration |
| :--- | :--- | :--- |
| **0:00 – 0:10** | Open `http://localhost:3000/?demo=1`. Camera focuses on header, clean aesthetic, and instant warning indicator. | *"Every winter, millions of families in Indian cities wake up to AQI above 300 and don’t know what to do. Meet AirAlly, a GenAI assistant that turns raw air data into personal, actionable plans."* |
| **0:10 – 0:20** | Cursor points to Delhi AQI (320 - Hazardous), dominant pollutant PM2.5, the 24-hour SVG forecast, and the highlighted best vs worst hours banner. | *"In seconds, AirAlly ingests live telemetry: US AQI 320, PM2.5 levels 18 times WHO limits, and thermal inversion hours. It shows the best midday window to step out and peak morning smog to avoid."* |
| **0:20 – 0:35** | Scroll smoothly to the Lifestyle Profile form. Show pre-filled household tags: child, elderly, asthma, two-wheeler commute, and medium budget. | *"No generic tips here. Our deterministic engine maps the risk directly to this family: a toddler, an elderly grandparent with asthma, and a daily motorcycle commute across high-smog traffic."* |
| **0:35 – 0:55** | Click **"Generate AI Clean Air Plan"**. View the 3 synthesized sections: Daily Routine (morning, afternoon, evening), Indoor Air Hacks, and Sustainable Alternatives. | *"Gemini 2.0 synthesizes a complete strategy: a daily routine synchronized to dispersion windows, cost-ranked indoor hacks, and sustainable transit alternatives. It’s scientifically honest—confirming plants don't filter PM2.5, but damp mopping does."* |
| **0:55 – 1:10** | Focus on the **Personal Exposure Score Meter**. Show Baseline (78/100). Check off "Wear N95 Mask" and "Swap to Metro". Watch score drop live to 28/100 (-64%). | *"Here’s the game-changer: the Impact Explainer. Every action shows quantified exposure cuts with empirical citations. Watch this: toggling an N95 respirator and metro commute slashes this family's inhalation risk by over 60% live."* |
| **1:10 – 1:20** | Scroll to the Chat Assistant. Type: *"Can my kid play outside at 6 pm?"* and send. Show the grounded, safe answer with medical disclaimer. | *"Need instant clarity? Ask follow-up questions grounded in current telemetry. AirAlly explains why evening inversions make 6 PM dangerous, keeping kids safely indoors."* |
| **1:20 – 1:30** | Scroll to Community Hub (copy checklist) and show test checkmarks badge. Close with app logo. | *"Built with a hybrid safety architecture, offline fallback, WCAG 2.2 AA accessibility, zero PII, and 70 passing tests. AirAlly: clean-air decisions, explained."* |

---

## Single-Take Voiceover Script (Continuous Narration)

> "Every winter, millions of families in Indian cities wake up to AQI above 300 and don’t know what to do. Meet AirAlly, a GenAI assistant that turns raw air data into personal, actionable plans.
>
> In seconds, AirAlly ingests live telemetry: US AQI 320, PM2.5 levels 18 times WHO limits, and thermal inversion hours. It shows the best midday window to step out and peak morning smog to avoid.
>
> No generic tips here. Our deterministic engine maps the risk directly to this family: a toddler, an elderly grandparent with asthma, and a daily motorcycle commute across high-smog traffic.
>
> Gemini 2.0 synthesizes a complete strategy: a daily routine synchronized to dispersion windows, cost-ranked indoor hacks, and sustainable transit alternatives. It’s scientifically honest—confirming plants don't filter PM2.5, but damp mopping does.
>
> Here’s the game-changer: the Impact Explainer. Every action shows quantified exposure cuts with empirical citations. Watch this: toggling an N95 respirator and metro commute slashes this family's inhalation risk by over 60% live.
>
> Need instant clarity? Ask follow-up questions grounded in current telemetry. AirAlly explains why evening inversions make 6 PM dangerous, keeping kids safely indoors.
>
> Built with a hybrid safety architecture, offline fallback, WCAG 2.2 AA accessibility, zero PII, and 70 passing tests. AirAlly: clean-air decisions, explained."

---

## 5-Line Recording & Upload Checklist

1. **Launch Scenario**: Start local server with `npm run dev` and open `http://localhost:3000/?demo=1` in your browser at 1080p (1920x1080) resolution.
2. **Smooth Walkthrough**: Follow the 7 table beats in order, pausing 1–2 seconds on the AQI gauge, the Exposure Score drop, and the generated routine.
3. **Audio Sync**: Record voiceover using the continuous script above (speaking at a calm, confident pace: ~140 wpm).
4. **Evidence Screen**: Conclude the video with a 2-second screen showing `npm test` passing all 70 tests and jest-axe a11y checks.
5. **Publish & Link**: Export as MP4/WebM, upload to YouTube (Unlisted) or Google Drive / Loom, and paste the link into `README.md`.
