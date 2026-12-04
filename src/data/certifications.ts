// Certifications, newest first. Every entry with an image was read from the certificate itself
// (AUDIT-CERTS.md, 2026-12-05): title and issuer as printed, the printed date shown in the site's
// "6 Nov 2026" format. Nothing here is taken from anywhere else except the LinkedIn Learning link
// and the award row, both already on the site. Descriptions: sources in HANDOFF.md.

export type CertImage = {
  /** Original file: what "View certificate" opens */
  src: string;
  width: number;
  height: number;
  /** WebP copies, narrowest first */
  webp: { src: string; w: number }[];
  /** Describes only what is visible on the certificate */
  alt: string;
};

export type Certification = {
  id: string;
  title: string;
  /** Set for titles not in English, so screen readers pronounce them correctly */
  lang?: string;
  issuer: string;
  /** As shown on the site; absent when the certificate prints no date */
  date?: string;
  /** ISO form of `date`, for <time dateTime> */
  dateTime?: string;
  description: string;
  image?: CertImage;
  /** A second link already on the site (LinkedIn Learning) */
  link?: { href: string; label: string };
};

const DIR = "/assets/certifications";
const img = (file: string, width: number, height: number, alt: string): CertImage => {
  const base = file.replace(/\.[^.]+$/, "");
  return {
    src: `${DIR}/${file}`,
    width,
    height,
    webp: [640, 1280].map((w) => ({ src: `${DIR}/opt/${base}-${w}.webp`, w })),
    alt,
  };
};

export const certSrcSet = (i: CertImage) => i.webp.map((v) => `${v.src} ${v.w}w`).join(", ");

