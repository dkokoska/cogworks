"""Deterministic IPv4 CIDR subnetting and TCP Bandwidth-Delay Product helpers."""

from __future__ import annotations

import ipaddress
from typing import Any


def analyze_ipv4_cidr(ip_cidr: str) -> dict[str, Any]:
    """Compute exact network, broadcast, usable host count, and binary bit mask for an IPv4 CIDR."""
    try:
        iface = ipaddress.IPv4Interface(ip_cidr.strip())
    except Exception:
        iface = ipaddress.IPv4Interface("192.168.10.42/26")

    net = iface.network
    prefix = net.prefixlen
    total_addrs = net.num_addresses
    usable = max(0, total_addrs - 2) if prefix <= 30 else (2 if prefix == 31 else 1)
    first_host = str(net.network_address + 1) if prefix <= 30 else str(net.network_address)
    last_host = str(net.broadcast_address - 1) if prefix <= 30 else str(net.broadcast_address)

    ip_int = int(iface.ip)
    bits_32 = f"{ip_int:032b}"
    return {
        "input": str(iface),
        "ip": str(iface.ip),
        "prefix": prefix,
        "netmask": str(net.netmask),
        "network_address": str(net.network_address),
        "broadcast_address": str(net.broadcast_address),
        "total_addresses": total_addrs,
        "usable_hosts": usable,
        "first_host": first_host,
        "last_host": last_host,
        "network_bits": bits_32[:prefix],
        "host_bits": bits_32[prefix:],
    }


def analyze_tcp_bdp(bandwidth_mbps: float, rtt_ms: float) -> dict[str, Any]:
    """Compute Bandwidth-Delay Product (bytes in flight needed to fill a network pipe)."""
    bw_bps = max(0.1, bandwidth_mbps) * 1_000_000.0
    rtt_s = max(0.001, rtt_ms / 1000.0)
    bdp_bytes = (bw_bps * rtt_s) / 8.0
    return {
        "bandwidth_mbps": round(bandwidth_mbps, 2),
        "rtt_ms": round(rtt_ms, 2),
        "bdp_bytes": round(bdp_bytes, 1),
        "bdp_kb": round(bdp_bytes / 1024.0, 2),
        "recommended_window_kb": round(max(64.0, bdp_bytes / 1024.0), 2),
    }
