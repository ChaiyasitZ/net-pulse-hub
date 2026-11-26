import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQuizResult,
  deduplicateArticlesByUrl,
  filterAndSortArticles,
  generateDeterministicId,
  ID_REGEX,
  matchGlossaryTermsForArticle,
  parseRssXmlItems,
} from './networkNewsLogic';
import type { GlossaryTerm, NewsArticle } from '../types/news';

const sampleArticles: NewsArticle[] = [
  {
    id: 'art-bgp-rpki-1',
    title: 'Cloudflare Announces Post-Quantum BGP & RPKI Route Origin Validation Updates',
    sourceUrl: 'https://blog.cloudflare.com/bgp-rpki-update-2026',
    sourceName: 'Cloudflare Blog',
    publishedAt: '2026-11-25T10:00:00.000Z',
    summaryTH: 'Cloudflare อัปเดตระบบตรวจสอบเส้นทาง BGP ด้วย RPKI เพื่อป้องกันการทำ BGP Hijacking ในระดับผู้ให้บริการเครือข่าย',
    summaryEN: 'Cloudflare enhances BGP route origin validation using RPKI across core peering edges.',
    eli5TH: 'ป้องกันการประกาศ IP Prefix ทับซ้อนผิดพลาดระหว่าง ISP ด้วยใบรับรองดิจิทัล RPKI ROA',
    category: 'Routing & Switching',
    difficulty: 'advanced',
    tags: ['BGP', 'RPKI', 'RFC 6811', 'ISP Peering'],
    quiz: [
      {
        questionTH: 'RPKI ROA ใช้ตรวจสอบข้อมูลใดใน BGP Update?',
        optionsTH: ['Origin ASN และขนาด Prefix Length สูงสุด', 'ค่า MTU ของอินเทอร์เฟซ', 'ความเร็วพอร์ต Optical', 'หมายเลข VLAN ID'],
        correctIndex: 0,
        explanationTH: 'ROA (Route Origin Authorization) ระบุว่า AS ใดได้รับอนุญาตให้ประกาศ IP Prefix และระบุ MaxLength',
      },
      {
        questionTH: 'หากสถานะ RPKI เป็น Invalid เราเตอร์ที่เปิด Enforce RPKI จะทำอย่างไร?',
        optionsTH: ['Drop เส้นทางนั้นทันที', 'เพิ่มค่า Local Preference', 'ส่งต่อให้ Default Gateway', 'เปลี่ยนเป็น Static Route'],
        correctIndex: 0,
        explanationTH: 'ตามมาตรฐาน RFC 6811 เส้นทางที่เป็น RPKI Invalid จะต้องถูกคัดออก (Drop) ไม่นำเข้าสู่ RIB/FIB',
      },
    ],
  },
  {
    id: 'art-cve-fortinet-2',
    title: 'CISA Adds Critical FG-IR-26 SSL-VPN & SD-WAN Control Plane Vulnerability to KEV Catalog',
    sourceUrl: 'https://www.cisa.gov/news-events/alerts/2026/11/26/fortios-kev',
    sourceName: 'CISA Advisories',
    publishedAt: '2026-11-26T04:00:00.000Z',
    summaryTH: 'CISA ออกประกาศเตือนช่องโหว่ระดับวิกฤตในระบบควบคุม SD-WAN และ SSL-VPN โดยแนะนำให้อัปเดตเฟิร์มแวร์และจำกัดการเข้าถึง Management Plane ทันที',
    summaryEN: 'CISA warns of active exploitation targeting enterprise SD-WAN and firewall management planes.',
    eli5TH: 'ผู้ดูแลระบบควรปิดการเข้าถึงพอร์ตบริหารจัดการจากอินเทอร์เน็ตสาธารณะ และบังคับใช้ Out-of-Band Management',
    category: 'Security',
    difficulty: 'intermediate',
    tags: ['CVE-2026-4102', 'CISA KEV', 'Firewall', 'Zero-Day'],
    quiz: [],
  },
];

const sampleGlossary: GlossaryTerm[] = [
  {
    id: 'gloss-rpki',
    term: 'Resource Public Key Infrastructure',
    acronym: 'RPKI',
    standardRef: 'RFC 6480 / RFC 6811',
    category: 'Routing & Switching',
    definitionTH: 'โครงสร้างพื้นฐานกุญแจสาธารณะสำหรับยืนยันสิทธิ์การถือครอง IP Prefix และหมายเลข ASN ในการประกาศเส้นทาง BGP',
    opsImpactTH: 'ช่วยป้องกัน BGP Route Leak และ Prefix Hijacking บนอินเทอร์เน็ต',
    keywords: ['rpki', 'roa', 'bgp', 'route origin'],
  },
  {
    id: 'gloss-evpn',
    term: 'Ethernet VPN over VXLAN',
    acronym: 'EVPN-VXLAN',
    standardRef: 'RFC 7432 / RFC 8365',
    category: 'Cloud Networking',
    definitionTH: 'สถาปัตยกรรม Data Center Fabric ที่ใช้ MP-BGP เป็น Control Plane และ VXLAN เป็น Data Plane',
    opsImpactTH: 'ลดปัญหา Flood-and-Learn และรองรับ Multi-tenancy ขนาดใหญ่',
    keywords: ['evpn', 'vxlan', 'leaf-spine'],
  },
];

