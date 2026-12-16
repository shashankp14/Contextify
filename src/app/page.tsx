import Link from "next/link";
import { FlooLandingScroll } from "@/components/ui/floo-landing-scroll";
import { Logo } from "@/components/graphics/Icon";
import { ButtonLink, Accordion, Card } from "@/components/ui";
import { Showcase, Reveal } from "@/components/home/Interactive";
const faq = [
  [
    "What is a context pack?",
    "A set of plain Markdown files that explains what you’re building, how it should work and what to implement first.",
  ],
  [
    "How do I use the files?",
    "Extract the ZIP into your project folder. Check for existing files before replacing anything. Ask your coding tool to read the instructions and follow the kickoff prompt in KICKOFF_PROMPT.txt.",
  ],
  [
    "Can I change the plan?",
    "Yes. You can edit the plan in Review and go back to earlier answers. After downloading, open any of the Markdown files in your code editor.",
  ],
  [
    "Does the Studio call an AI model?",
    "Yes. Studio sends your idea and project choices to configured AI providers. If a request fails, another provider may receive it. Keep private details and credentials out of your brief.",
  ],
  [
    "Where is my work saved?",
    "Drafts and history links stay in this browser. Confirmed plans and AI files are saved to your account. Reopen them from Dashboard → History on this device, or download a ZIP to keep a copy.",
  ],
];

const tools = ["Claude Code", "Cursor", "GitHub Copilot", "Gemini CLI"];
function ToolStrip() {
  return (
    <section className="tools-strip" aria-label="Supported tools">
      <span>Works with</span>
      <div className="track" tabIndex={0}>
        <div>
          {[0, 1, 2, 3].map((n) => (
            <div
              key={n}
              className="tool-names"
              aria-hidden={n !== 0 || undefined}
            >
              {tools.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export default function Home() {
  return (
    <>
      <main id="main" className="landing">
        <FlooLandingScroll />
        <div className="wrap">
          <ToolStrip />
          <section id="files" className="section">
            <Reveal>
              <h2>Inside the pack</h2>
              <p className="lede">
                See how five files guide a shared recipe book.
              </p>
              <Showcase />
            </Reveal>
          </section>
          <section className="section">
            <Reveal>
              <h2>From prompt to project brief</h2>
              <div className="comparison">
                <Card>
                  <span>Before</span>
                  <h3>“Make a photography site.”</h3>
                </Card>
                <Card>
                  <span>After</span>
                  <dl>
                    {[
                      [
                        "PRD.md",
                        "Help couples browse wedding galleries and request a date.",
                      ],
                      [
                        "DESIGN.md",
                        "Lead with one full-width photo and a quiet caption.",
                      ],
                      [
                        "ARCHITECTURE.md",
                        "Serve responsive images from a CDN.",
                      ],
                      ["TASKS.md", "Check the enquiry form on a phone."],
                    ].map(([file, body]) => (
                      <div key={file}>
                        <dt>{file}</dt>
                        <dd>{body}</dd>
                      </div>
                    ))}
                  </dl>
                </Card>
              </div>
            </Reveal>
          </section>
          <section className="section" id="faq">
            <Reveal>
              <div className="faq-grid">
                <h2>FAQ</h2>
                <Accordion items={faq} />
              </div>
            </Reveal>
          </section>
          <section className="end-cta">
            <h2>What will you make?</h2>
            <ButtonLink href="/studio/">Create a context pack</ButtonLink>
          </section>
        </div>
      </main>
      <footer className="wrap">
        <Link href="/">
          <Logo />
        </Link>
        <div className="flex gap-6">
          <Link className="navlink" href="#how">
            How it works
          </Link>
          <Link className="navlink" href="/studio/">
            Studio
          </Link>
        </div>
      </footer>
    </>
  );
}
