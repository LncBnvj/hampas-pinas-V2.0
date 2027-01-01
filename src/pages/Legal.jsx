import { CONTACT_EMAIL } from '../config'
import { PageHero } from '../components/Page'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
// DRAFT text. Have a lawyer review it, and update it when a server and database are added.
const PRIVACY = {
  title: 'Privacy Policy', intro: 'What we collect, why, where it is kept and the choices you have.',
  glance: [['shield', 'We do not sell your data', 'Your details are not sold or rented.'], ['user', 'Only what is needed', 'Name, email and password for an account.'], ['check', 'You are in control', 'Ask to see, correct or delete your information.']],
  parts: [
    ['Who we are', ['Hampas Pinas is an independent Philippine volleyball website. This policy covers visitors, members and people who send us requests.']],
    ['Information we collect', ['Admin and requests: requests you send are stored on our server and only the site owner can read them.', 'Account: your full name, email address, password (stored only as a secure hash by our sign-in provider) and, if you choose, a favorite team.', 'Google sign-in: your name and email address as provided by Google. We never receive your Google password.', 'Comments: what you post under a Feature, and when. Your name, your profile photo (if you have one) and your comments can be seen by anyone, including visitors. You can delete your comments at any time.', 'Requests: the request type, the details and proof link you type, and your email address. Please do not include sensitive personal information.']],
    ['How we use it', ['We count accounts and sign-ins to see how the site is used.', 'To create and open your account, show member pages, review and verify requests, tell you the result, and keep the site accurate and secure.']],
    ['Legal basis', ['We process your information with your consent and as needed to provide the service you asked for. You may withdraw consent at any time.']],
    ['Where it is kept and for how long', ['Accounts, requests and site content are stored with Supabase, our database and sign-in provider, and the website is hosted by Vercel. We keep account data until you ask us to delete it, and requests while we handle them.']],
    ['Sharing and other services', ['We do not sell personal information. Supabase and Vercel process data to run the site. Google provides sign-in (when used) and fonts, and receives technical data such as your IP address. YouTube, event and social links follow their own policies.']],
    ['Athlete information', ['Player profiles cover public sporting information. A player or their representative may ask us to correct or remove information.']],
    ['Children', ['Accounts are for people aged 13 and above. Members under 18 should have a parent’s or guardian’s permission.']],
    ['Your rights', ['Under the Data Privacy Act of 2012 (Republic Act No. 10173), you may ask to be informed, to access, correct, erase or block, or receive a copy of your personal data, object to processing, and file a complaint with the National Privacy Commission.']],
    ['Changes', ['We will update the date on this page when the policy changes, and highlight important changes on the site.']],
  ],
}
const TERMS = {
  title: 'Terms of Use', intro: 'The rules for using Hampas Pinas.',
  glance: [['check', 'Use it fairly', 'No disruption, scraping or misuse.'], ['send', 'Send truthful reports', 'Requests are checked before they appear.'], ['chart', 'Ratings are our opinion', 'They are not official league statistics.']],
  parts: [
    ['Accepting these terms', ['By using the site or creating an account you agree to these terms and the Privacy Policy.']],
    ['Your account', ['Give accurate information, keep your password private and tell us if someone else uses your account. You are responsible for activity under it.', 'You must be at least 13. Members under 18 need a parent’s or guardian’s permission.']],
    ['Member access', ['Member pages are for personal, non-commercial use. We may limit or close accounts that break these terms.']],
    ['Acceptable use', ['Do not break the law, attempt unauthorised access, overload the site, copy it in bulk or post abusive, false or misleading material.']],
    ['Submissions', ['Send only information you believe is true and have the right to share. You allow us to check, edit, publish or reject it.']],
    ['Rankings and statistics', ['PR ratings, team rankings and projections are Hampas Pinas’ own calculations and editorial views. Check official sources before relying on them.']],
    ['Content and trademarks', ['Site content belongs to Hampas Pinas or its owners. Team, league and event names and logos belong to their respective owners.']],
    ['Disclaimers and liability', ['The site is provided as is, without a promise that it is complete or always available. To the extent the law allows, we are not liable for loss arising from its use.']],
    ['Changes and governing law', ['We may update the site and these terms. The laws of the Republic of the Philippines apply.']],
  ],
}
const doc = (title, intro, glance, parts) => ({ title, intro, glance, parts })
const COOKIES = doc('Cookie Policy', 'What the site stores on your device.', [['shield', 'No advertising cookies', 'We do not track you for ads.'], ['user', 'Sign-in only', 'Storage keeps you signed in.'], ['check', 'You can clear it', 'Use your browser settings.']], [
  ['What we store', ['When you sign in, a session token is kept in your browser storage. It lasts until you close the browser, or until you sign out if you tick “Keep me signed in”.']],
  ['Other services', ['Google Fonts, and Google sign-in if you use it, may receive technical data or set their own cookies. Their policies apply.']],
  ['Your choices', ['You can delete cookies and site data in your browser. You will then be signed out.']]])
