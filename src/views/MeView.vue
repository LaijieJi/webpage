<template>
  <div class="me">
    <header class="page-head">
      <p class="page-label">Me</p>
      <h1 class="page-title">Laijie Ji</h1>
      <p class="page-lede">
        Software developer in Valencia, working through a master's in artificial intelligence at the UPV.
        Usually in the middle of learning something.
      </p>
    </header>

    <LifeRoute />

    <section class="part panel-cols" aria-labelledby="work-title">
      <div class="panel-main prose">
      <h2 id="work-title" class="page-label">Work and studies</h2>
      <p>
        I'm a full-stack developer at Wegrant: Vue on the front, Django behind it, Azure and n8n around it.
        Before that I spent a few years at EBHealth3. Both jobs were about the same thing: taking something
        that's harder than it should be and making it easier for the people who deal with it. I don't always
        manage it, but it's the kind of problem I want to work on.
      </p>
      <p>Some of what I've built is on the <router-link to="/projects">projects</router-link> page.</p>
      </div>
      <div class="panel-side">
      <dl class="ledger">
        <template v-for="row in work" :key="row.what">
          <dt>{{ row.what }}<span v-if="row.note">{{ row.note }}</span></dt>
          <dd>{{ row.when }}</dd>
        </template>
      </dl>
      <dl class="ledger">
        <dt>Computer Engineering, UPV</dt>
        <dd>finished 2026</dd>
        <dt>
          Erasmus semester at TUM, Munich
          <span><router-link to="/blog/a-year-since-munich">A year since Munich</router-link></span>
        </dt>
        <dd>2025</dd>
        <dt>Master's in AI, Pattern Recognition and Digital Imaging, UPV</dt>
        <dd>now</dd>
      </dl>
      </div>
    </section>

    <section class="part panel-cols" aria-labelledby="now-title">
      <div class="panel-main prose">
      <h2 id="now-title" class="page-label">Right now</h2>
      <p>Mostly the master's. Between the coursework and its projects, it takes most of the time work doesn't.</p>
      </div>
      <div class="panel-side">
      <!-- kept current by the site itself: the reading list, the journal, the photographs -->
      <dl class="ledger">
        <dt>Studying</dt>
        <dd>the master's in AI, at the UPV</dd>
        <dt>Working</dt>
        <dd>at Wegrant</dd>
        <template v-if="upNext">
          <dt>Reading next</dt>
          <dd><em>{{ upNext.title }}</em>, {{ upNext.author }}</dd>
        </template>
        <template v-if="latestBook">
          <dt>Last finished</dt>
          <dd><router-link :to="`/blog/${latestBook.slug}`"><em>{{ cardTitle(latestBook) }}</em></router-link>, {{ cardByline(latestBook) }}</dd>
        </template>
        <dt>Read so far</dt>
        <dd><router-link to="/shelf">{{ shelfCount }} books, on the shelf</router-link></dd>
        <template v-if="lastTrip">
          <dt>Last trip</dt>
          <dd><router-link :to="`/photography/${lastTrip.slug}`">{{ placeOf(lastTrip) }}</router-link>, {{ dateShort(lastTrip.frontmatter.date) }}</dd>
        </template>
      </dl>
      </div>
    </section>

    <section class="part prose" aria-labelledby="off-title">
      <h2 id="off-title" class="page-label">Off hours</h2>
      <p>
        There isn't much free time at the moment. When there is, I read, and I write about some of the books
        in the <router-link to="/blog">journal</router-link>. Or I take the camera out, less often than I'd
        like; one frame from each trip ends up in <router-link to="/photography">photographs</router-link>.
        And once a week <router-link to="/blog/a-miata-of-my-own">the MX-5</router-link> comes out of the
        garage for a drive to wherever I feel like going.
      </p>
    </section>

    <section class="part" aria-labelledby="contact-title">
      <h2 id="contact-title" class="page-label">Say hello</h2>
      <ul class="contact">
        <li><a href="mailto:contact@laijie.dev">contact@laijie.dev</a></li>
        <li><a href="https://github.com/LaijieJi" target="_blank" rel="noreferrer">GitHub</a></li>
        <li><a href="https://linkedin.com/in/laijie-ji" target="_blank" rel="noreferrer">LinkedIn</a></li>
        <li><a href="https://www.instagram.com/laijie.jpg/" target="_blank" rel="noreferrer">Instagram</a></li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import posts, { cardByline, cardTitle } from '../data/posts.js';
import { readingList } from '../data/books.js';
import { shelfCount } from '../data/shelf.js';
import photoEntries from '../data/photography.js';
import { mediaFor } from '../data/photoMedia.js';
import LifeRoute from '../components/panels/LifeRoute.vue';
import { dateShort } from '../data/dates.js';
import { useSeo, pageUrl, OG_IMAGE, PERSON } from '../composables/useSeo.js';

useSeo({
  title: 'Laijie Ji - who I am',
  description:
    "Where I'm from, my work and studies, and what I'm on right now.",
  path: '/me',
  ld: [{ ...PERSON, url: pageUrl('/me'), image: OG_IMAGE }]
});

const work = [
  { what: 'Full-stack developer, Wegrant', when: 'Jun 2026 - now' },
  { what: 'Software developer, EBHealth3', note: 'Spring Boot, AWS and Docker; mobile apps in Flutter', when: 'Mar 2024 - May 2026' },
  { what: 'Intern, T-Systems', note: 'DevOps and support for internal teams', when: 'Feb - Aug 2025' },
  { what: 'Intern, EBHealth3', when: 'Sep 2023 - Mar 2024' }
];

// Posts are sorted newest-first, so the first one tagged "books" is the latest read.
const latestBook = posts.find((post) => post.frontmatter.tags.includes('books'));
const upNext = readingList[0];
const lastTrip = photoEntries[0];

// Place labels carry a short year ("Praha | ’26"); keep just the place.
const placeOf = (entry) => (mediaFor(entry.slug).place || entry.frontmatter.title).split(' | ')[0];

</script>

<style scoped>
/* the paragraphs are .prose (main.css): the same text as a post */
.part {
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
}

.part .page-label {
  margin-bottom: 14px;
}

.part > p,
.part .panel-main > p {
  max-width: 66ch;
}

.me .ledger a,
.contact a {
  color: var(--accent);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-decoration-color: var(--line-strong);
  text-underline-offset: 0.22em;
}

@media (hover: hover) and (pointer: fine) {
  .me .ledger a:hover,
  .contact a:hover {
    text-decoration-color: currentColor;
  }
}

/* facts beside the prose: each name over its value */
.ledger {
  margin: 0 0 20px;
}

.ledger dt,
.ledger dd {
  margin: 0;
}

.ledger dt {
  padding-top: 10px;
  border-top: 1px solid var(--line);
  font: 400 15px/1.4 var(--font-serif);
  color: var(--ink);
}

.ledger dt:first-child {
  border-top: 0;
  padding-top: 0;
}

.ledger dt span {
  display: block;
  font: 400 12px/1.4 var(--font-sans);
  color: var(--faint);
  margin-top: 2px;
}

.ledger dd {
  padding: 2px 0 10px;
  font: 400 13px/1.4 var(--font-sans);
  color: var(--faint);
}

.contact {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 24px;
}

.contact a {
  display: inline-block;
  padding: 10px 0;
  font: 400 15px/1.3 var(--font-sans);
}
</style>
