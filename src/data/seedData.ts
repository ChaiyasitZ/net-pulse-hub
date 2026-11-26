import type { GlossaryTerm, NetworkCategory, NewsArticle, RssFeedSource } from '../types/news';

export const NETWORK_CATEGORIES: {
  id: NetworkCategory;
  labelTH: string;
  labelEN: string;
  descriptionTH: string;
}[] = [
  {
    id: 'Routing & Switching',
    labelTH: 'Routing & Switching',
    labelEN: 'Core Routing & Switching',
    descriptionTH: 'BGP, OSPF, IS-IS, MPLS, SRv6, RPKI และสถาปัตยกรรม L2/L3 Core/Distribution',
  },
  {
    id: 'Security',
    labelTH: 'Network Security & CVE',
    labelEN: 'Security & Advisories',
    descriptionTH: 'ช่องโหว่ CVE บนอุปกรณ์เครือข่าย, Firewall/VPN, DDoS Mitigation และ MACsec',
  },
  {
    id: 'Cloud Networking',
    labelTH: 'Cloud & Data Center Fabric',
    labelEN: 'Cloud & DC Fabric',
    descriptionTH: 'EVPN-VXLAN, Hybrid Multi-Cloud Transit, Cilium eBPF และ Kubernetes CNI',
  },
  {
    id: 'SD-WAN/SASE',
    labelTH: 'SD-WAN & SASE / ZTNA',
    labelEN: 'SD-WAN & SASE',
    descriptionTH: 'Zero Trust Network Access, SD-WAN Underlay/Overlay, SSE และ Branch Transit',
  },
  {
    id: 'Automation/NetDevOps',
    labelTH: 'Automation & NetDevOps',
    labelEN: 'NetDevOps & Telemetry',
    descriptionTH: 'gNMI Streaming Telemetry, NetBox Source of Truth, Ansible, Terraform และ YANG',
  },
  {
    id: 'Wireless',
    labelTH: 'Enterprise Wireless & RF',
    labelEN: 'Wireless & 802.11',
    descriptionTH: 'Wi-Fi 7 (802.11be), 6GHz AFC, MLO, WPA3-Enterprise (802.1X) และ Private 5G',
  },
  {
    id: 'Outage & Incident',
    labelTH: 'Outage & Post-Mortem',
    labelEN: 'Outage & Incident',
    descriptionTH: 'ถอดบทเรียนเหตุการณ์ระบบล่มระดับโลก, BGP Route Leak, DNS Failure และ Fiber Cut',
  },
];

export const RSS_FEED_SOURCES: RssFeedSource[] = [
  {
    id: 'feed-cloudflare',
    name: 'Cloudflare Blog',
    group: 'Vendor & Cloud Blogs',
    url: 'https://blog.cloudflare.com/rss/',
    defaultCategory: 'Cloud Networking',
    descriptionTH: 'บทความเชิงลึกด้าน BGP, Anycast, DDoS Mitigation และ Post-Mortem เหตุการณ์เครือข่ายระดับโลก',
  },
  {
    id: 'feed-cisa',
    name: 'CISA Advisories',
    group: 'Security & Advisories',
    url: 'https://www.cisa.gov/cybersecurity-advisories/all.xml',
    defaultCategory: 'Security',
    descriptionTH: 'ประกาศแจ้งเตือนช่องโหว่ CISA KEV และความปลอดภัยของอุปกรณ์โครงสร้างพื้นฐานหลัก',
  },
  {
    id: 'feed-bleeping',
    name: 'BleepingComputer',
    group: 'Security & Advisories',
    url: 'https://www.bleepingcomputer.com/feed/',
    defaultCategory: 'Security',
    descriptionTH: 'ข่าวช่องโหว่ Zero-Day บนอุปกรณ์ Firewall, VPN, Router และเหตุการณ์โจมตีองค์กร',
  },
  {
    id: 'feed-hackernews',
    name: 'The Hacker News',
    group: 'Security & Advisories',
    url: 'https://feeds.feedburner.com/TheHackersNews',
    defaultCategory: 'Security',
    descriptionTH: 'อัปเดต CVE สำคัญสำหรับทีม SecOps และ Network Security Engineer',
  },
  {
    id: 'feed-packetpushers',
    name: 'Packet Pushers',
    group: 'Community',
    url: 'https://packetpushers.net/feed/',
    defaultCategory: 'Routing & Switching',
    descriptionTH: 'บทวิเคราะห์สถาปัตยกรรมเครือข่ายระดับ Enterprise, Data Center และ NetDevOps สำหรับวิศวกรมืออาชีพ',
  },
  {
    id: 'feed-apnic',
    name: 'APNIC Blog',
    group: 'NOC & Standards',
    url: 'https://blog.apnic.net/feed/',
    defaultCategory: 'Routing & Switching',
    descriptionTH: 'งานวิจัยและแนวทางปฏิบัติเรื่อง BGP, RPKI, IPv6 Deployment และ Peering ในภูมิภาคเอเชียแปซิฟิก',
  },
  {
    id: 'feed-talos',
    name: 'Cisco Talos Blog',
    group: 'Vendor & Cloud Blogs',
    url: 'https://blog.talosintelligence.com/rss/',
    defaultCategory: 'Security',
    descriptionTH: 'ข้อมูล Threat Intelligence และการวิเคราะห์ช่องโหว่ระดับแพ็กเก็ตจากทีมวิจัย Cisco Talos',
  },
  {
    id: 'feed-rnetworking',
    name: 'r/networking',
    group: 'Community',
    url: 'https://www.reddit.com/r/networking/.rss',
    defaultCategory: 'Routing & Switching',
    descriptionTH: 'ประสบการณ์แก้ปัญหาหน้างานจริง การออกแบบ Topology และกรณีศึกษาจากวิศวกรเครือข่ายทั่วโลก',
  },
];