export const certifications: Certification[] = [
  {
    id: "nvidia-predictive-maintenance",
    title: "Applications of AI for Predictive Maintenance",
    issuer: "NVIDIA",
    date: "6 Nov 2026",
    dateTime: "2026-11-06",
    description:
      "An NVIDIA Deep Learning Institute workshop on predicting equipment failures with AI: GPU-accelerated XGBoost, LSTM models on time-series data, and autoencoders for anomaly detection.",
    image: img("nvidia-app-ai-predictive-maintenance.png", 1570, 1404,
      "NVIDIA Certificate of Competency awarded to Nesrine Derouiche for Applications of AI for Predictive Maintenance, signed by Howard Wright, Vice President, NVIDIA, with its issue date and certification ID. A green Download Certificate button covers the last letter of the course title."),
  },
  {
    id: "nvidia-diffusion-models",
    title: "Generative AI with Diffusion Models",
    issuer: "NVIDIA",
    date: "30 Oct 2026",
    dateTime: "2026-10-30",
    description:
      "Building a U-Net that generates images from noise, refining it with the denoising diffusion process, steering results with context embeddings, and generating images from text prompts with CLIP.",
    image: img("nvidia-genai-diffusion-models.png", 1603, 1426,
      "NVIDIA Certificate of Competency awarded to Nesrine Derouiche for Generative AI with Diffusion Models, signed by Howard Wright, Vice President, NVIDIA, with its issue date and certification ID."),
  },
  {
    id: "aws-cloud-foundations",
    title: "AWS Academy Graduate - Cloud Foundations - Training Badge",
    issuer: "AWS Academy",
    date: "22 Oct 2026",
    dateTime: "2026-10-22",
    description:
      "An introduction to cloud computing on AWS: cloud concepts, core AWS services, security, architecture, pricing and support, with guided labs.",
    image: img("aws-cloud-foundations.png", 1988, 1531,
      "AWS Academy Certificate of Completion for Nesrine Derouiche, AWS Academy Graduate - Cloud Foundations - Training Badge, listing 20 course hours, the issue date and a Credly digital badge link, on a dark navy background."),
  },
  {
    id: "hedera-hcda",
    title: "Hedera Certified Developer Associate HCDA",
    issuer: "The Hashgraph Association",
    date: "22 Oct 2026",
    dateTime: "2026-10-22",
    description:
      "The developer course of The Hashgraph Association's Hedera technical track: distributed ledger technology, Hedera's governance model, and building applications on the network.",
    image: img("hedera-hcda.png", 2100, 1488,
      "Certificate of Completion for Hedera Certified Developer Associate HCDA, certifying that Nesrine Derouiche completed the course, with The Hashgraph Association and Built on Hedera logos on a dark card."),
  },
  {
    id: "hedera-hbf",
    title: "Hedera Business Foundation HBF",
    issuer: "The Hashgraph Association",
    date: "16 Oct 2026",
    dateTime: "2026-10-16",
    description:
      "A course for business professionals on Hedera's distributed ledger technology and the value it brings to enterprises.",
    image: img("hedera-hbf.png", 2092, 1480,
      "Certificate of Completion for Hedera Business Foundation HBF, certifying that Nesrine Derouiche completed the course, with The Hashgraph Association and Built on Hedera logos on a dark card."),
  },
  {
    id: "hedera-hcf",
    title: "Hedera Certified Foundation HCF",
    issuer: "The Hashgraph Association",
    date: "16 Oct 2026",
    dateTime: "2026-10-16",
    description:
      "A foundation course on distributed ledger technology and the Hedera network, including how a distributed ledger differs from a traditional database.",
    image: img("hedera-hcf.png", 2096, 1483,
      "Certificate of Completion for Hedera Certified Foundation HCF, certifying that Nesrine Derouiche completed the course, with The Hashgraph Association and Built on Hedera logos on a dark card."),
  },
  {
    // The certificate prints no date (AUDIT-CERTS.md): none is shown
    id: "nvidia-deep-learning",
    title: "Fundamentals of Deep Learning",
    issuer: "NVIDIA",
    description:
      "Hands-on deep learning in computer vision and natural language processing: training models from scratch, data augmentation, and transfer learning with pre-trained models.",
    image: img("nvidia-fundamentals-deep-learning.png", 1497, 1118,
      "NVIDIA Certificate of Competency awarded to Nesrine Derouiche for Fundamentals of Deep Learning, signed by Howard Wright, Vice President, NVIDIA."),
  },
  {
    id: "javascript-essentials-2",
    title: "JavaScript Essentials 2",
    issuer: "Cisco Networking Academy, in collaboration with OpenEDG JavaScript Institute",
    date: "5 Oct 2025",
    dateTime: "2025-10-05",
    description:
      "Object-oriented JavaScript: prototypes and inheritance, class properties and JSON, the Math object and regular expressions, and asynchronous programming with callbacks and iterators.",
    image: img("javascript-essentials2-certif.jpeg", 1925, 1487,
      "Cisco Networking Academy and JS Institute Statement of Achievement for Nesrine Derouiche, JavaScript Essentials 2, listing the topics studied, with a Verified badge, a QR code and the signature of Lynn Bloomer, Director, Cisco Networking Academy."),
  },
  {
    id: "python-essentials-2",
    title: "Python Essentials 2",
    issuer: "Cisco Networking Academy, in collaboration with OpenEDG Python Institute",
    date: "1 Oct 2025",
    dateTime: "2025-10-01",
    description:
      "Multi-module Python 3 programs, modelling real-life problems with object-oriented programming, and Python in everyday applications, including IoT. Prepares for the PCAP – Certified Associate in Python Programming exam.",
    image: img("python-essentials2-certif.jpeg", 1925, 1487,
      "Cisco Networking Academy and Python Institute Statement of Achievement for Nesrine Derouiche, Python Essentials 2, listing the topics studied, with a Verified badge, a QR code and the signature of Lynn Bloomer, Director, Cisco Networking Academy."),
  },
  {
    id: "python-essentials-1",
    title: "Python Essentials 1",
    issuer: "Cisco Networking Academy, in collaboration with OpenEDG Python Institute",
    date: "28 Sep 2025",
    dateTime: "2025-09-28",
    description:
      "Designing, debugging and refactoring Python 3 programs, algorithmic thinking, and the Python Standard Library. Prepares for the PCEP – Certified Entry-Level Python Programmer exam.",
    image: img("python-essentials1-certif.jpeg", 1925, 1487,
      "Cisco Networking Academy and Python Institute Statement of Achievement for Nesrine Derouiche, Python Essentials 1, listing the topics studied, with a Verified badge, a QR code and the signature of Lynn Bloomer, Director, Cisco Networking Academy."),
  },
  {
    id: "career-essentials-gen-ai",
    title: "Career Essentials in Generative AI by Microsoft and LinkedIn",
    issuer: "LinkedIn Learning and Microsoft",
    date: "29 Nov 2024",
    dateTime: "2024-11-29",
    description:
      "A LinkedIn Learning path on generative AI: how it works, the ethics of its use, and AI tools such as Microsoft Copilot.",
    image: img("microsoft-gen-ai.jpeg", 1280, 989,
      "LinkedIn Learning and Microsoft certificate, in French, for the learning path Career Essentials in Generative AI by Microsoft and LinkedIn, completed by Nesrine Derouiche, with three skills, a signature, a certificate ID and a LinkedIn certificate seal."),
    link: {
      href: "https://www.linkedin.com/learning/certificates/0afad67766444e6c2bac4f9accd460b9400b1506f91adf4a0497daf32a9d8f18",
      label: "View on LinkedIn Learning",
    },
  },
  {
    id: "bal-des-projets-2024",
    title: "Attestation de participation · Bal des Projets, 11ème édition",
    lang: "fr",
    issuer: "ESPRIT",
    date: "12 Jun 2024",
    dateTime: "2024-06-12",
    description: "Certificate of participation in the 11th edition of ESPRIT's Bal des Projets.",
    image: img("Certificate-of-bal-CDIO-2024.jpeg", 1930, 1365,
      "ESPRIT certificate of participation, in French, awarded to Nesrine Derouiche for the 11th edition of the Bal des Projets 2024, signed by the Direction des études, with red and grey corner shapes."),
  },
  {
    id: "bal-des-projets-2023",
    title: "Attestation de participation · Bal des Projets, 10ème édition",
    lang: "fr",
    issuer: "ESPRIT",
    date: "28 Jul 2023",
    dateTime: "2023-07-28",
    description: "Certificate of participation in the 10th edition of ESPRIT's Bal des Projets.",
    image: img("Certificate-of-bal-CDIO-2023.jpeg", 1928, 1335,
      "ESPRIT certificate of participation, in French, awarded to Nesrine Derouiche for the 10th edition of the Bal des Projets 2023, signed by the Direction des études, with red and grey corner shapes."),
  },
  {
    // No image in the folder: text kept as it was on the site (open question in HANDOFF.md)
    id: "video-game-design-2023",
    title: "2nd Place - Best Video Game Design",
    issuer: "Competition 2023",
    date: "2023",
    dateTime: "2023",
    description: "Second place in the Best Video Game Design category of a 2023 competition.",
  },
];