const EDITORIAL = doc('Editorial and Corrections Policy', 'How we publish, check and correct information.', [['search', 'Checked first', 'Reports are verified before publishing.'], ['edit', 'Corrected openly', 'Errors are fixed when confirmed.'], ['chart', 'Opinion is labelled', 'Ratings and projections are our own.']], [
  ['Sources', ['We prefer official team, league and federation announcements and box scores. Unconfirmed transfers are marked Rumored or Pending.']],
  ['Ratings', ['PR ratings and team power ratings are calculated with Hampas Pinas’ own formulas. No one can pay to change a rating or ranking.']],
  ['Corrections', ['Use Submit a Request or email us with a proof link. We review each report and tell you the result.']]])
const GUIDELINES = doc('Community Guidelines', 'How to take part respectfully.', [['user', 'Respect athletes', 'No harassment or insults.'], ['check', 'Be accurate', 'Send what you can support.'], ['shield', 'Protect privacy', 'No private information.']], [
  ['What is welcome', ['Accurate reports, constructive corrections, tips and respectful discussion about Philippine volleyball.']],
  ['What is not allowed', ['Harassment, hate speech, threats, sexual content, private details about any person, spam, impersonation and made-up evidence.']],
  ['Enforcement', ['We may remove comments, reject submissions and close accounts that break these guidelines, and report unlawful conduct where required.']]])
const COPYRIGHT = doc('Copyright and Takedown Policy', 'Respecting the owners of photos, logos and writing.', [['file', 'Credit owners', 'Content belongs to its creators.'], ['send', 'Tell us', 'Report misuse by email.'], ['check', 'We act', 'Valid reports are reviewed quickly.']], [
  ['Our content', ['Do not republish our articles, data or design in bulk without permission. Short quotes with a link are welcome.']],
  ['Team names and logos', ['They belong to their owners and are used to identify teams and events. Hampas Pinas is independent and not endorsed by any league or team unless stated.']],
  ['Requesting removal', ['Email us with the page address, what you own, proof of ownership and your contact details. We may remove the material while we review.']]])
const DISCLAIMER = doc('Disclaimer', 'The limits of what you read here.', [['chart', 'Not official', 'We are an independent site.'], ['clock', 'May be delayed', 'Information can change.'], ['eye', 'External links', 'Other sites have their own rules.']], [
  ['General information', ['Content is for information and entertainment. It is not official league data and should not be relied on for betting, contracts or other decisions.']],
  ['External links', ['We are not responsible for the content or practices of other websites.']]])
const ACCESS = doc('Accessibility Statement', 'We want everyone to be able to use the site.', [['eye', 'Readable', 'Clear contrast and text sizes.'], ['menu', 'Keyboard friendly', 'Controls work without a mouse.'], ['send', 'Tell us', 'Report any barrier.']], [
  ['Our aim', ['We work toward WCAG 2.1 level AA. The site has not yet had a formal audit.']],
  ['Need help?', ['Email us with the page and the problem, and we will try to provide the information another way.']]])
export const POLICIES = [['/privacy', PRIVACY], ['/terms', TERMS], ['/cookies', COOKIES], ['/editorial', EDITORIAL], ['/guidelines', GUIDELINES], ['/copyright', COPYRIGHT], ['/disclaimer', DISCLAIMER], ['/accessibility', ACCESS]]
export function Page({ doc }) {
  return (<div className="legal">
    <PageHero mark="LEGAL" eyebrow="Draft · Last updated December 2026" title={doc.title} text={doc.intro} />
    <div className="legal-body">
      <div className="glance">{doc.glance.map(([icon, title, text]) => <article key={title}><Icon name={icon} size={24} /><h3>{title}</h3><p>{text}</p></article>)}</div>
      <div className="legal-cols">
        <nav aria-label="On this page"><b>On this page</b>{doc.parts.map(([h], i) => <button key={h} onClick={() => document.getElementById(`part-${i}`).scrollIntoView({ behavior: 'smooth' })}><span>{i + 1}</span>{h}</button>)}</nav>
        <article>{doc.parts.map(([h, paragraphs], i) => <section id={`part-${i}`} key={h}><h2><span>{i + 1}</span>{h}</h2>{paragraphs.map((p) => <p key={p}>{p}</p>)}</section>)}
          <div className="contact"><h3>Questions or requests?</h3><p>Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p><p className="other">{POLICIES.filter(([, d]) => d !== doc).map(([to, d]) => <Link key={to} to={to}>{d.title}</Link>)}</p></div>
        </article>
      </div>
    </div>
  </div>)
}