export const INITIAL_ARTICLES: NewsArticle[] = [
  {
    id: 'art-cisa-iosxe-2026',
    title: 'CISA Directs Immediate Hardening of Enterprise Routing Control Planes Against BGP Session Hijacking & SNMPv2 Exposure',
    sourceUrl: 'https://www.cisa.gov/cybersecurity-advisories/icsa-26-routing-control-plane',
    sourceName: 'CISA Advisories',
    publishedAt: '2026-11-26T05:30:00.000Z',
    summaryTH:
      'CISA ออกคำแนะนำด้านความมั่นคงปลอดภัยสำหรับอุปกรณ์ Core/Edge Router ในองค์กร โดยเน้นย้ำการปิดใช้งาน SNMPv1/v2c บนอินเทอร์เฟซที่เชื่อมต่อภายนอก และการเปลี่ยนผ่านจาก TCP MD5 ไปสู่ TCP-AO (RFC 5925) พร้อมเปิดใช้งาน GTSM (TTL Security) บนเซสชัน eBGP ทั้งหมดเพื่อป้องกันการโจมตีระดับ Control Plane',
    summaryEN:
      'CISA advisory recommends enforcing Control Plane Policing (CoPP), migrating eBGP sessions to TCP-AO (RFC 5925) with GTSM TTL security, and disabling legacy SNMPv2c community strings across enterprise perimeter routers.',
    eli5TH:
      'ผลกระทบหน้างานสำหรับทีม Network Ops: 1) ตรวจสอบกำหนดค่า CoPP (Control Plane Policing) บน Border Router เพื่อจำกัดอัตราแพ็กเก็ตที่พุ่งเข้า CPU 2) เปิดใช้งาน TTL Security (เช่น ebgp-multihop / ttl-security hops 1) ร่วมกับ TCP Authentication บน eBGP Peering 3) บังคับใช้ SNMPv3 authPriv และจำกัด Management ACL เฉพาะเครือข่าย Out-of-Band (OOB)',
    category: 'Security',
    difficulty: 'advanced',
    tags: ['CISA Advisory', 'BGP', 'TCP-AO', 'RFC 5925', 'CoPP', 'Control Plane'],
    quiz: [
      {
        questionTH: 'กลไก GTSM (Generalized TTL Security Mechanism - RFC 5082) ป้องกันการโจมตีเซสชัน eBGP แบบเชื่อมต่อตรง (Directly Connected) อย่างไร?',
        optionsTH: [
          'กำหนดค่า IP TTL = 255 และทิ้งแพ็กเก็ตที่มีค่า TTL ต่ำกว่าเกณฑ์ (เช่น < 254) ทำให้ผู้โจมตีที่อยู่ห่างออกไปหลาย Hop ไม่สามารถส่งแพ็กเก็ตปลอมเข้าสู่ Control Plane ได้',
          'เข้ารหัส Payload ของ BGP Update ทั้งหมดด้วย IPsec ESP',
          'บังคับให้ BGP Peer ต้องแลกเปลี่ยนใบรับรอง RPKI ROA ก่อนสร้าง TCP Session',
          'ลดค่า BGP Keepalive Timer เหลือ 1 วินาทีเพื่อตรวจจับลิงก์ขาด',
        ],
        correctIndex: 0,
        explanationTH:
          'GTSM (RFC 5082) อาศัยหลักการที่ว่าแพ็กเก็ตจาก eBGP Peer ที่เชื่อมต่อโดยตรงจะมีค่า TTL = 255 (หรือ 254) เสมอ หากผู้โจมตีส่งแพ็กเก็ตจากเครือข่ายระยะไกล ค่า TTL จะถูกลดลงตามจำนวน Hop และถูก Drop ที่ระดับฮาร์ดแวร์ก่อนถึง CPU',
      },
      {
        questionTH: 'เหตุใดมาตรฐาน TCP-AO (RFC 5925) จึงถูกแนะนำให้ใช้แทนที่ TCP MD5 (RFC 2385) บนเซสชัน BGP ระดับผู้ให้บริการและองค์กรขนาดใหญ่?',
        optionsTH: [
          'รองรับอัลกอริทึมแฮชสมัยใหม่ (เช่น HMAC-SHA-1-96 และ AES-128-CMAC) และสามารถเปลี่ยนกุญแจ (Hitless Key Rollover) โดยที่เซสชัน BGP ไม่หลุด',
          'ทำงานบน UDP พอร์ต 179 จึงใช้แบนด์วิดท์น้อยกว่า',
          'ไม่ต้องตั้งค่า Shared Secret ทั้งสองฝั่งของ BGP Peer',
          'รวมตาราง Routing Table เข้ากับ OSPF อัตโนมัติ',
        ],
        correctIndex: 0,
        explanationTH:
          'TCP-AO รองรับชุดเข้ารหัสที่แข็งแกร่งกว่า MD5 และมีแนวคิด Master Key Tuple (MKT) ที่ช่วยให้หมุนเวียนเปลี่ยนรหัสผ่านได้โดยไม่ต้องรีเซ็ต BGP Session (Zero-Downtime Key Rollover)',
      },
      {
        questionTH: 'หน้าที่หลักของ Control Plane Policing (CoPP) บนอุปกรณ์ L3 Switch และ Router คืออะไร?',
        optionsTH: [
          'ทำ QoS Rate-Limit และคัดกรองทราฟฟิกที่มุ่งหน้าเข้าสู่ Route Processor / CPU เพื่อป้องกัน CPU สูง 100% จนโปรโตคอล Routing หลุด',
          'เพิ่มความเร็วการสลับแพ็กเก็ตใน ASIC Data Plane',
          'ทำ Load Balancing ระหว่างลิงก์ WAN สองเส้น',
          'แจกจ่าย IP Address แทน DHCP Server',
        ],
        correctIndex: 0,
        explanationTH:
          'CoPP ใช้กลไก MQC (Class-map / Policy-map) จำกัดปริมาณแพ็กเก็ตที่ส่งขึ้นไปยัง Control Plane CPU (เช่น ARP, ICMP, BGP, SSH, SNMP) แยกตามระดับความสำคัญ เพื่อรักษาเสถียรภาพของ Routing Protocol',
      },
    ],
  },
  {
    id: 'art-cloudflare-bgp-rpki-2026',
    title: 'Post-Mortem: How a Regional Transit BGP Route Leak Triggered Asymmetric Latency & Why Strict RPKI ROV Saved Core Prefixes',
    sourceUrl: 'https://blog.cloudflare.com/regional-transit-bgp-route-leak-rpki-2026',
    sourceName: 'Cloudflare Blog',
    publishedAt: '2026-11-26T03:15:00.000Z',
    summaryTH:
      'Cloudflare เผยแพร่รายงานถอดบทเรียนเหตุการณ์ BGP Route Leak จากผู้ให้บริการ Transit รายหนึ่งในเอเชียที่ประกาศ Prefix ที่รับมาจาก Peer ออกไปยัง Upstream อื่นโดยไม่ได้ตั้งตัวกรอง AS-PATH และ Max-Prefix ส่งผลให้ทราฟฟิกบางส่วนเกิด Asymmetric Routing แต่เครือข่ายที่บังคับใช้ RPKI Route Origin Validation (ROV) และ ASPA สามารถคัดกรองเส้นทางผิดปกติออกได้อัตโนมัติ',
    summaryEN:
      'Technical post-mortem analyzing a regional transit provider BGP route leak, demonstrating how RPKI Route Origin Validation (ROV) combined with AS_PATH filter policies prevented widespread traffic blackholing.',
    eli5TH:
      'ผลกระทบหน้างานสำหรับทีม Network Ops: แม้ว่า RPKI ROA จะป้องกันการปลอมแปลง Origin AS (Prefix Hijack) ได้ดี แต่กรณี Route Leak ที่ Origin AS ถูกต้องแต่ AS ตรงกลางส่งต่อเส้นทางผิดทิศทาง ทีมวิศวกรต้องตั้งค่า 1) Inbound/Outbound Prefix-List และ AS-PATH Filter อย่างเคร่งครัด 2) กำหนด BGP Maximum-Prefix Limit บนทุก Peering และ 3) ใช้ BGP Roles (RFC 9234: Only-to-Customer OTC attribute) เพื่อบล็อก Route Leak',
    category: 'Outage & Incident',
    difficulty: 'advanced',
    tags: ['BGP', 'Route Leak', 'RPKI', 'RFC 9234', 'Post-Mortem', 'Peering'],
    quiz: [
      {
        questionTH: 'ข้อจำกัดสำคัญของ RPKI ROA (RFC 6811) เมื่อเกิดเหตุการณ์ BGP Route Leak ที่ไม่ได้แก้ไขหมายเลข Origin ASN คืออะไร?',
        optionsTH: [
          'RPKI ROA ตรวจสอบเฉพาะคู่ (Prefix, MaxLength, Origin ASN) เท่านั้น จึงอาจมองว่าเส้นทางที่รั่วไหลออกมายังมีสถานะ RPKI Valid หาก Origin ASN ไม่ถูกเปลี่ยน',
          'RPKI ROA ใช้งานได้เฉพาะกับ IPv4 และไม่รองรับ IPv6',
          'RPKI ROA ทำให้ตาราง MAC Address ของสวิตช์เต็ม',
          'RPKI ROA บล็อกการทำงานของ BFD ทั้งหมด',
        ],
        correctIndex: 0,
        explanationTH:
          'RPKI ROA ยืนยันเพียงว่า AS ต้นทางมีสิทธิ์ประกาศ Prefix นั้นหรือไม่ แต่ไม่ได้ตรวจสอบความถูกต้องของลำดับ AS_PATH ระหว่างทาง จึงต้องใช้ RFC 9234 (BGP Roles / OTC) หรือ ASPA ร่วมด้วยในการป้องกัน Route Leak',
      },
      {
        questionTH: 'แอตทริบิวต์ OTC (Only-to-Customer) ตามมาตรฐาน RFC 9234 ช่วยป้องกัน BGP Route Leak อย่างไร?',
        optionsTH: [
          'เมื่อส่งเส้นทางลงไปยัง Customer หรือ Peer จะประทับค่า OTC ไว้ หาก Customer หรือ Peer นำเส้นทางนั้นไปประกาศต่อให้ Transit Provider รายอื่น เราเตอร์ปลายทางจะตรวจพบและ Drop ทันที',
          'เข้ารหัส AS_PATH ด้วยกุญแจส่วนตัวขององค์กร',
          'จำกัดจำนวน Prefix สูงสุดที่รับได้ไว้ที่ 100 เส้นทางเสมอ',
          'บังคับให้ทราฟฟิกวิ่งผ่าน MPLS TE Tunnel เท่านั้น',
        ],
        correctIndex: 0,
        explanationTH:
          'RFC 9234 กำหนด BGP Role (Provider, Customer, Peer, RS) และแอตทริบิวต์ OTC เพื่อบังคับกฎ Valley-Free Routing ในระดับโปรโตคอล ป้องกันไม่ให้ลูกค้าประกาศเส้นทางของ Upstream หนึ่งทะลุไปยังอีก Upstream หนึ่ง',
      },
      {
        questionTH: 'คำสั่งป้องกันพื้นฐานใดบน BGP Neighbor ที่ช่วยป้องกันไม่ให้ Peer ประกาศตาราง Routing ทั้งโลก (Full Table) ทะลักเข้ามาจนหน่วยความจำเราเตอร์เต็ม?',
        optionsTH: [
          'neighbor <ip> maximum-prefix <limit>',
          'neighbor <ip> next-hop-self',
          'neighbor <ip> send-community both',
          'neighbor <ip> soft-reconfiguration inbound',
        ],
        correctIndex: 0,
        explanationTH:
          'การกำหนด maximum-prefix จำกัดจำนวน Prefix สูงสุดที่ยอมรับจาก BGP Peer หากเกินค่าที่กำหนด เราเตอร์จะแจ้งเตือนหรือตัดเซสชันเพื่อปกป้อง RIB/FIB Memory',
      },
    ],
  },
  {
    id: 'art-packetpushers-evpn-vxlan-2026',
    title: 'Designing Deterministic Multi-Site EVPN-VXLAN Data Center Fabrics with Border Gateways and Anycast VTEPs',
    sourceUrl: 'https://packetpushers.net/blog/multi-site-evpn-vxlan-border-gateways-2026',
    sourceName: 'Packet Pushers',
    publishedAt: '2026-11-25T19:40:00.000Z',
    summaryTH:
      'บทวิเคราะห์สถาปัตยกรรม EVPN-VXLAN Multi-Site สำหรับเชื่อมต่อ Data Center หลายแห่งโดยใช้ Border Gateway (BGW) ทำหน้าที่แยกขอบเขต Control Plane และ Data Plane ออกจากกัน ช่วยจำกัดรัศมีของ BUM Traffic (Broadcast, Unknown Unicast, Multicast) และทำให้การย้าย Workload ข้ามศูนย์ข้อมูลมี Convergence Time ในระดับมิลลิวินาที',
    summaryEN:
      'Architectural deep dive into scaling EVPN-VXLAN across multiple data center availability zones using Border Gateways (RFC 8365) to isolate failure domains and contain BUM traffic.',
    eli5TH:
      'ผลกระทบหน้างานสำหรับทีม Network Ops: แทนที่จะยืด L2 VXLAN Fabric เดียวกันข้ามสาย Dark Fiber ระหว่าง Data Center (Stretched Fabric) ซึ่งเสี่ยงต่อการเกิด Broadcast Storm ข้ามไซต์ การใช้ EVPN Multi-Site BGW จะทำ Re-origination ของ EVPN Type-2/Type-5 Routes ที่ขอบแต่ละไซต์ ทำให้แยก Underlay IGP ออกจากกันโดยสมบูรณ์',
    category: 'Cloud Networking',
    difficulty: 'advanced',
    tags: ['EVPN-VXLAN', 'Data Center', 'MP-BGP', 'RFC 8365', 'Leaf-Spine', 'Anycast Gateway'],
    quiz: [
      {
        questionTH: 'ในสถาปัตยกรรม MP-BGP EVPN (RFC 7432) เส้นทางประเภทใดทำหน้าที่โฆษณาข้อมูลคู่ MAC Address และ IP Address ของโฮสต์เพื่อช่วยทำ ARP Suppression?',
        optionsTH: [
          'EVPN Route Type-2 (MAC/IP Advertisement Route)',
          'EVPN Route Type-1 (Ethernet Auto-Discovery Route)',
          'EVPN Route Type-3 (Inclusive Multicast Ethernet Tag Route)',
          'EVPN Route Type-4 (Ethernet Segment Route)',
        ],
        correctIndex: 0,
        explanationTH:
          'EVPN Route Type-2 ใช้กระจายทั้ง MAC Address และ IP Binding ของ End Host ไปยัง Leaf VTEP ตัวอื่น ทำให้ VTEP ตอบ ARP Request แทนโฮสต์ปลายทางได้ทันที (ARP Suppression) ลดปริมาณ Broadcast ใน Fabric',
      },
      {
        questionTH: 'ข้อดีหลักของการตั้งค่า Distributed Anycast Gateway บน Leaf Switch ทุกตัวใน EVPN-VXLAN Fabric คืออะไร?',
        optionsTH: [
          'Leaf Switch ทุกตัวใช้ Default Gateway IP และ Virtual MAC เดียวกัน ทำให้ VM ที่ย้าย (vMotion) ไปยัง Rack อื่นสามารถส่งทราฟฟิกออกผ่าน Leaf ตัวใหม่ได้ทันทีโดยไม่เกิด Hairpinning',
          'ไม่จำเป็นต้องรันโปรโตคอล BGP บน Spine Switch',
          'ทำให้ขนาด MTU บน Underlay ลดลงเหลือ 1500 ไบต์',
          'ตัดความจำเป็นในการใช้ VNI (VXLAN Network Identifier)',
        ],
        correctIndex: 0,
        explanationTH:
          'Distributed Anycast Gateway ช่วยให้ First-Hop Routing เกิดขึ้นที่ Top-of-Rack Leaf Switch ทุกตัวโดยตรงด้วย IP และ MAC เดียวกัน รองรับ Host Mobility ข้าม Rack อย่างมีประสิทธิภาพ',
      },
      {
        questionTH: 'เมื่อห่อหุ้มเฟรม Ethernet ด้วย VXLAN Header มาตรฐาน ทีมวิศวกรต้องตั้งค่า MTU บนเครือข่าย Underlay (Leaf-to-Spine) อย่างน้อยเท่าใดเพื่อหลีกเลี่ยง IP Fragmentation?',
        optionsTH: [
          'อย่างน้อย 1550 ไบต์ (โดยทางปฏิบัติมักตั้งค่า Jumbo MTU ที่ 9000–9216 ไบต์)',
          '1400 ไบต์',
          '1500 ไบต์เท่าเดิมเพราะ VXLAN บีบอัดส่วนหัวอัตโนมัติ',
          '64 ไบต์',
        ],
        correctIndex: 0,
        explanationTH:
          'VXLAN เพิ่มส่วนหัว Outer Ethernet + Outer IP + Outer UDP + VXLAN Header รวมประมาณ 50 ไบต์ (หรือ 54 ไบต์หากมี 802.1Q Tag) ดังนั้น Underlay ต้องเปิด Jumbo Frame (เช่น 9100–9216 ไบต์) เสมอ',
      },
    ],
  },
  {
    id: 'art-apnic-srv6-2026',
    title: 'SRv6 uSID (Micro-SID) Deployment Lessons from Tier-1 Carrier Backbones: Removing MPLS Label Stacks at Scale',
    sourceUrl: 'https://blog.apnic.net/2026/11/24/srv6-usid-carrier-backbone-lessons',
    sourceName: 'APNIC Blog',
    publishedAt: '2026-11-24T14:20:00.000Z',
    summaryTH:
      'APNIC สรุปผลการนำเทคโนโลยี SRv6 Micro-SID (uSID - RFC 9602) ไปใช้งานจริงในโครงข่ายผู้ให้บริการระดับ Tier-1 โดยสามารถบีบอัดคำสั่ง Segment Routing หลาย Hop ลงใน IPv6 Destination Address ขนาด 128 บิตเพียงฟิลด์เดียว ลดภาระ Overhead ของ SRH (Segment Routing Header) และตัดความซับซ้อนของโปรโตคอล LDP และ RSVP-TE ออกจากระบบ',
    summaryEN:
      'Operational insights from deploying SRv6 Micro-SID (uSID) in service provider backbones, achieving low header overhead and unified IPv6 data-plane traffic engineering without legacy MPLS signaling.',
    eli5TH:
      'ผลกระทบหน้างานสำหรับทีม Network Ops: SRv6 เปลี่ยนแนวคิดจากการแปะป้าย MPLS Label ไปเป็นการใช้ IPv6 Address เป็นชุดคำสั่งเส้นทาง (Network Programming) การมาถึงของ uSID แก้ปัญหาเรื่อง Header ขนาดใหญ่โดยยุบรวมถึง 6 Micro-SIDs (ตัวละ 16 บิต) ไว้ใน IPv6 Address เดียว ทำให้อุปกรณ์ ASIC รุ่นปัจจุบันประมวลผลด้วยความเร็ว Line Rate ได้เต็มประสิทธิภาพ',
    category: 'Routing & Switching',
    difficulty: 'advanced',
    tags: ['SRv6', 'uSID', 'IPv6', 'MPLS', 'Traffic Engineering', 'IS-IS'],
    quiz: [
      {
        questionTH: 'เทคโนโลยี SRv6 uSID (Micro-SID) แก้ปัญหาคอขวดสำคัญใดของ SRv6 ยุคแรก?',
        optionsTH: [
          'ลดขนาดส่วนหัว Segment Routing Header (SRH) โดยบรรจุ Micro-SID ขนาด 16 บิตหลายตัวเรียงต่อกันภายใน IPv6 Address 128 บิตเดียว ช่วยประหยัด MTU และรองรับ ASIC รุ่นที่มีข้อจำกัดเรื่อง Header Parsing Depth',
          'ทำให้เราเตอร์ไม่ต้องใช้ตาราง IPv6 Routing Table',
          'แปลงแพ็กเก็ต IPv6 กลับเป็น IPv4 อัตโนมัติที่ทุก Hop',
          'ใช้โปรโตคอล RIPng แทน IS-IS และ OSPFv3',
        ],
        correctIndex: 0,
        explanationTH:
          'SRv6 ดั้งเดิมต้องต่อ SID ขนาด 128 บิตเรียงกันตามจำนวน Hop ใน SRH ซึ่งเพิ่ม Overhead สูงมาก แต่ uSID ใช้โครงสร้าง Locator Block + ชุดคำสั่ง 16-bit uSID หลายตัวใน 128 บิตเดียว',
      },
      {
        questionTH: 'ในสถาปัตยกรรม Segment Routing (ทั้ง SR-MPLS และ SRv6) โปรโตคอลใดถูกตัดออกไปเพราะไม่จำเป็นต้องใช้ในการแจกจ่าย Label อีกต่อไป?',
        optionsTH: [
          'LDP (Label Distribution Protocol) และ RSVP-TE',
          'BGP (Border Gateway Protocol)',
          'IS-IS และ OSPF',
          'BFD (Bidirectional Forwarding Detection)',
        ],
        correctIndex: 0,
        explanationTH:
          'Segment Routing อาศัยการโฆษณา SID ผ่านส่วนขยายของ IGP (IS-IS หรือ OSPF) และ BGP โดยตรง จึงไม่ต้องรันโปรโตคอลส่งสัญญาณแยกอย่าง LDP หรือ RSVP-TE',
      },
      {
        questionTH: 'ฟีเจอร์ TI-LFA (Topology-Independent Loop-Free Alternate) ที่ทำงานร่วมกับ Segment Routing ให้ประโยชน์ใดแก่เครือข่าย?',
        optionsTH: [
          'คำนวณเส้นทางสำรองล่วงหน้า (Pre-computed Backup Path) ที่รับประกันการกู้คืนทราฟฟิกภายในเวลาต่ำกว่า 50 มิลลิวินาทีในทุกรูปแบบ Topology โดยไม่เกิด Micro-loop',
          'เข้ารหัสทราฟฟิกบนลิงก์ใยแก้วนำแสง',
          'บีบอัดข้อมูลวิดีโอในเครือข่าย WAN',
          'แจกจ่ายเวลาความแม่นยำสูงแทน PTP',
        ],
        correctIndex: 0,
        explanationTH:
          'TI-LFA ใช้ Segment List บังคับทิศทางแพ็กเก็ตอ้อมจุดที่ลิงก์ขาดไปยัง Post-convergence Path ได้ทันทีในระดับต่ำกว่า 50ms ไม่ว่า Topology จะเป็นแบบ Ring หรือ Mesh',
      },
    ],
  },
  {
    id: 'art-netdevops-gnmi-netbox-2026',
    title: 'Replacing Legacy SNMP Polling with gNMI Streaming Telemetry & Event-Driven NetBox Source-of-Truth Pipelines',
    sourceUrl: 'https://packetpushers.net/blog/gnmi-streaming-telemetry-netbox-pipeline-2026',
    sourceName: 'Packet Pushers',
    publishedAt: '2026-11-24T09:10:00.000Z',
    summaryTH:
      'แนวทางยกระดับระบบเฝ้าระวังเครือข่ายจาก SNMP Polling ทุก 5 นาที ไปสู่โมเดล Model-Driven Streaming Telemetry ด้วยโปรโตคอล gNMI (gRPC Network Management Interface) และ OpenConfig YANG Models พร้อมเชื่อมโยงกับ NetBox ในฐานะ Single Source of Truth เพื่อตรวจจับ Configuration Drift และสั่งการแก้ไขผ่าน CI/CD Pipeline อัตโนมัติ',
    summaryEN:
      'Practical guide to migrating enterprise network monitoring from SNMP polling to gNMI streaming telemetry backed by OpenConfig YANG models and NetBox source-of-truth validation.',
    eli5TH:
      'ผลกระทบหน้างานสำหรับทีม Network Ops: SNMP แบบดึงข้อมูลทุก 5 นาทีทำให้พลาดอาการ Micro-burst และกิน CPU ของสวิตช์เมื่อดึงตาราง BGP/Interface ขนาดใหญ่ การเปลี่ยนมาใช้ gNMI แบบ ON_CHANGE และ SAMPLE (ระดับวินาที) ช่วยให้เห็นสถานะ BGP Peer หรือ Optical Transceiver DOM (ค่าแสงตก) แบบเรียลไทม์ผ่าน gRPC/TLS',
    category: 'Automation/NetDevOps',
    difficulty: 'intermediate',
    tags: ['gNMI', 'Streaming Telemetry', 'OpenConfig', 'YANG', 'NetBox', 'NetDevOps'],
    quiz: [
      {
        questionTH: 'โหมดการรับข้อมูลแบบ ON_CHANGE ในโปรโตคอล gNMI Streaming Telemetry ต่างจาก SNMP Polling อย่างไร?',
        optionsTH: [
          'อุปกรณ์เครือข่ายจะ Push ข้อมูลออกมาทันทีเฉพาะเมื่อสถานะมีการเปลี่ยนแปลง (เช่น BGP State เปลี่ยน หรือ Interface Flap) โดยไม่ต้องรอให้เซิร์ฟเวอร์วนมาถาม',
          'เซิร์ฟเวอร์ต้องส่ง UDP Packet ไปถามทุก 100 มิลลิวินาที',
          'ส่งข้อมูลเฉพาะตอนที่รีบูตอุปกรณ์เท่านั้น',
          'ใช้ไฟล์MIB แบบข้อความธรรมดาผ่านพอร์ต UDP 161',
        ],
        correctIndex: 0,
        explanationTH:
          'โหมด ON_CHANGE ใน gNMI Subscription จะสตรีมข้อมูลผ่าน gRPC ทันทีที่ค่าสถานะเปลี่ยน ช่วยลดภาระแบนด์วิดท์และตรวจจับเหตุการณ์ได้ในระดับมิลลิวินาที',
      },
      {
        questionTH: 'บทบาทของ NetBox ในสถาปัตยกรรม NetDevOps (Network Automation) คืออะไร?',
        optionsTH: [
          'ทำหน้าที่เป็น Single Source of Truth (SoT) ที่เก็บสถานะที่ควรจะเป็น (Intended State) ของ IPAM, DCIM, VLAN และ Circuit เพื่อนำไปสร้าง Configuration อัตโนมัติ',
          'ทำหน้าที่เป็น Packet Sniffer แทน Wireshark',
          'ทำหน้าที่เป็น RADIUS Server สำหรับยืนยันตัวตน 802.1X',
          'เป็นตัวจำลองเครือข่ายเสมือนแทน Containerlab',
        ],
        correctIndex: 0,
        explanationTH:
          'NetBox เก็บข้อมูล Intended State (สิ่งที่ออกแบบไว้) เพื่อให้เครื่องมืออย่าง Ansible, Nornir หรือ Terraform ดึงผ่าน REST/GraphQL API ไปสร้างและตรวจสอบคอนฟิกจริงบนอุปกรณ์',
      },
      {
        questionTH: 'โปรโตคอล gNMI ทำงานอยู่บนพื้นฐานของ Transport และรูปแบบการเข้ารหัสใด?',
        optionsTH: [
          'HTTP/2 และ gRPC พร้อมการเข้ารหัส TLS และโครงสร้างข้อมูล Protocol Buffers (Protobuf)',
          'UDP พอร์ต 161/162 โดยไม่มีการเข้ารหัส',
          'Telnet พอร์ต 23',
          'TFTP พอร์ต 69',
        ],
        correctIndex: 0,
        explanationTH:
          'gNMI พัฒนาบนเฟรมเวิร์ก gRPC ซึ่งใช้ HTTP/2 เป็น Transport รองรับ Mutual TLS (mTLS) และการบีบอัดข้อมูลความเร็วสูงด้วย Protobuf',
      },
    ],
  },
  {
    id: 'art-wifi7-mlo-6ghz-2026',
    title: 'Enterprise Wi-Fi 7 (802.11be) Field Report: Tuning Multi-Link Operation (MLO), 6GHz AFC & PoE+ Power Budgets',
    sourceUrl: 'https://www.reddit.com/r/networking/comments/wifi7_80211be_enterprise_mlo_deployment_2026',
    sourceName: 'r/networking',
    publishedAt: '2026-11-23T17:00:00.000Z',
    summaryTH:
      'สรุปประสบการณ์จริงจากวิศวกรเครือข่ายที่ติดตั้ง Access Point มาตรฐาน Wi-Fi 7 (IEEE 802.11be) ในอาคารสำนักงานขนาดใหญ่ โดยชี้ให้เห็นว่าฟีเจอร์ Multi-Link Operation (MLO) ที่เชื่อมคลื่น 5GHz และ 6GHz พร้อมกันช่วยลดค่า P99 Roaming Latency ลงกว่า 65% แต่ต้องวางแผนสวิตช์ Access Layer ให้รองรับพอร์ต 2.5G/5G mGig และงบประมาณไฟ PoE+ (802.3at) ถึง PoE++ (802.3bt)',
    summaryEN:
      'Field deployment report on enterprise Wi-Fi 7 (802.11be) covering Multi-Link Operation (MLO) roaming latency gains, 6GHz channel width planning, and 802.3bt PoE++ switching requirements.',
    eli5TH:
      'ผลกระทบหน้างานสำหรับทีม Network Ops: ก่อนอัปเกรดเป็น Wi-Fi 7 AP ต้องตรวจสอบ 3 จุดสำคัญ: 1) สวิตช์ Access รองรับ 802.3bt (PoE++ 60W) หรือไม่ เพราะ AP แบบ Tri-band 4x4 มักปิดคลื่น 6GHz หรือลด Spatial Stream หากได้ไฟแค่ 802.3af/at 2) ในสภาพแวดล้อม High-Density ควรใช้ความกว้างช่องสัญญาณ 6GHz ที่ 40MHz หรือ 80MHz แทน 320MHz เพื่อป้องกัน Co-Channel Interference และ 3) ต้องบังคับใช้ WPA3-Enterprise (802.1X) บนย่าน 6GHz ตามข้อกำหนดมาตรฐาน',
    category: 'Wireless',
    difficulty: 'intermediate',
    tags: ['Wi-Fi 7', '802.11be', 'MLO', '6GHz', 'PoE++', 'WPA3-Enterprise'],
    quiz: [
      {
        questionTH: 'ฟีเจอร์ Multi-Link Operation (MLO) ในมาตรฐาน IEEE 802.11be (Wi-Fi 7) ช่วยยกระดับคุณภาพการเชื่อมต่อไร้สายอย่างไร?',
        optionsTH: [
          'อนุญาตให้อุปกรณ์สร้างการเชื่อมต่อกับ Access Point ผ่านหลายย่านความถี่ (เช่น 5GHz และ 6GHz) พร้อมกันในเซสชันเดียว เพื่อรวมแบนด์วิดท์หรือสลับคลื่นทันทีเมื่อเกิดสัญญาณรบกวน',
          'เพิ่มกำลังส่งคลื่นวิทยุเป็น 100 วัตต์เพื่อทะลุผนังคอนกรีต',
          'ยกเลิกการใช้การยืนยันตัวตนแบบ 802.1X',
          'ใช้สาย Coaxial แทนสายแลน Cat6A',
        ],
        correctIndex: 0,
        explanationTH:
          'MLO ช่วยให้ทั้ง AP และ Client สื่อสารผ่านหลายลิงก์ความถี่พร้อมกัน (STR หรือ EMLSR) ช่วยลด Latency และทำให้การ Roaming หรือหลบสัญญาณรบกวนเกิดขึ้นโดยแพ็กเก็ตไม่หล่น',
      },
      {
        questionTH: 'มาตรฐานความปลอดภัยใดเป็นข้อบังคับขั้นต่ำเมื่อเปิดใช้งานเครือข่ายไร้สายบนย่านความถี่ 6GHz (Wi-Fi 6E และ Wi-Fi 7)?',
        optionsTH: [
          'WPA3 (เช่น WPA3-Enterprise 802.1X หรือ WPA3-SAE) และต้องเปิดใช้งาน Protected Management Frames (PMF - 802.11w)',
          'WPA2-PSK (TKIP)',
          'WEP 128-bit',
          'MAC Address Filtering เพียงอย่างเดียว',
        ],
        correctIndex: 0,
        explanationTH:
          'มาตรฐาน Wi-Fi Alliance กำหนดให้ย่าน 6GHz ต้องใช้ WPA3 หรือ OWE เท่านั้น และบังคับเปิด Management Frame Protection (802.11w) เสมอเพื่อป้องกันการโจมตีแบบ Deauthentication Spoofing',
      },
      {
        questionTH: 'ในการออกแบบคลื่น 6GHz สำหรับสำนักงานที่มีผู้ใช้งานหนาแน่น (High-Density Enterprise) เหตุใดวิศวกรจึงมักเลือกใช้ Channel Width ขนาด 40MHz หรือ 80MHz แทนที่จะเปิด 320MHz?',
        optionsTH: [
          'เพื่อให้มีจำนวนช่องสัญญาณที่ไม่ซ้อนทับกันเพียงพอสำหรับ AP ทุกตัว ลดปัญหา Co-Channel Interference (CCI) และรักษาระดับ SNR ให้เสถียร',
          'เพราะคลื่น 320MHz ไม่รองรับโปรโตคอล TCP/IP',
          'เพราะความกว้าง 40MHz ให้ความเร็วสูงสุดมากกว่า 320MHz บนเครื่องลูกข่ายเดียว',
          'เพราะสวิตช์ PoE ไม่รองรับช่องสัญญาณที่กว้างกว่า 80MHz',
        ],
        correctIndex: 0,
        explanationTH:
          'ช่องสัญญาณ 320MHz มี Noise Floor สูงกว่าถึง 6-9 dB และมีจำนวนช่องสัญญาณให้นำกลับมาใช้ซ้ำ (Channel Reuse) น้อยมาก การใช้ 40MHz/80MHz ในองค์กรจึงให้ Aggregate Throughput รวมทั้งอาคารดีกว่า',
      },
    ],
  },
  {
    id: 'art-sase-sdwan-ztna-2026',
    title: 'Migrating from Hub-and-Spoke MPLS & Hairpinned VPNs to Dual-Underlay SD-WAN and Application-Scoped ZTNA',
    sourceUrl: 'https://www.bleepingcomputer.com/news/security/enterprise-ztna-sdwan-migration-blueprint-2026/',
    sourceName: 'BleepingComputer',
    publishedAt: '2026-11-23T11:30:00.000Z',
    summaryTH:
      'แนวทางการปรับเปลี่ยนสถาปัตยกรรมเครือข่ายสาขาจาก MPLS แบบ Hub-and-Spoke และ Remote Access VPN แบบดั้งเดิม ไปสู่โครงสร้าง SD-WAN ที่ใช้ลิงก์คู่ (DIA + Broadband/5G) ร่วมกับ ZTNA (Zero Trust Network Access) ที่จำกัดสิทธิ์การเข้าถึงในระดับแอปพลิเคชัน (Micro-segmentation) แทนการแจก IP ในวงแลนภายใน ช่วยลดความเสี่ยงการแพร่กระจายของ Ransomware ข้ามสาขา',
    summaryEN:
      'Architectural blueprint for replacing legacy full-tunnel SSL-VPNs and hairpinned MPLS circuits with identity-aware ZTNA and application-SLA SD-WAN overlays.',
    eli5TH:
      'ผลกระทบหน้างานสำหรับทีม Network Ops: 1) ยกเลิกการใช้ Full-Tunnel VPN ที่เมื่อผู้ใช้ล็อกอินผ่านแล้วสามารถสแกนพอร์ตในวงแลน Data Center ได้ทั้งหมด เปลี่ยนเป็น ZTNA Connector ที่เปิดเฉพาะพอร์ตของแอปที่ได้รับอนุญาตตาม Identity + Device Posture 2) บน SD-WAN ให้ใช้ BFD และ Forward Error Correction (FEC) บนลิงก์ DIA คู่ เพื่อส่งทราฟฟิก SaaS/Voice ออกตรงโดยไม่ต้องย้อนกลับเข้า HQ',
    category: 'SD-WAN/SASE',
    difficulty: 'intermediate',
    tags: ['SD-WAN', 'SASE', 'ZTNA', 'Zero Trust', 'MPLS Migration', 'Micro-segmentation'],
    quiz: [
      {
        questionTH: 'ความแตกต่างเชิงสถาปัตยกรรมที่สำคัญที่สุดระหว่าง Remote Access VPN แบบดั้งเดิม กับ ZTNA (Zero Trust Network Access) คืออะไร?',
        optionsTH: [
          'VPN ให้สิทธิ์เข้าถึงระดับชั้นเครือข่าย (Network-level IP Access) ทำให้เสี่ยงต่อการทำ Lateral Movement ส่วน ZTNA ให้สิทธิ์เฉพาะแอปพลิเคชันที่ระบุ (Application-level Brokered Access) พร้อมตรวจสอบ Device Posture ต่อเนื่อง',
          'ZTNA ไม่มีการเข้ารหัสข้อมูลระหว่างเครื่องลูกข่ายกับเซิร์ฟเวอร์',
          'VPN ทำงานบน Layer 7 เท่านั้น ส่วน ZTNA ทำงานบน Layer 2',
          'ZTNA ต้องใช้สาย MPLS เฉพาะทางจากผู้ให้บริการเท่านั้น',
        ],
        correctIndex: 0,
        explanationTH:
          'ZTNA ยึดหลัก Never Trust, Always Verify โดยเชื่อมต่อผู้ใช้เข้ากับ Application Proxy/Broker เฉพาะบริการที่มีสิทธิ์ โดยไม่เปิดเผยโครงข่าย IP ภายในหรืออนุญาตให้สแกนเครือข่ายข้างเคียง',
      },
      {
        questionTH: 'ฟีเจอร์ FEC (Forward Error Correction) หรือ Packet Duplication ในระบบ SD-WAN มีหน้าที่ช่วยแก้ปัญหาใดบนลิงก์อินเทอร์เน็ต Broadband?',
        optionsTH: [
          'กู้คืนแพ็กเก็ตที่สูญหาย (Packet Loss) ระหว่างทางโดยใช้ข้อมูล Parity ที่ส่งควบคู่ไป ทำให้ทราฟฟิก Real-time เช่น Voice/Video ไม่กระตุกโดยไม่ต้องรอ TCP Retransmission',
          'เพิ่มขนาดตาราง BGP Routing Table ให้รองรับ 1 ล้านเส้นทาง',
          'เปลี่ยนที่อยู่ MAC Address ของเราเตอร์ทุก 5 นาที',
          'บล็อกอีเมล Phishing ในระดับ SMTP',
        ],
        correctIndex: 0,
        explanationTH:
          'FEC สร้าง Parity Packet ส่งไปพร้อมกับกลุ่มข้อมูลบนอุโมงค์ SD-WAN หากแพ็กเก็ตหล่นหายบางส่วนระหว่างทาง ปลายทางสามารถคำนวณสร้างแพ็กเก็ตเดิมกลับมาได้ทันที',
      },
      {
        questionTH: 'การทำ Direct Internet Access (DIA) ร่วมกับ Local Breakout บน SD-WAN ที่สาขาช่วยแก้ปัญหาใดของสถาปัตยกรรม MPLS Hub-and-Spoke แบบเดิม?',
        optionsTH: [
          'ลดปัญหา Tromboning / Hairpinning ที่ต้องส่งทราฟฟิก Cloud/SaaS (เช่น Microsoft 365, Google Workspace) ย้อนกลับไปออกอินเทอร์เน็ตที่สำนักงานใหญ่ ช่วยลด Latency และประหยัดแบนด์วิดท์ MPLS',
          'ทำให้ไม่ต้องติดตั้งไฟร์วอลล์หรือระบบตรวจสอบความปลอดภัยใดๆ อีก',
          'ยกเลิกการใช้งาน DNS ในระบบเครือข่ายทั้งหมด',
          'บังคับให้ทุกสาขาใช้ IP Address เดียวกันทั้งหมด',
        ],
        correctIndex: 0,
        explanationTH:
          'Local Breakout อนุญาตให้ทราฟฟิก SaaS ที่เชื่อถือได้หรือทราฟฟิกที่ผ่าน SASE Security Cloud ออกสู่อินเทอร์เน็ตจากสาขาได้โดยตรง ลดความหน่วงและลดคอขวดที่ Data Center กลาง',
      },
    ],
  },
  {
    id: 'art-talos-macsec-wan-2026',
    title: 'Cisco Talos & Optical Transport Security: Deploying Line-Rate MACsec (802.1AE) & WAN-MACsec Over Dark Fiber and Metro Ethernet',
    sourceUrl: 'https://blog.talosintelligence.com/wan-macsec-dark-fiber-encryption-2026',
    sourceName: 'Cisco Talos Blog',
    publishedAt: '2026-11-22T15:45:00.000Z',
    summaryTH:
      'รายงานเชิงเทคนิคเกี่ยวกับการป้องกันการดักฟังข้อมูลบนลิงก์ Dark Fiber และวงจร Metro Ethernet ระหว่างศูนย์ข้อมูล โดยแนะนำการใช้มาตรฐาน MACsec (IEEE 802.1AE) แบบ GCM-AES-XPN-256 ที่ทำงานในระดับ ASIC PHY ด้วยความเร็ว Line Rate (100G/400G) พร้อมโปรโตคอล MKA (MACsec Key Agreement - 802.1X-2010) โดยเพิ่มความหน่วงต่ำเพียงหลักนาโนวินาที',
    summaryEN:
      'Engineering analysis on securing inter-DC dark fiber and Metro Ethernet links using hardware-offloaded 100G/400G MACsec (IEEE 802.1AE) with Extended Packet Numbering (XPN).',
    eli5TH:
      'ผลกระทบหน้างานสำหรับทีม Network Ops: การเช่า Dark Fiber หรือ L2 Metro Ethernet ข้ามอาคารไม่ได้แปลว่าข้อมูลปลอดภัยจากการถูก Tap สายใยแก้วนำแสง การเปิดใช้งาน MACsec (GCM-AES-XPN-256) บนพอร์ต 100G/400G จะเข้ารหัสเฟรม Layer 2 ทั้งหมดที่ระดับชิปเซ็ตโดยไม่เสียแบนด์วิดท์เหมือนซอฟต์แวร์ IPsec (เสีย Overhead เพียง 32 ไบต์ต่อเฟรมสำหรับ SecTAG + ICV)',
    category: 'Security',
    difficulty: 'advanced',
    tags: ['MACsec', 'IEEE 802.1AE', 'Dark Fiber', 'Optical', 'Cryptography', 'Data Center Interconnect'],
    quiz: [
      {
        questionTH: 'เหตุใดการเชื่อมต่อความเร็วสูง 100GbE และ 400GbE บน MACsec จึงต้องระบุชุดเข้ารหัสแบบ XPN (เช่น GCM-AES-XPN-256) แทนชุดมาตรฐาน 32-bit Packet Number เดิม?',
        optionsTH: [
          'เพราะที่ความเร็ว 100G/400G ค่า Packet Number ขนาด 32 บิตจะนับครบรอบ (Wrap-around) ภายในเวลาไม่กี่วินาที จึงต้องขยายเป็น 64 บิต (XPN) เพื่อป้องกัน Replay Attack และลดความถี่ในการ Re-key',
          'เพราะ XPN ไม่ต้องใช้กุญแจเข้ารหัส',
          'เพราะ XPN ทำงานบน Layer 7 เท่านั้น',
          'เพราะ XPN ใช้เฉพาะกับเครือข่ายไร้สาย Wi-Fi',
        ],
        correctIndex: 0,
        explanationTH:
          'ที่ความเร็ว 100Gbps เฟรมขนาดเล็กสามารถทำให้เลขลำดับ 32-bit เต็มภายในเวลาไม่ถึง 30 วินาที มาตรฐาน IEEE 802.1AEbw จึงกำหนด Extended Packet Numbering (XPN) ขนาด 64 บิตสำหรับลิงก์ความเร็วสูง',
      },
      {
        questionTH: 'MACsec (IEEE 802.1AE) เพิ่มส่วนหัวและค่าตรวจสอบความถูกต้องรวมกี่ไบต์เข้าไปในเฟรม Ethernet (ซึ่งต้องนำมาคำนวณเผื่อในค่า Interface MTU)?',
        optionsTH: [
          '32 ไบต์ (16 ไบต์สำหรับ SecTAG และ 16 ไบต์สำหรับ ICV)',
          '500 ไบต์',
          '0 ไบต์ เพราะเขียนทับลงบน MAC Address ปลายทาง',
          '4 ไบต์เท่ากับ VLAN Tag',
        ],
        correctIndex: 0,
        explanationTH:
          'MACsec แทรก Security Tag (SecTAG) ขนาด 16 ไบต์หลัง Source MAC และต่อท้ายด้วย Integrity Check Value (ICV) ขนาด 16 ไบต์ รวมเป็น 32 ไบต์',
      },
      {
        questionTH: 'ข้อจำกัดของ Hop-by-Hop MACsec มาตรฐานเมื่อต้องส่งผ่านเครือข่าย L2 Service Provider (Metro Ethernet) ที่ไม่ได้รองรับโหมด WAN-MACsec / ClearTag คืออะไร?',
        optionsTH: [
          'MACsec เข้ารหัสตั้งแต่หลัง MAC Header เป็นต้นไป และใช้ EAPOL (MKA) ในการแลกกุญแจ หากสวิตช์ของผู้ให้บริการตรงกลางไม่ส่งต่อเฟรม EAPOL (L2CP Tunneling) หรือต้องการอ่าน VLAN Tag ภายนอก เซสชันจะไม่ทำงาน',
          'MACsec ทำงานได้เฉพาะบนสายทองแดงความยาวไม่เกิน 10 เมตร',
          'MACsec ไม่รองรับทราฟฟิก IPv6',
          'MACsec บังคับให้ปิดใช้งาน Spanning Tree และ LACP ทั้งหมด',
        ],
        correctIndex: 0,
        explanationTH:
          'MACsec เป็นการเข้ารหัสแบบ Hop-by-Hop (Point-to-Point) หากผ่านสวิตช์ของผู้ให้บริการ ต้องเปิด L2 Protocol Tunneling สำหรับ EAPOL หรือใช้ WAN-MACsec (วาง VLAN Tag ไว้หน้า SecTAG ในโหมด ClearTag)',
      },
    ],
  },
];

