import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { NetworkingLabAction } from "../../core/types";

export const NETWORKING_CODEX_CHAPTERS: CodexChapter<NetworkingLabAction>[] = [
  {
    id: "nw-ch-1",
    unitId: "nw1-layers",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Encapsulation, MAC Hops & End-to-End IP",
    subtitle: "How Envelopes Inside Envelopes Carry Every Web Request Globally",
    accent: "#22c55e",
    readMinutes: 5,
    hook: "A browser asks for a webpage—before a single light pulse hits fiber optic glass, your OS wraps the HTTP payload inside TCP, IP, and Ethernet envelopes step by step.",
    keyTakeaway:
      "Each layer solves one clean job: Link L2 MAC carries frames one physical hop to the next router, Network L3 IP steers packets end-to-end across continents, and L4 TCP/UDP ports select which app owns the stream.",
    labId: "nw-lab-1",
    labTitle: "Lab 1: Encapsulation & Ports",
    sections: [
      {
        id: "nw1-onion",
        heading: "1. Nested Envelopes: Link MAC vs End-to-End IP",
        body: "At every intermediate router along an internet path, the **Layer 2 MAC header** is stripped and replaced with the next physical wire's destination MAC (discovered locally via **ARP**), while **Layer 3 IP destination** remains completely intact until arrival!\n\nThink of L3 IP as the street address on the inner letter, while L2 MAC is the local delivery truck handing bags between regional sorting hubs.",
        links: [
          { label: "Inspect Protocol Stack Atlas", description: "Compare L1–L4 headers and encapsulation order", kind: "atlas", action: { tab: "atlas", atlasSection: "layers" } },
          { label: "Check Well-Known Service Ports", description: "DNS 53, SSH 22, HTTP 80, HTTPS 443", kind: "atlas", action: { tab: "atlas", atlasSection: "ports" } },
        ],
      },
    ],
  },
  {
    id: "nw-ch-2",
    unitId: "nw2-cidr",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "IPv4 Binary Addressing, CIDR Masks & NAT",
    subtitle: "Why `/26` Yields 62 Hosts and Why Homes Reuse `192.168.1.x` Safely",
    accent: "#10b981",
    readMinutes: 6,
    hook: "There are over 20 billion connected phones, laptops, and smart TVs—yet IPv4 only holds 4.3 billion total addresses. CIDR bit-slicing plus NAT kept the whole internet running cleanly.",
    keyTakeaway:
      "Every IPv4 `/P` CIDR splits 32 bits into `P` fixed network prefix bits and `32 - P` local host bits, yielding `2^(32 - P) - 2` usable machines (reserving Network all-0s and Broadcast all-1s).",
    labId: "nw-lab-2",
    labTitle: "Lab 2: Binary CIDR Subnet Slicer",
    featuredDemoId: "networking-cidr",
    featuredDemoLabel: "Slice IPv4 Bitmasks Live",
    sections: [
      {
        id: "nw2-bits",
        heading: "1. Prefix Sizing Cheat Table",
        body: "| CIDR Prefix | Host Bits (`32-P`) | Subnet Mask | Total Addresses | Usable Hosts |\n| :---: | :---: | :--- | :---: | :---: |\n| `/24` | `8` | `255.255.255.0` | `256` | **`254`** |\n| `/25` | `7` | `255.255.255.128` | `128` | **`126`** |\n| `/26` | `6` | `255.255.255.192` | `64` | **`62`** |\n| `/28` | `4` | `255.255.255.240` | `16` | **`14`** |\n| `/30` | `2` | `255.255.255.252` | `4` | **`2`** (Router links) |",
        callout: {
          kind: "rule",
          title: "Private RFC1918 + Router NAT",
          body: "Home LANs share `192.168.0.0/16` or `10.0.0.0/8` locally; border routers perform Network Address Translation (NAT) mapping private `(IP, port)` sockets onto one public WAN address.",
        },
        links: [
          { label: "Slice Binary CIDR Masks Live", description: "Flip `/16` to `/30` bits & highlight Network/Host halves", kind: "sandbox", action: { tab: "subnet-lab" } },
          { label: "Open Guided Lab 2", description: "Carve `/24` into `/26` blocks and `/30` links", kind: "lab", action: { tab: "labs", labId: "nw-lab-2" } },
        ],
      },
    ],
  },
  {
    id: "nw-ch-3",
    unitId: "nw3-routing",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Routing Tables, BGP & Longest-Prefix Match",
    subtitle: "Why Specific `/24` Rules Always Override Broad `/16` or `0.0.0.0/0`",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "Suppose a router carries routes for `0.0.0.0/0`, `10.42.0.0/16`, AND `10.42.8.0/24`. When a packet for `10.42.8.15` arrives, how does it pick cleanly in nanoseconds?",
    keyTakeaway:
      "Routers NEVER simply take the first table row they see—they evaluate bit masks and select the single Longest-Prefix Match (`/28 > /24 > /16 > /0`), while decrementing TTL to crush loops.",
    labId: "nw-lab-3",
    labTitle: "Lab 3: Longest-Prefix Routing",
    sections: [
      {
        id: "nw3-lpm",
        heading: "1. Longest-Prefix Match Beats Row Order Every Time",
        body: "Specificity always wins: matching 24 leading bits (`10.42.8.0/24`) beats matching 16 (`10.42.0.0/16`), which beats the `0.0.0.0/0` default gateway matching zero bits!\n\nAnd if a looping route ever bounces traffic endlessly, every router decrements **TTL** by `1` until reaching `0` -> packet dropped + ICMP Time Exceeded.",
        links: [
          { label: "Test Longest-Prefix Match Live", description: "Probe any IP against overlapping subnet routes", kind: "sandbox", action: { tab: "subnet-lab" } },
        ],
      },
    ],
  },
  {
    id: "nw-ch-4",
    unitId: "nw4-tcp",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "TCP Handshakes & AIMD Congestion Control",
    subtitle: "Why Packet Drops Cut Throughput in Half — And Why Games Prefer UDP",
    accent: "#3b82f6",
    readMinutes: 6,
    hook: "How do ten million streaming laptops and API servers share one trans-Atlantic cable cleanly without a central traffic cop? TCP's AIMD sawtooth controller.",
    keyTakeaway:
      "TCP opens with a 3-way `SYN -> SYN-ACK -> ACK` handshake (`+1 RTT`), guarantees in-order reliable streams, and scales speed with Additive Increase (`+1/RTT`) + Multiplicative Decrease (`×0.5` on loss).",
    labId: "nw-lab-4",
    labTitle: "Lab 4: TCP Handshake & AIMD",
    featuredDemoId: "networking-tcp",
    featuredDemoLabel: "Drop Packets & Watch cwnd Halve",
    sections: [
      {
        id: "nw4-aimd",
        heading: "1. Gentle Climb, Instant Half-Cut (Sawtooth Physics)",
        body: "TCP adds congestion window `cwnd` slowly (`+1 MSS` per round-trip ACK sweep) until a link buffer drops a packet—then **immediately slashes `cwnd` by `50%`** (`×0.5`) so congested queues drain cleanly.\n\n**Bandwidth-Delay Product Trap:** On fast long links (`100 Mbps`, `100 ms RTT`), `BDP = 1.25 MB` sits in flight. Repeated packet loss + high RTT prevents `cwnd` from staying big enough to saturate the wire!",
        links: [
          { label: "Run Live TCP Ladder & Drop Simulator", description: "Trigger packet drops & watch AIMD sawtooth respond", kind: "sandbox", action: { tab: "handshake-lab" } },
          { label: "Open Guided Lab 4", description: "Contrast fresh SYN setup vs congestion halving", kind: "lab", action: { tab: "labs", labId: "nw-lab-4" } },
        ],
      },
    ],
  },
  {
    id: "nw-ch-5",
    unitId: "nw5-dns",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "DNS Recursive Hierarchy & TTL Caching",
    subtitle: "Walking Root `.` → `.com` TLD → Authoritative Without Global Bottlenecks",
    accent: "#f59e0b",
    readMinutes: 5,
    hook: "No single computer on Earth stores every domain name simultaneously—yet typing any random site resolves worldwide in milliseconds thanks to hierarchical delegation and caching.",
    keyTakeaway:
      "On cold cache miss, Recursive Resolvers step top-down `Root (.) -> TLD (.com/.org) -> Authoritative`, then cache the returned IP for `TTL` seconds so repeat lookups finish in <1ms.",
    labId: "nw-lab-5",
    labTitle: "Lab 5: Trace Recursive DNS",
    featuredDemoId: "networking-dns",
    featuredDemoLabel: "Trace Cold vs Cached DNS",
    sections: [
      {
        id: "nw5-ttl",
        heading: "1. Cold 4-Hop Walk vs Instant Cache Hit",
        body: "Domains store **`A`** (IPv4), **`AAAA`** (IPv6), **`CNAME`** (domain alias), and **`MX`** (mail exchange). Always lower record **`TTL`** (`86400s -> 60s`) 24 hours *before* migrating servers so remote ISP resolvers flush stale IPs cleanly!",
        links: [
          { label: "Trace Cold vs Cached DNS Live", description: "Animate Root -> TLD -> Auth hops & instant Cache Hits", kind: "sandbox", action: { tab: "dns-lab" } },
        ],
      },
    ],
  },
  {
    id: "nw-ch-6",
    unitId: "nw6-http",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "TLS 1.3, HTTP/2 Multiplexing & QUIC (HTTP/3)",
    subtitle: "Eliminating Round Trips & Head-of-Line Request Stalls",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Opening an encrypted site used to require 1 RTT for DNS, 1 RTT for TCP SYN, and 2 RTTs for TLS before page bytes even moved. Modern TLS 1.3, HTTP/2, and QUIC slash that wait radically.",
    keyTakeaway:
      "HTTP/2 interleaves tagged asset frames concurrently over one socket (fixing app Head-of-Line blocking), while HTTP/3 QUIC runs over UDP with built-in TLS 1.3 so single packet loss never stalls sibling streams.",
    labId: "nw-lab-6",
    labTitle: "Lab 6: Cure HoL Blocking Live",
    sections: [
      {
        id: "nw6-streams",
        heading: "1. Serial HTTP/1.1 vs Interleaved HTTP/2 & QUIC",
        body: "| Protocol | Application Stalls | Transport Loss Stalls | Encryption Setup |\n| :--- | :--- | :--- | :--- |\n| **HTTP/1.1** | Stalled per connection (App HoL) | Stalled | TCP + TLS (2–3 RTT) |\n| **HTTP/2** | **Cured** (Multiplexed stream frames) | 1 dropped TCP packet freezes all streams | TCP + TLS 1.3 (2 RTT) |\n| **HTTP/3 (QUIC)** | **Cured** | **Cured** (Per-stream UDP recovery) | Integrated **1-RTT** (0-RTT resume) |",
        links: [
          { label: "Compare HTTP/1.1 vs HTTP/2 Streams", description: "See urgent CSS finish ahead of slow JSON live", kind: "sandbox", action: { tab: "dns-lab" } },
          { label: "Finish Networking SRS Cards", description: "Lock TCP, DNS, CIDR, and HTTP/3 fluency", kind: "refresh", action: { tab: "drills", unitId: "nw6-http" } },
        ],
      },
    ],
  },
];
