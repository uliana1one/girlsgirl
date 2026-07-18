import Link from "next/link";
import {
  Droplets,
  Hammer,
  Package,
  PointerIcon,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";

import {
  HOME_FAQ,
  HOME_FLOW_STEPS,
  HOME_IDEA_CHIPS,
  HOME_IMPACT_STATS,
  HOME_NEIGHBORHOODS,
  HOME_ROSTER_SERVICES,
  HOME_VETTING_ROWS,
  HOME_WHY_STATS,
} from "@/lib/home-content";

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

const ROSTER_ICONS = [Droplets, Zap, Hammer, Package, Sparkles, Truck] as const;

interface HomeMarketingProps {
  userSignedIn: boolean;
}

export function HomeMarketing({ userSignedIn }: HomeMarketingProps) {
  return (
    <>
      <section className="hero-lt">
        <div className="hero-lt-in">
          <div>
            <h1>
              The <em>girl&apos;s girl</em> of home services
            </h1>
            <p className="hero-lt-lead">
              Girl&apos;s Girl is a <b>women-centric</b> marketplace that connects San Franciscans
              with pros of every trade: plumbing, electrical,
              handywork, furniture assembly, house cleaning, and moving help.{" "}
              Most pros on the team are women, some are trans or non-binary. All are top talent in what they do. </p>
              <p className="hero-lt-lead">Our pros come recommended by past clients and licensed for their trade. We&apos;ve done the search and the checking for you. </p>
              <p className="hero-lt-lead">Booking opens soon, <b>sign up for the waitlist to get priority booking for your first year with us.</b>
            </p>
            <div className="hero-cta">
              {userSignedIn ? (
                <Link className="btn btn--primary btn--lg" href="/dashboard">
                  Go to Dashboard <ArrowIcon />
                </Link>
              ) : (
                <>
                  <Link className="btn btn--primary btn--lg" href="#waitlist">
                    Join the waitlist <ArrowIcon />
                  </Link>
                  <Link className="btn btn--ghost btn--lg" href="#waitlist">
                    Join as provider
                  </Link>
                </>
              )}
            </div>
            <div className="trust-lt">
              <span>
                <CheckIcon /> Pros you won&apos;t find anywhere else
              </span>
              <span>
                <CheckIcon /> Hand-picked by the founders
              </span>
              <span>
                <CheckIcon /> Efficient &amp; a joy to have in your home
              </span>
            </div>
          </div>

          <div className="collage-wrap">
            <div className="collage">
              <div className="col-a">
                <div className="mini r1">
                  <span className="mk">New request</span>
                  <span className="mt">Leaky kitchen faucet · Mission</span>
                  <div className="mrow">
                    <CheckIcon />
                    Matched with Maya R.
                  </div>
                  <span className="pp">Product preview</span>
                </div>
                <div className="procard r3">
                  <div className="prow">
                    <div className="ava ava--clay">M</div>
                    <div className="pid">
                      <div className="nm">
                        Maya R.
                        <span className="vf">
                          <CheckIcon /> Verified
                        </span>
                      </div>
                      <span className="rl">Plumber · Mission</span>
                    </div>
                  </div>
                  <div className="pfoot">
                    <span className="tag tag--lic">CA licensed</span>
                    <span className="mono">Joining at launch</span>
                  </div>
                </div>
                <div className="mini r5">
                  <span className="mk">Vetting</span>
                  <div className="checksq">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i}>
                        <CheckIcon />
                      </span>
                    ))}
                  </div>
                  <div className="mrow">
                    <CheckIcon />5 of 5 checks passed
                  </div>
                </div>
              </div>
              <div className="col-b">
                <div className="procard r2">
                  <div className="prow">
                    <div className="ava ava--plum">D</div>
                    <div className="pid">
                      <div className="nm">
                        Dana K.
                        <span className="vf">
                          <CheckIcon /> Verified
                        </span>
                      </div>
                      <span className="rl">Handywoman · Noe Valley</span>
                    </div>
                  </div>
                  <div className="pfoot">
                    <span className="tag tag--free">IKEA pro</span>
                    <span className="mono">Joining at launch</span>
                  </div>
                </div>
                <div className="procard r4">
                  <div className="prow">
                    <div className="ava ava--sage">L</div>
                    <div className="pid">
                      <div className="nm">
                        Lena P.
                        <span className="vf">
                          <CheckIcon /> Verified
                        </span>
                      </div>
                      <span className="rl">Electrician · Richmond</span>
                    </div>
                  </div>
                  <div className="pfoot">
                    <span className="tag tag--lic">CA licensed</span>
                    <span className="mono">Joining at launch</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="wrap">
          <dl className="impact">
            {HOME_IMPACT_STATS.map((stat) => (
              <div key={stat.n} className="im-cell">
                <dt className="n">{stat.n}</dt>
                <dd className="d">{stat.d}</dd>
                <span className="src">{stat.src}</span>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="sec sec--plain">
        <div className="wrap">
          <div className="intro-grid">
            <div className="intro-lead">
              <div className="idx">01 / The idea</div>
              <h2 className="lbl-title">
                A marketplace where every pro is a <em>girl&apos;s girl</em>
              </h2>
              <p className="lede">
                Hire help for your home that you&apos;d enjoy having over.
              </p>
            </div>
            <div className="intro-body prose">
              <p>
                Girl&apos;s Girl is a women-centric home services marketplace. <b>We are women-owned, women-run, and women-funded.</b> Our mission is nurturing a women-centric economy, where any woman can find exactly what she wants. </p>
                
                <p>On the platform, you don&apos;t just get a great service, you also support the mission:</p>
              <ul>
                <li><b>Homeowners</b> hire the people they want to uplift.</li>
                <li>
                <b>Tradespeople </b> lend their high quality services to people for
                  whom it&apos;s more than a maintenance service. It&apos;s
                  about letting someone you don&apos;t know into your home. As
                  a Girl&apos;s Girl, you bring a sense of safety with you to
                  every job, to people who are specifically looking for it.
                </li>
              </ul>
              <p>
              The name reflects the idea: a girl&apos;s girl is the friend who sides with girls, and that is what you do when you join the platform.
              </p>
              <p>
                We center safety and quality in our services: all pros are people who we&apos;d be happy to have over in our homes, with whom we feel safe and whom we recommend to our friends and family. If you&apos;ve ever invited a friend over just to be there while a contractor is in the house, you&apos;ll have a fundamentally different experience with a Girl&apos;s Girl.  </p>
              <p>
                The quality of their services is verified through recommendations from past employers, licenses, ertifications, background checks, and personal interviews with the founders. We say they are top talent and we mean it: it&apos;s impossible to go through the selection process without the highest qualifications.
              </p>
              <p>
                We are pre-launch and building in the open. Right now you can
                see exactly how vetting works, browse typical San Francisco
                rates by trade on our{" "}
                <Link href="/san-francisco">San Francisco hub</Link>, read{" "}
                <Link href="/about">the story behind the platform</Link>, and
                join the waitlist to get priority booking for your first year with us.
              </p>
              <div className="chip-row">
                {HOME_IDEA_CHIPS.map((chip) => (
                  <span key={chip} className="chip">
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec--tint">
        <div className="wrap">
          <div className="sec-head">
            <div className="idx">02 / The team</div>
            <h2 className="lbl-title">
              Six trades, <p>one women-led <em>team</em></p>
            </h2>
            <p className="lbl-sub">
              From the leak that cannot wait to the flat-pack box that has waited
              a month. Tap a trade to see its scope and typical rates, or join
              the waitlist to be matched the day booking opens.
            </p>
          </div>
          <div className="svc-grid">
            {HOME_ROSTER_SERVICES.map((svc, i) => {
              const Icon = ROSTER_ICONS[i];
              return (
                <Link key={svc.title} className="svc" href={svc.href}>
                  <div className={`svc-ic ${svc.iconClass}`}>
                    <Icon strokeWidth={2} aria-hidden="true" />
                  </div>
                  <h3>{svc.title}</h3>
                  <p>{svc.description}</p>
                  <span className={`tag ${svc.tagClass}`}>{svc.tag}</span>
                </Link>
              );
            })}
          </div>
          <p className="svc-more">
            All six service hubs are live to explore now:{" "}
            <Link href="/san-francisco/handywoman">
              handywoman in San Francisco
            </Link>{" "}
            for small repairs,{" "}
            <Link href="/san-francisco/plumber">
              trustworthy plumbers in San Francisco
            </Link>
            ,{" "}
            <Link href="/san-francisco/electrician">
              female electricians in San Francisco
            </Link>
            ,{" "}
            <Link href="/san-francisco/furniture-assembly">
              IKEA and furniture assembly
            </Link>
            ,{" "}
            <Link href="/san-francisco/house-cleaning">
              house cleaning
            </Link>
            , and{" "}
            <Link href="/san-francisco/movers">local moving help</Link>. Every
            hub shows the trade’s scope, typical San Francisco rates, and how
            vetting works, so you can compare before booking opens.
          </p>
          <p className="svc-more">
            The tags on the cards are not decoration. In California, plumbing and
            electrical work above a small-job threshold require a state
            contractor license, so those rosters are built from licensed pros
            and verified before launch. Handywork, assembly, cleaning, and moving
            help do not require a trade license, which is exactly why our
            background checks, references, and interviews matter most there:
            where the state does not set a bar, we do.
          </p>
        </div>
      </section>

      <section className="sec" id="safety">
        <div className="wrap">
          <div className="sec-head">
            <div className="idx">03 / Trust</div>
            <h2 className="lbl-title">
              Five checks we do, so <em>you don&apos;t have to</em>
            </h2>
            <p className="lbl-sub">
              Every application goes through the five steps of evaluation. You only see the people that passed them all. 
            </p>
          </div>
          <p className="vet-lead">
            We asked female homeowners, landlords, and lenders what they look for when ordering a service. The red and green flags they named were the cornerstone of our process. </p>
          <p className="vet-lead"> 
          Whether you&apos;re living alone and ordering the service for yourself, lending the apartment to a family with kids and sending the tradesperson to that property, or live with roommates, we do what you would do. And then a little extra. 
          </p>
          <div className="table-frame">
            <div className="table-cap">
              <span className="t">Vetting ledger</span>
              <span className="meta">
                Applies to every trade, no exceptions
              </span>
            </div>
            <table className="gg">
              <thead>
                <tr>
                  <th scope="col" />
                  <th scope="col">Check</th>
                  <th scope="col">What we verify</th>
                  <th scope="col">When it happens</th>
                </tr>
              </thead>
              <tbody>
                {HOME_VETTING_ROWS.map((row) => (
                  <tr key={row.idx}>
                    <td className="cell-idx">{row.idx}</td>
                    <td className="cell-trade">{row.trade}</td>
                    <td className="cell-scope" data-l="What we verify">
                      {row.scope}
                    </td>
                    <td className="cell-need" data-l="When it happens">
                      {row.when}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="rate-foot">
              License and insurance are re-checked at renewal. Once booking
              opens, every completed job adds a verified client review on top of
              these five checks.
            </div>
          </div>
          <p className="vet-note">
            The order matters as much as the list. Identity comes first because
            every later step depends on knowing who we are checking. The
            interview comes last because by then it is a conversation with
            people who have already proven the hard skills. We evaluate how they communicate, how caring they are about the houses they do the work in, and whether
            they share our values.
          </p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="plumquote">
            <span className="pq-kick">04 / Why women-centric</span>
            <h2 className="pq-quote">
              Women in trades are like unicorns: you&apos;ve heard of them but you&apos;ve never seen one. 
            </h2>
            <p className="pq-sub">
              Women in trades are exceptionally qualified, proving themselves over and over to colleagues and clients alike. They keep going because they love their craft. That&apos;s what makes a great professional. At the same time, 60% to 90% of the time, a woman is the one who books the pro and opens the door. Girl&apos;s Girl is made for that woman, because we are that woman.
            </p>
          </div>
          <div className="duo pq-follow">
            <div className="prose">
              <p>
                The workarounds invented before hiring a woman was an option are so common, they barely
                get named: the friend kept on the phone while a stranger works,
                the repair scheduled around someone else&apos;s day off, the
                broken thing quietly lived with for months. They all have a
                cost. Repairs get deferred until they get expensive, small jobs
                never get done at all. All that is treated as either normal or 
                unavoidable price of having a home, because there&apos;s no option of
                hiring someone you know you&apos;re comfortable with. We think it
                is very avoidable. It is in fact so avoidable that we built a business around just how avoidable it is. Turns out, you can turn the orphan crashing machine right off.
              </p>
              
              <p>
                For tradespeople, the same gap is an opportunity. Clients who
                would otherwise have no way to find someone they&apos;d feel comfortable with
                come to us. Our job is to connect
                the two parties, and let the tradespeople do the work, on the{" "}
                <Link href="/for-tradeswomen">terms they control</Link>.
              </p>
            </div>
            <div className="stat-col">
              {HOME_WHY_STATS.map((stat) => (
                <div key={stat.n} className="stat">
                  <div className="n">{stat.n}</div>
                  <div className="d">{stat.d}</div>
                  <span className="src">{stat.src}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec--tint" id="how">
        <div className="wrap">
          <div className="sec-head">
            <div className="idx">05 / The flow</div>
            <h2 className="lbl-title">
              From request to done in <em>four steps</em>
            </h2>
            <p className="lbl-sub">
              We are a text away, reply quickly and consistently, get you a quote ahead of time, and you control who comes to your house.
            </p>
          </div>
          <div className="steps steps-4">
            {HOME_FLOW_STEPS.map((step) => (
              <div key={step.sn} className="step">
                <span className="sn">{step.sn}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
          <p className="vet-note">
            The reviews are how we maintain the high quality. Every
            job is booked, completed, and paid for on the platform. Every review is
            attached to a specific job by a verified client. Each
            tradesperson and each client builds a reputation within the platform.
          </p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="idx">06 / Coverage</div>
            <h2 className="lbl-title">
              Where we are <em>launching</em>
            </h2>
          </div>
          <div className="prose cover-lede">
            <p>
              We start where we live: San Francisco first, plus nearby Bay Area
              communities within about 30 minutes of the city. Launching close to
              home keeps travel short for the tradespeople and response times fast
              for clients. As we grow, so will the map.
            </p>
            <p>
              The 30-minute radius is deliberate. A pro who spends their day on the
              bridge and not on the job either raises their price or rushes the
              work, and neither serves anyone. Keeping the map tight means the
              person you book is focused on what matters. If you are in another area, 
              shoot us a message and we&apos;ll prioritise areas in demand.
            </p>
          </div>
          <div className="hoods">
            {HOME_NEIGHBORHOODS.map((hood) => (
              <span key={hood} className="hood">
                {hood}
              </span>
            ))}
          </div>
          <p className="hoods-note">
            Inside the city we cover every neighborhood, from Mission to
            Outer Sunset. For details on services, rates, and coverage, see{" "}
            <Link href="/san-francisco">San Francisco hub</Link>.
          </p>
        </div>
      </section>

      <section className="sec sec--tint" id="providers">
        <div className="wrap">
          <div className="duo">
            <div>
              <div className="idx">07 / The other side</div>
              <h2 className="lbl-title">
                For the people who <em>do the work</em>
              </h2>
              <p className="lbl-sub">
                Your skills, your schedule, your rates, and clients who asked for
                you specifically.
              </p>
            </div>
            <div className="prose">
              <p>
                Girl&apos;s Girl brings you steady demand from clients who want you, specifically. 
                You spend less time hunting for work and more time
                doing it, all while contributing to a bigger goal. 
                From application to the work itself, Girl&apos;s Girl is free for you. 
                We take a fee per completed job only. You set your own hourly rate or flat project price, pick
                your jobs and your service area, and build a reputation with
                reviews from verified clients.
              </p>
              <p>
                Whether you run an established business or are
                just starting after an apprenticeship, we encourage you to apply.{" "}
                <Link href="/for-tradeswomen">See how joining works</Link>,
                including what the vetting involves.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="idx">08 / Straight answers</div>
            <h2 className="lbl-title">
              Asked before you <em>ask</em>
            </h2>
          </div>
          <div className="answers">
            {HOME_FAQ.map((item) => (
              <div key={item.q} className="answer">
                <h3>{item.q}</h3>
                <p dangerouslySetInnerHTML={{ __html: item.a }} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
