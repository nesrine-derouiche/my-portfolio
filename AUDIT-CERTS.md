# Certificates audit (2026-12-05)

Every file in `public/assets/certifications` (13 files, listed 2026-12-05) was opened and read. "Printed" columns copy the certificate exactly, including its date format. Status compares the certificate with the site's Certifications list as it was before this audit (7 entries).

| File | Title as printed | Issuer as printed | Date as printed | Readable | Status |
|---|---|---|---|---|---|
| `nvidia-app-ai-predictive-maintenance.png` | Certificate of Competency … Applications of AI for Predictive Maintenanc[e] | NVIDIA (logo; signed Howard Wright, Vice President, NVIDIA) | Issue Date: : novembre 6, 2026 | Yes, except the final "e" of the title, which a green "Download Certificate" button covers (the capture includes the button) | New |
| `nvidia-genai-diffusion-models.png` | Certificate of Competency … Generative AI with Diffusion Models | NVIDIA | Issue Date: : octobre 30, 2026 | Yes | New |
| `aws-cloud-foundations.png` | Certificate of Completion for AWS Academy Graduate - Cloud Foundations - Training Badge | aws academy (logo) | Issued on 10/22/2026 | Yes | New |
| `hedera-hcda.png` | Certificate of Completion · Hedera Certified Developer Associate HCDA | The Hashgraph Association (logo); "Built on Hedera" | 22-OCT-2026 | Yes | New |
| `hedera-hbf.png` | Certificate of Completion · Hedera Business Foundation HBF | The Hashgraph Association (logo); "Built on Hedera" | 16-OCT-2026 | Yes | New |
| `hedera-hcf.png` | Certificate of Completion · Hedera Certified Foundation HCF | The Hashgraph Association (logo); "Built on Hedera" | 16-OCT-2026 | Yes | New |
| `nvidia-fundamentals-deep-learning.png` | Certificate of Competency … Fundamentals of Deep Learning | NVIDIA | **None printed** (the capture ends below the signature, with no issue date or certification ID) | Yes | New; date unverifiable, so none is shown |
| `javascript-essentials2-certif.jpeg` | Statement of Achievement … JavaScript Essentials 2 | Cisco Networking Academy in collaboration with OpenEDG JavaScript Institute | Issued on: Oct 05, 2025 | Yes | Matching |
| `python-essentials2-certif.jpeg` | Statement of Achievement … Python Essentials 2 | Cisco Networking Academy in collaboration with OpenEDG Python Institute | Issued on: Oct 01, 2025 | Yes | Matching |
| `python-essentials1-certif.jpeg` | Statement of Achievement … Python Essentials 1 | Cisco Networking Academy in collaboration with OpenEDG Python Institute | Issued on: Sep 28, 2025 | Yes | Matching |
| `microsoft-gen-ai.jpeg` | Career Essentials in Generative AI by Microsoft and LinkedIn | LinkedIn Learning, Microsoft (logos) | nov. 29, 2024 at 09:47PM UTC | Yes (French-language certificate) | Corrected: the site had "Career Essentials in Generative AI", "Microsoft & LinkedIn", "2024", with no image. Now the printed title, issuer and full date |
| `Certificate-of-bal-CDIO-2024.jpeg` | ATTESTATION DE PARTICIPATION … 11ème édition au Bal Des Projets d'Esprit | esprit (logo); Direction des études | Fait à Tunis le 12/06/2024 | Yes | Matching |
| `Certificate-of-bal-CDIO-2023.jpeg` | ATTESTATION DE PARTICIPATION … 10ème édition du « Bal des Projets » | esprit, esprit School of Business (logos); Direction des études | Fait à Tunis le 28 Jul 2023 | Yes | Matching |

Entries with no image in the folder:

| Site entry | Status |
|---|---|
| 2nd Place - Best Video Game Design · Competition 2023 · 2023 | Unverifiable: text kept as on the site, open question in HANDOFF.md |

## How the site shows them

- 14 entries: the 13 certificates above plus the award, newest first. The certificate with no printed date (Fundamentals of Deep Learning) shows no date and sits after the October 2026 group.
- Dates use the site's existing "28 Sep 2025" format and carry a machine-readable `<time dateTime>`. "novembre 6, 2026" and "octobre 30, 2026" are French month names, read as 6 Nov 2026 and 30 Oct 2026. "12/06/2024" is a French day/month date (12 June 2024), consistent with the 11th edition following the 10th (July 2023).
- Issuers: printed logos are written out as names ("AWS Academy", "The Hashgraph Association", "LinkedIn Learning and Microsoft", "ESPRIT").
- No certificate prints a validity or expiry date, so none is shown. Credential IDs and badge URLs printed on some certificates are visible in the images; none is copied into the page text. The only external link is the LinkedIn Learning certificate link already on the site.
- The two French titles keep `lang="fr"`.

## Images

WebP copies at 640 and 1280 px wide in `public/assets/certifications/opt/` (made by `scripts/optimize-project-images.sh`, cwebp q78): 859,682 bytes for all 26 files. A page load requests at most one width per card, and only once the section is near the viewport. The originals are untouched; "View certificate" opens them. Seven originals (the AWS, Hedera and NVIDIA PNGs) are mode 600 on disk, as noted for the Fight Zone captures: check the deploy serves them.