test('generateDeterministicId creates safe Firestore IDs matching regex and length constraints', () => {
  const id1 = generateDeterministicId('https://blog.cloudflare.com/bgp-rpki-update-2026/');
  const id2 = generateDeterministicId('http://blog.cloudflare.com/bgp-rpki-update-2026');
  assert.equal(id1, id2);
  assert.ok(id1.length <= 64);
  assert.ok(ID_REGEX.test(id1));
});

test('deduplicateArticlesByUrl removes duplicates by canonical URL and sorts newest first', () => {
  const duplicate: NewsArticle = {
    ...sampleArticles[0],
    id: 'different-id',
    sourceUrl: 'https://blog.cloudflare.com/bgp-rpki-update-2026',
  };
  const brandNew: NewsArticle = {
    ...sampleArticles[0],
    id: 'art-new-3',
    title: 'Arista EOS NetDevOps Streaming Telemetry with gNMI',
    sourceUrl: 'https://www.arista.com/en/blog/gnmi-telemetry-2026',
    publishedAt: '2026-11-26T07:00:00.000Z',
    category: 'Automation/NetDevOps',
  };

  const { added, merged } = deduplicateArticlesByUrl(sampleArticles, [duplicate, brandNew]);
  assert.equal(added.length, 1);
  assert.equal(added[0].id, 'art-new-3');
  assert.equal(merged.length, 3);
  assert.equal(merged[0].id, 'art-new-3');
});

test('filterAndSortArticles filters by category, difficulty, search query, and bookmarks', () => {
  const byCategory = filterAndSortArticles(sampleArticles, {
    searchQuery: '',
    category: 'Routing & Switching',
    difficulty: 'ALL',
    sourceName: 'ALL',
  });
  assert.equal(byCategory.length, 1);
  assert.equal(byCategory[0].id, 'art-bgp-rpki-1');

  const bySearch = filterAndSortArticles(sampleArticles, {
    searchQuery: 'CVE-2026-4102',
    category: 'ALL',
    difficulty: 'ALL',
    sourceName: 'ALL',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].id, 'art-cve-fortinet-2');

  const byBookmark = filterAndSortArticles(sampleArticles, {
    searchQuery: '',
    category: 'ALL',
    difficulty: 'ALL',
    sourceName: 'ALL',
    onlyBookmarked: true,
    bookmarkedIds: new Set(['art-bgp-rpki-1']),
  });
  assert.equal(byBookmark.length, 1);
  assert.equal(byBookmark[0].id, 'art-bgp-rpki-1');
});

test('matchGlossaryTermsForArticle auto-links technical glossary entries referenced in article', () => {
  const matched = matchGlossaryTermsForArticle(sampleArticles[0], sampleGlossary);
  assert.equal(matched.length, 1);
  assert.equal(matched[0].acronym, 'RPKI');
});

test('calculateQuizResult computes score, percentage, and pass status accurately', () => {
  const resultFull = calculateQuizResult(sampleArticles[0].quiz, { 0: 0, 1: 0 });
  assert.equal(resultFull.score, 2);
  assert.equal(resultFull.total, 2);
  assert.equal(resultFull.percentage, 100);
  assert.equal(resultFull.passed, true);

  const resultHalf = calculateQuizResult(sampleArticles[0].quiz, { 0: 0, 1: 2 });
  assert.equal(resultHalf.score, 1);
  assert.equal(resultHalf.percentage, 50);
  assert.equal(resultHalf.passed, false);
});

test('parseRssXmlItems extracts RSS 2.0 items safely and strips HTML tags', () => {
  const mockRss = `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0">
      <channel>
        <title>Packet Pushers</title>
        <item>
          <title><![CDATA[Why SRv6 Is Replacing MPLS in Carrier Backbones]]></title>
          <link>https://packetpushers.net/blog/srv6-mpls-carrier-2026</link>
          <pubDate>Wed, 25 Nov 2026 14:30:00 GMT</pubDate>
          <description><![CDATA[<p>Segment Routing over IPv6 (<strong>SRv6</strong>) simplifies traffic engineering without LDP or RSVP-TE state.</p>]]></description>
        </item>
      </channel>
    </rss>`;

  const parsed = parseRssXmlItems(mockRss, 'Packet Pushers', 'Routing & Switching');
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, 'Why SRv6 Is Replacing MPLS in Carrier Backbones');
  assert.equal(parsed[0].sourceUrl, 'https://packetpushers.net/blog/srv6-mpls-carrier-2026');
  assert.ok(!parsed[0].rawSnippet.includes('<p>'));
  assert.ok(parsed[0].rawSnippet.includes('SRv6'));
});
