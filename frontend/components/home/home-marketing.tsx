import Link from "next/link";
import {
  Droplets,
  Hammer,
  Package,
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
              Girl&apos;s Girl is a marketplace that connects San Francisco
              women with vetted, women-owned trades: plumbing, electrical,
              handywork, furniture assembly, house cleaning, and moving help.{" "}
              <b>Every pro on the roster is a woman.</b> Booking opens soon, and
              the waitlist is open now.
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
                <CheckIcon /> 100% women pros
              </span>
              <span>
                <CheckIcon /> Video verified
              </span>
              <span>
                <CheckIcon /> Safe &amp; supportive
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
                A marketplace where every pro is a <em>woman</em>
              </h2>
              <p className="lede">
                Hire help for your home without a second thought about who is on
                the other side of the door.
              </p>
            </div>
            <div className="intro-body prose">
              <p>
                Girl&apos;s Girl is a women-for-women home services marketplace.
                Clients describe the job, compare vetted tradeswomen with their
                rates and reviews side by side, and book the one who fits. The
                name is the promise: a girl&apos;s girl is the friend who looks
                out for other women, and that is the standard every professional
                here agrees to before her profile goes live.
              </p>
              <p>
                We are not a lead-generation directory that sells your phone
                number to five contractors. Every provider on Girl&apos;s Girl
                runs her own women-owned business, passes the same five-step
                vetting, and shows her price before you commit. There are no
                referral markups hidden in your total and no strangers assigned
                to you by an algorithm. You choose who comes, you see what she
                charges, and you can book her again by name the next time
                something breaks.
              </p>
              <p>
                The platform exists because the current options quietly fail
                half their customers. Directories rank whoever pays most. Review
                sites cannot tell you how it will feel to be alone in your
                apartment with the person behind the five stars. And asking
                around for &ldquo;a woman who does this&rdquo; still works
                mostly by luck. Girl&apos;s Girl replaces the luck with a
                system: one roster, one vetting bar, and a guarantee about who
                shows up that no general marketplace can make.
              </p>
              <p>
                We are pre-launch and building in the open. Right now you can
                see exactly how vetting works, browse typical San Francisco
                rates by trade on our{" "}
                <Link href="/san-francisco">San Francisco hub</Link>, read{" "}
                <Link href="/about">the story behind the platform</Link>, and
                join the waitlist so you are first in line the day booking opens
                in your neighborhood.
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
            <div className="idx">02 / The roster</div>
            <h2 className="lbl-title">
              Six trades, one women-owned <em>roster</em>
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
              female plumbers in San Francisco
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
              house cleaning by women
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
              Five checks before she ever <em>knocks</em>
            </h2>
            <p className="lbl-sub">
              Vetting is the product. Every application runs the same ledger, in
              the same order, and a profile that fails any step never goes live.
            </p>
          </div>
          <p className="vet-lead">
            Most platforms describe their screening in one reassuring sentence
            and hope you do not ask what it actually covers. We would rather show
            you the whole thing. Below is the exact sequence every applicant
            passes before her profile can appear in your search results, whether
            she is a licensed plumber or a mover with strong references and a
            hand truck.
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
            We publish the checklist because trust should be inspectable, not
            implied. When you know exactly what was verified before a pro
            appeared in your results, hiring stops being a leap of faith and
            becomes a comparison between qualified women. It also keeps us
            honest: a fixed, public ledger cannot be quietly relaxed when
            onboarding gets slow.
          </p>
          <p className="vet-note">
            The order matters as much as the list. Identity comes first because
            every later step depends on knowing exactly who we are checking. The
            interview comes last because by then it is a conversation between
            people who have already proven the paperwork, about the part no
            document can show: how she works, how she communicates, and whether
            she treats a client&apos;s home the way she would want her own
            treated.
          </p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="plumquote">
            <span className="pq-kick">04 / Why women for women</span>
            <h2 className="pq-quote">
              You shouldn&apos;t have to text a friend to sit with you while a
              stranger fixes your sink.
            </h2>
            <p className="pq-sub">
              In most homes a woman is the one who books the pro and opens the
              door. Girl&apos;s Girl is built around that: comfort, respect, and
              no second-guessing who&apos;s in your space.
            </p>
          </div>
          <div className="duo pq-follow">
            <div className="prose">
              <p>
                The workarounds women invent for this are so common they barely
                get named: the friend kept on the phone while a stranger works,
                the repair scheduled around someone else&apos;s day off, the
                broken thing quietly lived with for months. They all have a real
                cost. Repairs get deferred until they get expensive, small jobs
                never get posted at all, and the low hum of hoping for the best
                is treated as the unavoidable price of having a home. We think it
                is very avoidable. It just requires building the marketplace
                around the person who opens the door instead of the person who
                knocks.
              </p>
              <p>
                The imbalance is stark at both ends of the category, and the
                numbers above tell it plainly: cleaning is women&apos;s work by
                the numbers but rarely on women&apos;s terms, while the licensed
                trades remain among the least female occupations in America even
                at their record high.{" "}
                <b>
                  Girl&apos;s Girl puts both ends under one women-owned roof
                </b>
                , so the cleaner, the plumber, and the mover you book all meet
                the same vetting bar and the same promise about who walks into
                your home.
              </p>
              <p>
                For tradeswomen, the same gap is an opportunity. Clients who
                specifically want a woman pro currently have almost no way to
                find one, so the demand pools with nowhere to go. Our job is to
                route it to the women who do the work, on{" "}
                <Link href="/for-tradeswomen">terms they control</Link>.
              </p>
              <p>
                None of this is about suggesting men in the trades do bad work.
                It is about choice, and about who gets to feel at home in their
                own home. Plenty of services let you choose by price, by rating,
                or by how soon someone can come. Until now, almost none let you
                choose the thing many women weigh first: feeling at ease in your
                own home while the work gets done. We built the marketplace
                where that choice is the default, not a special request.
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
              No phone tag, no mystery totals, and no strangers you did not
              choose.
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
            The reviews are the quiet engine of the whole system. Because every
            job is booked, completed, and paid on the platform, every review is
            attached to real work by a verified client. Over time each
            tradeswoman builds a record that no anonymous star rating can fake,
            and each client builds a reputation as someone worth working for.
            Both sides of the marketplace are accountable to the same ledger.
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
              home keeps travel short for the tradeswomen and response times fast
              for you, and it lets us vet in person instead of at a distance. As
              the roster grows, so does the map.
            </p>
            <p>
              The 30-minute radius is deliberate. A pro who spends her day on the
              bridge instead of on the job either raises her price or rushes the
              work, and neither serves you. Keeping the map tight means the
              woman you book is genuinely local: she knows the parking situation
              on your block, the quirks of the housing stock in your
              neighborhood, and how long a job really takes door to door. When
              we expand beyond this first map, it will be because the roster
              there is ready, not because a pin on a coverage page looked good.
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
            Inside the city we cover every neighborhood, from the Mission to the
            Outer Sunset. See services, rates, and coverage in detail on the{" "}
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
                For the women who <em>do the work</em>
              </h2>
              <p className="lbl-sub">
                Your skills, your schedule, your rates, and clients who asked for
                you specifically.
              </p>
            </div>
            <div className="prose">
              <p>
                Girl&apos;s Girl brings you steady demand from clients who want a
                woman pro, so you spend less time hunting for work and more time
                doing it. Joining is free; we take a small fee per completed job
                only. You set your own hourly rate or flat project price, pick
                your jobs and your service area, and build a reputation with
                reviews from verified clients.
              </p>
              <p>
                Whether you run an established women-owned business or are
                building your book after an apprenticeship, the platform works
                the same way: you stay independent, and we handle the matching,
                the payments, and the marketing.{" "}
                <Link href="/for-tradeswomen">See how joining works</Link>,
                including what the vetting involves from your side.
              </p>
              <p>
                One more thing, because tradeswomen ask: yes, your clients will
                be women too. That changes the texture of the work in ways the
                women on our early roster bring up unprompted. Fewer doubts about
                your competence at the door, more repeat bookings from households
                that are relieved to have found you, and a platform that treats
                you as the professional you are.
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
