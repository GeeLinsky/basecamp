import { Github, Linkedin } from "lucide-react"
import latticeLogo from "@/assets/images/companies/lattice.webp"
import aliasLogo from "@/assets/images/companies/alias-intelligence.webp"
import openLendingLogo from "@/assets/images/companies/open-lending.webp"
import texasStateLogo from "@/assets/images/schools/texas-state.webp"
import wasatchFitzLogo from "@/assets/images/projects/wasatchfitz.webp"
import boltscapeLogo from "@/assets/images/projects/boltscape.webp"
import wasatchFitzPreviewLight from "@/assets/images/projects/wasatchfitz-preview-light.webp"
import wasatchFitzPreviewDark from "@/assets/images/projects/wasatchfitz-preview-dark.webp"
import boltscapePreviewLight from "@/assets/images/projects/boltscape-preview-light.webp"
import boltscapePreviewDark from "@/assets/images/projects/boltscape-preview-dark.webp"

export const profile = {
  name: "Garrett Polinsky",
  title: "Senior Software Engineer",
  employer: { name: "Lattice", url: "https://latticepay.io" },
  location: "Salt Lake City, Utah",
  education: {
    school: "Texas State University",
    url: "https://txst.edu",
    logo: texasStateLogo,
    major: "Computer Science",
    minor: "Applied Mathematics",
    graduated: "2018-12",
  },
  email: "garrett@geelinsky.com",
  resumeUrl: "/files/Garrett%20Polinsky's%20Resume.pdf",
  experience: [
    {
      company: "Lattice",
      logo: latticeLogo,
      url: "https://latticepay.io",
      roles: [{ title: "Senior Software Engineer", start: "2026-06", end: null as string | null }],
    },
    {
      company: "Alias Intelligence",
      logo: aliasLogo,
      url: "https://aliasintelligence.com" as string | null,
      roles: [
        { title: "Staff Software Engineer", start: "2023-08", end: "2026-06" as string | null },
        { title: "Software Engineer", start: "2022-03", end: "2023-08" as string | null },
      ],
    },
    {
      company: "Open Lending",
      logo: openLendingLogo,
      url: "https://openlending.com" as string | null,
      roles: [{ title: "Junior Software Engineer", start: "2019-07", end: "2022-03" as string | null }],
    },
  ],
  projects: [
    {
      name: "Wasatch Custom Fitz",
      url: "https://wasatchfitz.com",
      logo: wasatchFitzLogo,
      preview: { light: wasatchFitzPreviewLight, dark: wasatchFitzPreviewDark },
    },
    {
      name: "Branch Out Landscape & Trees",
      url: "https://boltscape.com",
      logo: boltscapeLogo,
      preview: { light: boltscapePreviewLight, dark: boltscapePreviewDark },
    },
  ],
  socials: [
    { name: "LinkedIn", url: "https://www.linkedin.com/in/garrett-polinsky", icon: Linkedin },
    { name: "GitHub", url: "https://github.com/GeeLinsky", icon: Github },
  ],
}
