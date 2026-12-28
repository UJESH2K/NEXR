import Image from 'next/image'
import { Skeleton } from '@/components/ui/Skeleton'
import { Mail, MapPin, Smartphone } from 'lucide-react'
import { ConnectForm } from '@/components/site/ConnectForm'
import { Emphasis } from '@/components/ui/Emphasis'
import { GoldIcon } from '@/components/ui/GoldIcon'
import { COMPANY } from '@/lib/content/company'
import { CONNECT } from '@/lib/content/connect'
import { FORM_ID, clay } from '@/lib/content/subpages'
import { pictureFor } from './assets'

/** "Let's Connect", at the foot of every sub page: nobody has to leave the page to write to us. */
export function ConnectSection({ role }: { role?: string }) {
  const picture = pictureFor(clay('connect', 1))
  return (
    <section id={FORM_ID} className="sp-band sp-band--alt sp-connect" aria-labelledby="sp-connect">
      <div className="sp-wrap">
        <div className="sp-connect__words">
          <h2 id="sp-connect" className="sp-h2">
            <Emphasis phrase="Connect">{CONNECT.heading}</Emphasis>
          </h2>
          <p className="sp-intro">{CONNECT.intro}</p>
          <ul className="sp-connect__ways">
            <li>
              <GoldIcon icon={Mail} />
              <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            </li>
            <li>
              <GoldIcon icon={Smartphone} />
              <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>
            </li>
            <li>
              <GoldIcon icon={MapPin} />
              <address>{COMPANY.office}</address>
            </li>
          </ul>
          {picture ? (
            <span className="sp-connect__pic">
              <Skeleton />
              <Image src={picture} alt="" fill sizes="(min-width: 1024px) 24vw, 80vw" className="sp-cutout" />
            </span>
          ) : null}
        </div>
        <ConnectForm role={role} />
      </div>
    </section>
  )
}