export const INITIAL_GLOSSARY: GlossaryTerm[] = [
  {
    id: 'gloss-rpki',
    term: 'Resource Public Key Infrastructure & Route Origin Validation',
    acronym: 'RPKI / ROV',
    standardRef: 'RFC 6480 / RFC 6811',
    category: 'Routing & Switching',
    definitionTH:
      'ระบบโครงสร้างพื้นฐานกุญแจสาธารณะที่ผูกสิทธิ์การถือครองทรัพยากร IP Prefix เข้ากับหมายเลข Autonomous System Number (ASN) ผ่านใบรับรอง ROA (Route Origin Authorization) เพื่อให้เราเตอร์ BGP ตรวจสอบความถูกต้องของต้นทางเส้นทางได้',
    opsImpactTH:
      'วิศวกรที่ดูแล BGP Peering ควรสร้าง ROA สำหรับทุก Prefix ขององค์กร และเปิดใช้งาน RPKI ROV บน Edge Router เพื่อ Drop เส้นทางที่มีสถานะ Invalid ป้องกันการถูก BGP Hijack',
    keywords: ['rpki', 'rov', 'roa', 'rfc 6811', 'bgp hijack'],
  },
  {
    id: 'gloss-evpn-vxlan',
    term: 'Ethernet VPN over Virtual Extensible LAN',
    acronym: 'EVPN-VXLAN',
    standardRef: 'RFC 7432 / RFC 8365',
    category: 'Cloud Networking',
    definitionTH:
      'สถาปัตยกรรมเครือข่าย Data Center สมัยใหม่ที่ใช้ MP-BGP EVPN เป็น Control Plane สำหรับเรียนรู้และกระจายข้อมูล MAC/IP Address และใช้ VXLAN (UDP Encapsulation) เป็น Data Plane บนโครงสร้าง Leaf-Spine',
    opsImpactTH:
      'ทดแทน Spanning Tree Protocol (STP) ด้วยการทำ ECMP Routing ทุกเส้นทาง รองรับ Anycast Gateway, ARP Suppression และการขยายเครือข่าย Multi-tenant สูงสุด 16 ล้าน VNI',
    keywords: ['evpn', 'vxlan', 'vtep', 'vni', 'leaf-spine', 'rfc 7432', 'rfc 8365'],
  },
  {
    id: 'gloss-srv6',
    term: 'Segment Routing over IPv6 Data Plane',
    acronym: 'SRv6 / uSID',
    standardRef: 'RFC 8986 / RFC 9602',
    category: 'Routing & Switching',
    definitionTH:
      'สถาปัตยกรรม Source Routing ที่ฝังลำดับคำสั่งเส้นทางและฟังก์ชันเครือข่าย (Network Programming) ลงในส่วนหัว IPv6 และ Segment Routing Header (SRH) โดยใช้ uSID (Micro-SID) บีบอัดหลาย Hop ลงใน 128-bit Address เดียว',
    opsImpactTH:
      'ช่วยลดความซับซ้อนของโครงข่ายผู้ให้บริการและคลาวด์โดยตัดโปรโตคอล LDP และ RSVP-TE ออก พร้อมรองรับ TI-LFA Fast Reroute (< 50ms) และ L3VPN บน IPv6 Data Plane ล้วน',
    keywords: ['srv6', 'usid', 'segment routing', 'ti-lfa', 'mpls', 'rfc 8986'],
  },
  {
    id: 'gloss-gnmi',
    term: 'gRPC Network Management Interface & Streaming Telemetry',
    acronym: 'gNMI',
    standardRef: 'OpenConfig gNMI Specification',
    category: 'Automation/NetDevOps',
    definitionTH:
      'โปรโตคอลบริหารจัดการและสตรีมข้อมูลสถานะเครือข่ายแบบเรียลไทม์บนพื้นฐาน HTTP/2 และ gRPC ที่ใช้โครงสร้างข้อมูลตามมาตรฐาน YANG Model แทนการดึงข้อมูลด้วย SNMP MIB แบบดั้งเดิม',
    opsImpactTH:
      'รองรับการส่งข้อมูลแบบ Push (SAMPLE และ ON_CHANGE) ความละเอียดระดับวินาทีหรือมิลลิวินาที ช่วยให้ทีม NOC/NetDevOps ตรวจจับอาการ Micro-burst และ BGP Flap ได้ทันทีโดยไม่กิน CPU อุปกรณ์',
    keywords: ['gnmi', 'streaming telemetry', 'openconfig', 'yang', 'grpc'],
  },
  {
    id: 'gloss-ztna',
    term: 'Zero Trust Network Access & SASE',
    acronym: 'ZTNA / SASE',
    standardRef: 'NIST SP 800-207',
    category: 'SD-WAN/SASE',
    definitionTH:
      'โมเดลการควบคุมการเข้าถึงทรัพยากรเครือข่ายที่ตรวจสอบตัวตนผู้ใช้ (Identity), สุขภาพอุปกรณ์ (Device Posture) และบริบทก่อนอนุญาตให้เชื่อมต่อเฉพาะแอปพลิเคชันที่ระบุ โดยไม่ให้สิทธิ์เข้าถึงระดับวงแลน IP',
    opsImpactTH:
      'ลดพื้นที่เสี่ยง (Attack Surface) และการเคลื่อนที่แนวราบ (Lateral Movement) ของมัลแวร์เมื่อเทียบกับ Full-Tunnel SSL/IPsec VPN แบบเดิม',
    keywords: ['ztna', 'sase', 'zero trust', 'sd-wan', 'micro-segmentation'],
  },
  {
    id: 'gloss-wifi7-mlo',
    term: 'IEEE 802.11be Multi-Link Operation',
    acronym: 'Wi-Fi 7 MLO',
    standardRef: 'IEEE 802.11be',
    category: 'Wireless',
    definitionTH:
      'กลไกในมาตรฐาน Wi-Fi 7 ที่อนุญาตให้อุปกรณ์รับ-ส่งข้อมูลผ่านหลายย่านความถี่ (เช่น 5GHz และ 6GHz) และหลายช่องสัญญาณพร้อมกันภายใต้การเชื่อมต่อชุดเดียว',
    opsImpactTH:
      'ช่วยลดค่า Latency สูงสุด (P99 Latency) และทำให้การสลับช่องสัญญาณเมื่อเกิดสัญญาณรบกวนหรือระหว่างการ Roaming มีความต่อเนื่องสูง แต่ต้องการโครงสร้างสาย Cat6A และสวิตช์ mGig PoE++ (802.3bt)',
    keywords: ['wi-fi 7', '802.11be', 'mlo', '6ghz', 'wpa3', 'poe++'],
  },
  {
    id: 'gloss-macsec',
    term: 'Media Access Control Security with Extended Packet Numbering',
    acronym: 'MACsec / XPN',
    standardRef: 'IEEE 802.1AE / 802.1AEbw',
    category: 'Security',
    definitionTH:
      'มาตรฐานการเข้ารหัสและตรวจสอบความถูกต้องของเฟรมข้อมูลในระดับ Layer 2 (Ethernet) แบบ Hop-by-Hop ด้วยอัลกอริทึม GCM-AES-128/256 ที่ประมวลผลด้วยฮาร์ดแวร์ความเร็ว Line Rate',
    opsImpactTH:
      'ใช้ปกป้องลิงก์ Dark Fiber, Data Center Interconnect (DCI) และลิงก์ระหว่างสวิตช์สำคัญจากการดักฟังทางกายภาพ โดยเพิ่ม Header Overhead เพียง 32 ไบต์ต่อเฟรม',
    keywords: ['macsec', '802.1ae', 'dark fiber', 'xpn', 'gcm-aes'],
  },
  {
    id: 'gloss-copp',
    term: 'Control Plane Policing, TCP-AO & GTSM TTL Security',
    acronym: 'CoPP / TCP-AO',
    standardRef: 'RFC 5082 / RFC 5925 / RFC 6192',
    category: 'Security',
    definitionTH:
      'กลไกจำกัดอัตราแพ็กเก็ตที่ส่งจาก Data Plane ASIC ขึ้นไปยัง Route Processor (CPU) ของเราเตอร์ ร่วมกับการยืนยันตัวตนเซสชัน BGP ด้วย TCP-AO (RFC 5925) และการตรวจสอบค่า IP TTL (GTSM) เพื่อป้องกันการโจมตีโปรโตคอล Routing',
    opsImpactTH:
      'เป็นเกราะป้องกันด่านแรกที่ทำให้เซสชัน BGP, OSPF และ IS-IS ไม่หลุดเมื่อเกิดเหตุการณ์ DDoS หรือความพยายามปลอมแปลงเซสชันจากระยะไกล',
    keywords: ['copp', 'control plane', 'gtsm', 'tcp-ao', 'rfc 5925', 'ttl security'],
  },
  {
    id: 'gloss-netbox',
    term: 'Network Source of Truth & Automated Configuration Drift Detection',
    acronym: 'NetBox SoT',
    standardRef: 'NetDevOps Architecture',
    category: 'Automation/NetDevOps',
    definitionTH:
      'ระบบฐานข้อมูลกลางสำหรับบริหารจัดการโครงสร้างพื้นฐานเครือข่าย (IPAM และ DCIM) ที่ทำหน้าที่เก็บสถานะที่ออกแบบไว้ (Intended State) เพื่อใช้เป็นต้นทางในการสร้างคอนฟิกและตรวจสอบความถูกต้องของเครือข่ายอัตโนมัติ',
    opsImpactTH:
      'เปลี่ยนการทำงานจากการแก้คอนฟิกผ่าน CLI ทีละตัว ไปเป็นการอัปเดตข้อมูลใน NetBox แล้วสั่งรัน CI/CD Pipeline เพื่อ Deploy และตรวจสอบผ่าน Webhook/API',
    keywords: ['netbox', 'source of truth', 'netdevops', 'ipam', 'dcim', 'configuration drift'],
  },
  {
    id: 'gloss-bgp-otc',
    term: 'BGP Role & Only-to-Customer Attribute for Route Leak Prevention',
    acronym: 'BGP OTC',
    standardRef: 'RFC 9234',
    category: 'Outage & Incident',
    definitionTH:
      'ส่วนขยายของโปรโตคอล BGP ที่กำหนดบทบาทของเซสชัน (Provider, Customer, Peer, Route Server) และแนบแอตทริบิวต์ OTC (Only-to-Customer) เพื่อป้องกันไม่ให้เครือข่ายปลายทางประกาศเส้นทางรั่วไหลผิดทิศทาง',
    opsImpactTH:
      'ทำงานเสริมกับ RPKI ROV เพื่อแก้ปัญหา BGP Route Leak ที่การตรวจสอบ Origin AS เพียงอย่างเดียวไม่สามารถตรวจจับได้',
    keywords: ['route leak', 'rfc 9234', 'otc', 'aspa', 'as-path'],
  },
];
