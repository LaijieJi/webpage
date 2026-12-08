<template>
  <div class="me">
    <header class="me__head">
      <p class="me__label">who I am</p>
      <h1 class="me__name">Laijie Ji</h1>
      <p class="me__lede">
        Software developer in Valencia, working through a master's in artificial intelligence at the UPV.
        Usually in the middle of learning something.
      </p>
    </header>

    <LifeRoute />

    <section class="part" aria-labelledby="work-title">
      <h2 id="work-title" class="part__h">Work and studies</h2>
      <p>
        I'm a full-stack developer at Wegrant: Vue on the front, Django behind it, Azure and n8n around it.
        Before that I spent a few years at EBHealth3. Both jobs were about the same thing: taking something
        that's harder than it should be and making it easier for the people who deal with it. I don't always
        manage it, but it's the kind of problem I want to work on.
      </p>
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
      <p>Some of what I've built is on the <router-link to="/projects">projects</router-link> page.</p>
    </section>

    <section class="part" aria-labelledby="now-title">
      <h2 id="now-title" class="part__h">Right now</h2>
      <p>Mostly the master's. Between the coursework and its projects, it takes most of the time work doesn't.</p>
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
          <dd><router-link :to="`/photography/${lastTrip.slug}`">{{ placeOf(lastTrip) }}</router-link>, {{ monthYear(lastTrip.frontmatter.date) }}</dd>
        </template>
      </dl>
    </section>

    <section class="part" aria-labelledby="off-title">
      <h2 id="off-title" class="part__h">Off hours</h2>
      <p>
        There isn't much free time at the moment. When there is, I read, and I write about some of the books
        in the <router-link to="/blog">journal</router-link>. Or I take the camera out, less often than I'd
        like; one frame from each trip ends up in <router-link to="/photography">photographs</router-link>.
        And once a week <router-link to="/blog/a-miata-of-my-own">the MX-5</router-link> comes out of the
        garage for a drive to wherever I feel like going.
      </p>
    </section>

    <section class="part" aria-labelledby="contact-title">
      <h2 id="contact-title" class="part__h">Say hello</h2>
      <ul class="contact">
        <li><a href="mailto:contact@laijie.dev">contact@laijie.dev</a></li>
        <li><a href="https://github.com/LaijieJi" target="_blank" rel="noreferrer">github</a></li>
        <li><a href="https://linkedin.com/in/laijie-ji" target="_blank" rel="noreferrer">linkedin</a></li>
        <li><a href="https://www.instagram.com/laijie.jpg/" target="_blank" rel="noreferrer">instagram</a></li>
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
import { useSeo, pageUrl, OG_IMAGE, PERSON } from '../composables/useSeo.js';

useSeo({
  title: 'Laijie Ji - who I am',
  description:
    "Where I'm from, the languages that came with it, my work and studies, and what I'm on right now.",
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

// Place labels carry a short year ("Praha · ’26"); keep just the place.
const placeOf = (entry) => (mediaFor(entry.slug).place || entry.frontmatter.title).split(' · ')[0];
const monthYear = (value) => new Date(value).toLocaleString('en-GB', { month: 'long', year: 'numeric' });
</script>

<style scoped>
.me__label,
.part__h {
  font: 400 13px/1 'Silkscreen', var(--font-mono);
  color: var(--panel-faint);
}

.me__name {
  font: 400 clamp(44px, 7vw, 64px) / 1 var(--font-serif);
  margin: 10px 0 14px;
}

.me__lede {
  font: italic 400 20px/1.5 var(--font-serif);
  max-width: 44ch;
  margin-bottom: 40px;
}

.part {
  margin-top: 56px;
  padding-top: 24px;
  border-top: 2px solid rgb(184 155 94 / 0.5);
}

.part__h {
  margin-bottom: 16px;
}

.part p {
  font: 400 17px/1.65 var(--font-serif);
  max-width: 62ch;
  margin-bottom: 16px;
}

.me a {
  color: var(--panel-ink);
  text-decoration: underline;
  text-decoration-color: rgb(42 35 48 / 0.35);
  text-underline-offset: 3px;
}

.me a:hover {
  text-decoration-color: currentColor;
}

.ledger {
  display: grid;
  grid-template-columns: 1fr auto;
  margin: 8px 0 24px;
}

.ledger dt,
.ledger dd {
  padding: 10px 0;
  border-top: 1px solid rgb(42 35 48 / 0.15);
  margin: 0;
}

.ledger dt {
  font: 400 16px/1.4 var(--font-serif);
}

.ledger dt span {
  display: block;
  font: 400 13px/1.4 var(--font-mono);
  color: var(--panel-faint);
  margin-top: 2px;
}

.ledger dd {
  font: 400 13px/1.4 var(--font-mono);
  color: var(--panel-faint);
  text-align: right;
  padding-left: 16px;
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
  font: 400 15px/1.3 var(--font-mono);
}
</style>
