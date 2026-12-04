/**
 * Hand-written blog posts that live in the repo instead of Supabase. They are merged with the
 * Supabase rows in listBlogPosts()/getBlogPost(), so they appear on /blog, at /blog/<slug> and in
 * the sitemap like any other post. Content uses the same tiny markdown subset as lib/markdown.ts
 * (## / ### headings, paragraphs, "- " lists, [text](/link)). No bold/italics.
 *
 * Facts must match lib/site.ts (PRICING_TIERS, PRO_TIER): no invented stats, results or reviews.
 */
export interface StaticBlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  topic: string;
  published_at: string;
}

export const STATIC_BLOG_POSTS: StaticBlogPost[] = [
  {
    slug: "why-your-website-isnt-getting-you-calls",
    title: "Why Your Website Isn't Getting You Calls (and What to Fix First)",
    excerpt:
      "People visit your website but the phone stays quiet? The usual reasons a local business site doesn't turn visitors into calls, and what to fix first.",
    topic: "website not getting calls",
    published_at: "2026-12-03T14:00:00.000Z",
    content: `A website can look fine and still not make the phone ring. If you can see visitors in your stats but very few of them call, book or send a message, the problem is usually not the design. It's that something between "I found this business" and "I'll call them" gets in the way.

Below are the most common reasons we see when we look at local business websites, roughly in the order we'd fix them. Most of them you can check yourself in a few minutes, on your own phone.

## Getting visitors and getting calls are two different problems

It helps to separate them. If nobody is finding your site, that's a search and visibility problem. If people are finding it but not calling, that's a conversion problem: the site isn't giving them what they need to pick up the phone. Each has a different fix, so work out which one you have before you spend money on either.

A quick way to tell: if your Google Business Profile or website stats show people visiting but your phone and inbox are quiet, start with the conversion fixes below. If almost nobody visits at all, jump to the section on Google.

## 1. Your phone number is hard to find, or can't be tapped

Most local customers look you up on their phone. If your number is buried in the footer, only on the Contact page, or shown as an image, they have to work to call you, and many won't bother.

Check this on your own phone:

- Is the number visible at the top of the page without scrolling?
- Can you tap it and have your phone offer to call?
- Is it the same number that's on your Google Business Profile?

If any answer is no, that's the first thing to fix. It's usually a small change with a direct effect on calls.

## 2. The site is slow or awkward on a phone

A page that takes a long time to load, text you have to pinch to read, or buttons too close together to tap all push people back to the search results, where your competitors are one tap away.

Open your site on your phone using mobile data, not office Wi-Fi, and use it like a customer would. Can you find your services, your area and your number quickly, with one thumb? If it feels slow or fiddly to you, it feels the same to everyone else.

## 3. Visitors can't tell what you do, where, or for whom

Within a few seconds a visitor should be able to answer three questions: what do you do, do you serve my area, and is this for someone like me? A homepage that opens with a slogan or a stock photo and leaves the details for later makes people guess.

Say it plainly near the top: the service, the towns or neighbourhoods you cover, and the kind of customer you work with. Then give each main service its own clear section or page, so people searching for that service land on something that matches.

## 4. Nothing answers the question they actually have

Many people won't call until they've had one question answered: Do you do this kind of job? Are you open Saturday? Roughly what does it cost? Can you come this week?

If the site doesn't answer it, some will call to ask. Others will move on to a business whose site does. Useful fixes:

- Put hours, service area and a short FAQ on the site, written the way customers ask.
- Show prices or starting prices if you're comfortable doing that, or explain what a quote depends on.
- Give people a way to ask a quick question without calling, such as a chat on the website that answers from your real information and takes their details.

## 5. Google isn't showing you for the searches that matter

If very few people reach your site in the first place, look at how you show up on Google:

- Claim and complete your Google Business Profile, with the right category, hours, service area, photos and website link.
- Make sure your business name, address and phone number match everywhere they appear.
- Give your main services and areas their own pages, so Google has something specific to show for "service + town" searches.
- Publish useful posts about your work and your area regularly, so there's more on your site that answers real questions people search for.

If your business currently lives mostly on Instagram or Facebook, read [what a local business loses on Google without a website](/blog/no-website-just-instagram-what-local-businesses-lose-on-google).

## 6. There's no reason to trust you yet

People are deciding whether to let you into their home, their car or their schedule. Real photos of your work and your team, your licence or certification details where they apply, how long you've been in business, and a link to your genuine Google reviews all help. Stock photos and vague claims don't.

Only show reviews that customers actually left. Made-up or copied testimonials can do more harm than having none.

## 7. After hours, there's no way to reach you

Plenty of people look for a service in the evening or at the weekend, when they finally have time. If the only option is to call during business hours, many will forget, or find someone else by morning.

A contact form that actually reaches you, or a chat on the website that collects their name, number and what they need, means those visitors are still there for you to call back the next morning.

## Check your own site in a few minutes

Here's a short list to run through on your phone:

- Can I see and tap the phone number without scrolling?
- Does the page load quickly on mobile data?
- Can I tell what you do and where within a few seconds?
- Are hours, service area and common questions answered?
- Is there a way to reach you after hours?
- Does the Google Business Profile match the website?

If you'd rather have it checked for you, our [free website audit](/audit) scores speed, mobile, Google SEO, reviews, and chat and booking in about 20 seconds, compares your site with local competitors and lists the top fixes.

## Where Spotket can help

Our [Growth Package](/pricing) is built around these problems: a new website designed for desktop and mobile, a 24/7 AI chat assistant on the site that answers questions from your information and collects contact details, a text to your phone when it captures a new lead, 3–4 SEO blog posts a week about your business and area, and a monthly report of leads, visitors and search performance. It's $500 a month with no setup fee, a 3-month minimum and 30 days' notice to cancel.

See [what's included](/services), read about our [custom websites for small businesses](/lp/custom-website-for-small-business), or [get in touch](/contact) and we'll look at your site with you.`,
  },
  {
    slug: "ai-receptionist-vs-missed-calls",
    title: "AI Receptionist vs. Missed Calls: What Happens When Nobody Picks Up",
    excerpt:
      "What a missed call means for a local business, the usual ways to cover the phone, and how an AI receptionist that answers 24/7 compares, limits included.",
    topic: "AI receptionist vs missed calls",
    published_at: "2026-12-03T14:30:00.000Z",
    content: `For a lot of local businesses, the phone rings at the worst possible time: under a sink, in the middle of a haircut, on a ladder, driving between jobs, or after closing. You can't answer every call. The question is what happens to the ones you miss, and whether there's a better option than hoping people leave a voicemail.

This post walks through what a missed call usually means, the common ways small businesses cover the phone, and where an AI receptionist fits, including what it doesn't do.

## What happens to a missed call

When a new customer calls and nobody answers, a few things can happen. Some leave a voicemail. Some try again later. Others go back to the search results and call the next business on the list, and you never find out they tried.

Existing customers are usually more patient, because they already know you. The calls most at risk are first-time callers who found you on Google and have other options a tap away. They're also the hardest to win back, because you may not have their name or know what they wanted.

You don't need industry statistics to see whether this affects you. Look at your own phone:

- How many missed calls from unknown numbers did you have last week?
- What time of day did they come in?
- How many did you manage to call back, and how many of those had already booked someone else?

If the answer is "a handful, mostly while I was working or after hours," it's worth thinking about how the phone gets covered.

## The usual ways to cover the phone

Each option has trade-offs.

### Voicemail

Free and simple. But it depends on the caller being willing to leave a message, and on you having time to listen and call back quickly. A voicemail heard at 9pm is often a lead you reach the next day.

### Answering it yourself or asking staff to

Callers get a real person who knows the business. But it interrupts the work you're paid for, and it doesn't cover nights, weekends, lunch breaks or busy spells when everyone's hands are full.

### A receptionist or answering service

A person on the phone is often the best experience for the caller. The cost is the main barrier for a small team, and coverage is limited to the hours you pay for.

### Calling back quickly

A fast call-back habit helps a lot, and it costs nothing. It still relies on you seeing the missed call in time and on the caller not having moved on.

## What an AI receptionist does

An AI receptionist answers your business phone when you can't, at any hour. Instead of ringing out to voicemail, the caller reaches an assistant that can take a message or book an appointment, working from the details you give it about your business.

In our [Pro plan](/pricing), the AI receptionist:

- Answers your calls 24/7
- Books appointments and takes messages
- Sends a text back to callers you missed
- Texts you a summary of each call

That last part matters. You don't have to listen to recordings to find out who called; you get a short summary on your phone and decide who to call back first.

## What it doesn't do

It's important to be clear about the limits.

- It isn't a person. Some callers will always prefer a human, and for some jobs, such as a complicated quote or a sensitive conversation, a person is the right answer. The receptionist takes their details so you can call them.
- It only knows what you tell it. It works from the services, hours and booking details you give it. If something changes, it needs updating, and like any AI it can make mistakes, so review the call summaries and tell us anything that needs fixing.
- It doesn't replace good follow-up. Booked appointments and messages still need you or your team to act on them.

Think of it as the thing that makes sure a caller is never met by silence, not as a replacement for you.

## Website chat vs. phone receptionist

These solve related but different problems:

- A website chat assistant answers people who are already on your website and would rather type than call. It collects their details and texts you each new lead. It doesn't answer phone calls.
- An AI receptionist answers the phone itself, for people who'd rather call.

Our Growth Package includes the [24/7 website chat assistant](/lp/24-7-ai-receptionist-for-small-business). Pro adds the phone receptionist on top. If most of your new customers find you online and message first, the website assistant may be enough. If most of them pick up the phone, the receptionist covers the gap that chat can't.

## Is it worth it for your business?

A simple way to decide:

- Count the missed calls from new numbers over a typical week or two.
- Think about what one new customer is usually worth to you, including repeat work.
- Compare that with the monthly cost.

If missed calls are rare, a good voicemail greeting and a fast call-back habit may be all you need. If they're regular, especially after hours or while you're on a job, a receptionist that always answers is worth a look.

## Pricing

Pro is $1,000 a month and includes everything in the Growth Package (website, 24/7 website chat assistant, lead text alerts, 3–4 SEO blog posts a week and a monthly report), plus the AI receptionist with up to 1,000 call minutes a month. Like Growth, it has no setup fee, a 3-month minimum and 30 days' notice to cancel.

Pro is set up on a call, so [book a call](/contact) and we'll go through how your calls come in and whether it fits. If you want to see how your website is doing first, try the [free website audit](/audit). Salon and barbershop owners may also find [how barbershops and salons lose customers after hours](/blog/barbershop-salon-missed-customers-after-hours-ai-assistant) useful.`,
  },
];

export function getStaticBlogPost(slug: string): StaticBlogPost | undefined {
  return STATIC_BLOG_POSTS.find((post) => post.slug === slug);
}
