window.REVIEW_GUIDES = {
  1: {
    title: "Basic Device Configuration",
    goal: "Bring a Cisco switch or router online safely, then confirm that its management and network interfaces work.",
    flow: ["Power on", "POST", "Boot loader", "IOS", "Startup configuration"],
    concepts: [
      ["Know the CLI modes", "User EXEC (>) is for basic checks. Privileged EXEC (#) enables monitoring and maintenance. Global configuration (config)# changes the device; interface configuration changes one port."],
      ["Understand startup", "A switch tests hardware with POST, starts the boot loader, initializes the CPU and flash, then loads IOS. IOS applies the saved startup configuration."],
      ["Separate saved and active settings", "The running configuration is active in RAM. The startup configuration is loaded at boot. Save intentional changes with copy running-config startup-config."],
      ["Secure management access", "Use a hostname, encrypted passwords, a local username, and SSH for remote CLI access. Configure a domain name and RSA keys before enabling SSH on VTY lines."],
      ["Check interface state", "An interface needs a valid address where applicable and must be enabled. A down/down link often points to a physical or far-end issue; administratively down means it is shut."],
      ["Use loopbacks for stable logical endpoints", "A loopback is a virtual router interface. It is not tied to a physical port and stays up while the router operates." ]
    ],
    commands: ["show running-config", "show startup-config", "copy running-config startup-config", "show ip interface brief", "show interfaces", "hostname SW1", "enable secret <password>", "username admin secret <password>", "ip domain-name example.local", "crypto key generate rsa", "transport input ssh"],
    remember: ["POST happens before the boot loader runs.", "SSH protects remote CLI sessions; Telnet does not encrypt them.", "A configured address does not bring an interface up by itself: check shutdown state and cabling."],
    checks: [["Which configuration is lost after a reboot if you have not saved it?", "The running configuration."], ["What does an administratively down interface indicate?", "The interface is disabled with a shutdown command."], ["What is a loopback interface?", "A logical interface inside the router, not a physical port."]]
  },
  2: {
    title: "Switching Concepts",
    goal: "Explain how a Layer 2 switch learns MAC addresses and forwards Ethernet frames within a LAN.",
    flow: ["Receive frame", "Learn source MAC", "Look up destination", "Forward, flood, or filter"],
    concepts: [
      ["Learn from the source", "A switch records the frame's source MAC address and receiving port in its MAC address table, associated with the VLAN."],
      ["Known destination", "If the destination MAC is in the table, the switch forwards the frame only out the matching port, except it does not send it back out the incoming port."],
      ["Unknown unicast and broadcast", "If the destination is unknown, or the frame is a broadcast, the switch floods it out eligible ports in the same VLAN, excluding the incoming port."],
      ["Separate collision domains", "Each switch port is its own collision domain. A Layer 2 switch does not separate broadcast domains; VLANs or Layer 3 interfaces do that."],
      ["Store-and-forward vs cut-through", "Store-and-forward receives and checks the complete frame, including FCS, before sending it. Cut-through begins forwarding sooner but may pass a damaged frame."],
      ["Duplex matters", "Full duplex sends and receives at once without collisions. A duplex mismatch can cause poor performance and late collisions on the half-duplex side."]
    ],
    commands: ["show mac address-table", "show interfaces", "show interfaces status", "show controllers ethernet-controller <interface> phy"],
    remember: ["A switch learns the source MAC, then looks up the destination MAC.", "Unknown unicast is flooded only within its VLAN.", "Adding an ordinary Layer 2 switch adds ports, not a new broadcast domain."],
    checks: [["Which address does a switch learn from an incoming frame?", "The source MAC address."], ["What happens to an unknown unicast frame?", "It is flooded within the VLAN, excluding the incoming port."], ["Does a Layer 2 switch stop broadcasts by itself?", "No. VLANs define separate broadcast domains."]]
  },
  3: {
    title: "VLANs",
    goal: "Use VLANs to group devices logically and understand how VLAN membership travels across switch links.",
    flow: ["Access port", "VLAN membership", "Trunk carries VLANs", "802.1Q tag identifies VLAN"],
    concepts: [
      ["VLANs segment a switched LAN", "Each VLAN is its own Layer 2 broadcast domain. Devices in different VLANs need a Layer 3 device to communicate."],
      ["Common VLAN roles", "The default VLAN is VLAN 1 on many switches. A data VLAN carries user traffic; a voice VLAN supports IP phones; a management VLAN carries device management; a native VLAN carries untagged trunk traffic."],
      ["Access ports", "An access port belongs to one data VLAN. A voice VLAN can also be configured for an attached phone."],
      ["Trunks", "An 802.1Q trunk transports traffic for multiple VLANs between network devices. Frames are tagged so the receiving switch can identify the VLAN."],
      ["Native VLAN", "On an 802.1Q trunk, native VLAN traffic is sent untagged by default. Native VLAN settings must agree at both ends."],
      ["DTP and allowed VLANs", "DTP can negotiate trunking on some Cisco links. Set the intended mode explicitly when appropriate, and limit a trunk to VLANs it needs to carry."]
    ],
    commands: ["show vlan brief", "show interfaces trunk", "vlan 20", "name SALES", "switchport mode access", "switchport access vlan 20", "switchport mode trunk", "switchport trunk allowed vlan 10,20", "switchport trunk native vlan 99", "switchport nonegotiate"],
    remember: ["A trunk does not belong to one access VLAN; it carries multiple VLANs.", "Trunk interfaces may not appear in show vlan brief because they are not access ports assigned to a single VLAN.", "A native VLAN mismatch can cause warnings and unexpected traffic handling."],
    checks: [["What separates the broadcast domains on a switch?", "VLANs."], ["What does an 802.1Q tag identify?", "The VLAN associated with the frame."], ["Which VLAN's frames are untagged on a trunk by default?", "The native VLAN."]]
  },
  4: {
    title: "Inter-VLAN Routing",
    goal: "Connect devices in different VLANs through a Layer 3 function while keeping each VLAN's subnet distinct.",
    flow: ["Host sends to gateway", "Layer 3 routes packet", "New Layer 2 frame", "Destination VLAN"],
    concepts: [
      ["Why routing is needed", "A host sees a destination outside its own IP subnet and sends the packet to its default gateway. A Layer 2 switch alone cannot route between VLANs."],
      ["Legacy inter-VLAN routing", "A router uses one physical interface per VLAN. It works, but consumes router ports and does not scale well."],
      ["Router-on-a-stick", "One router interface connects to a switch trunk. Router subinterfaces use 802.1Q encapsulation and an IP address for each VLAN subnet."],
      ["Layer 3 switch with SVIs", "A multilayer switch can route between VLANs using one switched virtual interface (SVI) per VLAN and IP routing enabled."],
      ["Trace the packet", "The host sends an Ethernet frame to the gateway MAC. The router removes the incoming Layer 2 header, routes the IP packet, then builds a new Layer 2 frame for the outgoing VLAN."],
      ["Check both sides", "Verify VLAN membership, trunk status and allowed VLANs, subinterface or SVI status, IP addressing, and the host's default gateway."]
    ],
    commands: ["interface g0/0/1.20", "encapsulation dot1Q 20", "ip address 192.168.20.1 255.255.255.0", "interface vlan 20", "ip routing", "show ip route", "show ip interface brief", "show interfaces trunk"],
    remember: ["Router-on-a-stick requires a trunk to the router and a subinterface for each routed VLAN.", "An SVI is a logical Layer 3 interface for a VLAN.", "Each VLAN subnet should use its own gateway address."],
    checks: [["A host needs to reach another subnet. Where does it send the frame first?", "To the MAC address of its default gateway."], ["What does encapsulation dot1Q 20 specify?", "That the subinterface handles VLAN 20 traffic."], ["Can a Layer 2 access port route between VLANs?", "No. Inter-VLAN routing requires a router or multilayer switch."]]
  },
  5: {
    title: "Spanning Tree Protocol",
    goal: "Understand how STP prevents Layer 2 loops while keeping redundant links available as backups.",
    flow: ["Elect root bridge", "Choose root ports", "Choose designated ports", "Block redundant paths"],
    concepts: [
      ["Loops create storms", "Redundant Layer 2 paths can circulate broadcasts and unknown unicasts indefinitely, multiply frames, and destabilize MAC learning."],
      ["Elect the root", "The switch with the lowest Bridge ID becomes root. Bridge ID compares priority (including the extended system ID) and then MAC address; lower wins."],
      ["Choose port roles", "Each non-root switch selects a root port with the best path to the root. Each segment has a designated forwarding port. Redundant paths may be alternate and non-forwarding."],
      ["Compare paths", "STP uses path cost to select the best route. Ties are resolved with further bridge and port identifiers."],
      ["Convergence and edge ports", "Classic STP can take time to converge. Rapid PVST+ converges faster. PortFast is for host-facing ports and should not be used on switch-to-switch links."],
      ["Protect the topology", "BPDU Guard can disable an edge port that unexpectedly receives a BPDU, helping prevent an unauthorized switch from joining."]
    ],
    commands: ["show spanning-tree", "show spanning-tree vlan 10", "spanning-tree mode rapid-pvst", "spanning-tree vlan 10 root primary", "spanning-tree portfast", "spanning-tree bpduguard enable"],
    remember: ["Lowest Bridge ID wins the root election.", "Root ports and designated ports forward; redundant alternate ports do not forward user traffic.", "PortFast is for edge/host ports, not inter-switch links."],
    checks: [["What is STP trying to prevent?", "Layer 2 switching loops."], ["Which switch becomes root?", "The switch with the lowest Bridge ID."], ["Should PortFast be enabled on a switch-to-switch link?", "No; it is intended for edge ports connected to end devices."]]
  },
  6: {
    title: "EtherChannel",
    goal: "Bundle compatible physical Ethernet links into one logical link for added capacity and link resilience.",
    flow: ["Match member links", "Negotiate or force bundle", "One logical port-channel", "Load-share flows"],
    concepts: [
      ["One logical link", "EtherChannel groups multiple physical links and presents them to STP as one logical connection, reducing the chance that STP blocks each parallel link separately."],
      ["Member settings must agree", "Links should match speed, duplex, access/trunk mode, access VLAN, native VLAN, and allowed VLAN list. A mismatch can prevent bundling."],
      ["Negotiation modes", "LACP uses active/passive: active initiates, passive responds. PAgP uses desirable/auto. On mode forces a channel without negotiation."],
      ["Load balancing", "Traffic is distributed using a configured hash such as source/destination MAC or IP. A single conversation typically stays on one member link to avoid reordering."],
      ["Resilience", "If a member fails, the port-channel can continue over remaining operational links, with less aggregate capacity." ]
    ],
    commands: ["channel-group 1 mode active", "interface port-channel 1", "show etherchannel summary", "show interfaces port-channel 1", "show etherchannel load-balance"],
    remember: ["LACP active/ passive; PAgP desirable/auto; on has no negotiation.", "The member ports need compatible Layer 2 settings.", "EtherChannel spreads flows; it does not normally split one flow over all links."],
    checks: [["Which LACP mode initiates negotiation?", "Active."], ["What does STP see when a channel forms correctly?", "One logical port-channel link."], ["Why might an EtherChannel fail to form?", "Member link settings or negotiation modes are incompatible."]]
  },
  7: {
    title: "DHCPv4",
    goal: "Review how clients lease IPv4 settings and how routers can provide or relay DHCP service.",
    flow: ["Discover", "Offer", "Request", "Acknowledge"],
    concepts: [
      ["DORA obtains a lease", "A new client broadcasts DHCPDISCOVER. A server offers settings, the client requests one offer, and the server acknowledges the lease."],
      ["Lease details", "A lease includes an address and can include subnet mask, default gateway, DNS server, and lease duration. The client renews before expiration."],
      ["Server pools", "A DHCP pool defines the network and options to offer. Exclude statically assigned addresses to avoid conflicts."],
      ["Relay across subnets", "Routers do not forward local broadcasts by default. Configure ip helper-address on the client-facing interface to relay DHCP requests to a remote server."],
      ["Detect client behavior", "A client without a valid lease may use an IPv4 link-local address in 169.254.0.0/16. Check the pool, relay, path, and interface when that appears." ]
    ],
    commands: ["ip dhcp excluded-address 192.168.10.1 192.168.10.20", "ip dhcp pool STAFF", "network 192.168.10.0 255.255.255.0", "default-router 192.168.10.1", "dns-server 192.168.10.53", "ip helper-address 192.168.1.10", "show ip dhcp binding", "show ip dhcp pool"],
    remember: ["DORA: Discover, Offer, Request, Acknowledge.", "ip helper-address is configured on the interface receiving client broadcasts.", "The default gateway given to clients should be reachable in their own subnet."],
    checks: [["Which two messages does a new client send during DORA?", "DHCPDISCOVER and DHCPREQUEST."], ["Why use a DHCP relay?", "To forward client requests across a router to a remote DHCP server."], ["What does a 169.254.x.x address suggest?", "The client did not obtain a normal DHCP lease."]]
  },
  8: {
    title: "SLAAC and DHCPv6",
    goal: "Compare IPv6 address assignment methods and identify what Router Advertisements tell a host to do.",
    flow: ["RS / RA", "Learn prefix and flags", "SLAAC, DHCPv6, or both", "Check address and gateway"],
    concepts: [
      ["Router Advertisements", "A router sends RAs containing the IPv6 prefix, prefix length, and flags that guide host address configuration. Hosts can send Router Solicitations to prompt an RA."],
      ["SLAAC", "A host builds its own global address from the advertised prefix and an interface identifier. The identifier can be generated using EUI-64 or a privacy method."],
      ["M and O flags", "O=1 indicates other configuration information is available from DHCPv6. M=1 indicates managed address assignment through stateful DHCPv6. Interpret the flags together with the RA and host behavior."],
      ["Stateless vs stateful DHCPv6", "Stateless DHCPv6 supplies options such as DNS while the host uses SLAAC for its address. Stateful DHCPv6 assigns the address and other settings."],
      ["IPv6 default gateway", "Hosts learn the default router from Router Advertisements; DHCPv6 does not provide the default gateway in the same way DHCPv4 does."],
      ["Relay when needed", "A DHCPv6 relay forwards client messages to a server on another link when the server is not on the local network." ]
    ],
    commands: ["ipv6 unicast-routing", "ipv6 address 2001:db8:10::1/64", "ipv6 nd other-config-flag", "ipv6 nd managed-config-flag", "ipv6 dhcp pool STAFF", "address prefix 2001:db8:10::/64", "dns-server 2001:db8::53", "show ipv6 interface", "show ipv6 dhcp pool"],
    remember: ["SLAAC uses the RA prefix; the host creates its own interface ID.", "The RA is how hosts discover routers and default gateway information.", "DHCPv6 does not replace the RA's role in advertising the default router."],
    checks: [["What does the M flag tell a host?", "Use managed/stateful DHCPv6 for address configuration."], ["What does the O flag indicate?", "Other configuration information is available from DHCPv6."], ["How does an IPv6 host learn its default router?", "From a Router Advertisement."]]
  },
  9: {
    title: "First Hop Redundancy Protocols",
    goal: "Understand how multiple routers can provide one resilient default gateway for hosts.",
    flow: ["Hosts use virtual gateway", "Active router forwards", "Standby monitors", "Failover takes over"],
    concepts: [
      ["The default-gateway problem", "Hosts normally have one configured default gateway. If that router fails, they can lose off-subnet connectivity even when another router is available."],
      ["Virtual router identity", "An FHRP group presents a virtual IP and virtual MAC address. Hosts use the virtual IP as their gateway rather than depending on one physical router."],
      ["HSRP roles", "An active router forwards traffic; a standby router monitors and can take over. Priority influences election, and preempt lets a higher-priority router reclaim the active role when it returns."],
      ["Protocol families", "HSRP is Cisco-developed; VRRP is an open standard; GLBP can provide gateway redundancy with load sharing. Check which protocol the environment requires."],
      ["Failover", "When the active router or its tracked path fails, a standby assumes the virtual gateway role. Hosts continue to use the same virtual address." ]
    ],
    commands: ["standby 1 ip 192.168.10.1", "standby 1 priority 110", "standby 1 preempt", "standby 1 track g0/1", "show standby", "show standby brief"],
    remember: ["Hosts point to the virtual IP, not an individual router's physical interface address.", "HSRP priority helps elect active; preempt controls reclaiming active after recovery.", "FHRP protects the first hop; it does not replace routing protocols or fix every upstream failure."],
    checks: [["What gateway address do clients use with HSRP?", "The group's virtual IP address."], ["What does the active HSRP router do?", "It forwards traffic for the virtual router."], ["What does preempt allow?", "A higher-priority router to resume the active role after it returns."]]
  },
  10: {
    title: "LAN Security Concepts",
    goal: "Connect common LAN threats to the access-control and authentication measures that reduce risk.",
    flow: ["Identify user/device", "Authenticate", "Authorize access", "Record activity"],
    concepts: [
      ["Layered defense", "Protect endpoints, identity, network access, and management. Physical controls, patching, endpoint protection, segmentation, and monitoring work together."],
      ["AAA", "Authentication verifies identity; authorization determines permitted actions; accounting records activity for auditing."],
      ["802.1X", "Port-based network access control uses a supplicant, an authenticator (usually a switch or AP), and an authentication server such as RADIUS."],
      ["RADIUS and TACACS+", "Both centralize authentication. RADIUS commonly carries user authentication and authorization; TACACS+ is Cisco-developed and separates AAA functions, often for device administration."],
      ["Threat thinking", "Consider rogue devices, credential theft, denial of service, and unauthorized access. Restrict access to the minimum required and review logs." ]
    ],
    commands: ["aaa new-model", "radius server RAD1", "show aaa servers", "show authentication sessions", "show port-security interface <interface>"],
    remember: ["AAA means authentication, authorization, accounting—in that order.", "802.1X is port-based access control, not wireless encryption by itself.", "RADIUS is often the centralized authentication server used by 802.1X."],
    checks: [["Which AAA function decides what a user may do?", "Authorization."], ["What are the three 802.1X roles?", "Supplicant, authenticator, and authentication server."], ["What does accounting provide?", "A record of user or device activity for auditing."]]
  },
  11: {
    title: "Switch Security Configuration",
    goal: "Harden access-layer switch ports against unauthorized devices and common Layer 2 attacks.",
    flow: ["Limit access ports", "Enforce MAC policy", "Detect violations", "Disable or restrict"],
    concepts: [
      ["Port security", "Limit which source MAC addresses may use an access port. Addresses can be configured statically, learned dynamically, or learned as sticky entries."],
      ["Violation modes", "Shutdown places the port into an error-disabled state; restrict drops unauthorized traffic and records/counts violations; protect drops unauthorized traffic quietly."],
      ["Unused ports", "Administratively shut unused ports and place them in an unused VLAN. Document intended access/trunk roles."],
      ["VLAN attack reduction", "Disable unwanted trunk negotiation, set access mode on user ports, restrict allowed VLANs, and use a deliberate native VLAN configuration."],
      ["Additional safeguards", "DHCP snooping can build a binding table and block rogue DHCP server messages on untrusted ports. Dynamic ARP Inspection can validate ARP against trusted bindings."],
      ["Verification", "Check port-security status, violation counters, VLAN membership, trunk state, and whether a port became error-disabled." ]
    ],
    commands: ["switchport mode access", "switchport port-security", "switchport port-security maximum 2", "switchport port-security mac-address sticky", "switchport port-security violation restrict", "shutdown", "show port-security", "show port-security interface g0/1", "show interfaces status"],
    remember: ["Sticky MAC addresses are learned and added to the running configuration; save them if they should persist.", "Protect and restrict drop unauthorized frames; shutdown also disables the port.", "Do not trust every switch port: DHCP server-facing ports may be trusted, normal client ports usually are not."],
    checks: [["Which violation mode error-disables a port?", "Shutdown."], ["Why disable DTP on an access port?", "To prevent unwanted trunk negotiation."], ["What is a trusted DHCP snooping port?", "A port allowed to receive DHCP server messages, typically toward a legitimate server."]]
  },
  12: {
    title: "WLAN Concepts",
    goal: "Recognize wireless LAN components, standards, operation, and the design choices that affect coverage and security.",
    flow: ["Wireless client", "Access point", "Distribution system", "Wired LAN / services"],
    concepts: [
      ["Infrastructure WLAN", "Wireless clients associate to an access point, which connects them to the wired network. In ad hoc mode, clients communicate directly without an AP."],
      ["Bands and standards", "2.4 GHz offers broader reach but more interference; 5 GHz provides more channels and often less congestion. 802.11 generations differ in bands, channel widths, and throughput."],
      ["Channels", "In 2.4 GHz, channels 1, 6, and 11 are the common non-overlapping set in many regions. Plan channel reuse to reduce co-channel and adjacent-channel interference."],
      ["CAPWAP and controllers", "A lightweight AP can use CAPWAP to communicate with a wireless LAN controller, which centralizes configuration and management."],
      ["Roaming and SSIDs", "An SSID identifies the WLAN users see. Multiple APs can advertise the same WLAN to support roaming, while the network handles client movement."],
      ["Security", "Prefer modern WPA2/WPA3 protection and strong authentication. Open networks expose traffic; legacy WEP is insecure. Disable unused services and secure management." ]
    ],
    commands: ["show wireless summary", "show ap summary", "show wlan summary", "show interfaces dot11Radio 0", "show controllers dot11Radio 0"],
    remember: ["2.4 GHz typically reaches farther but is more crowded; 5 GHz usually has more channel choices.", "CAPWAP connects lightweight APs to a WLC.", "The SSID is a WLAN name, not a security protocol."],
    checks: [["Which 2.4 GHz channels are commonly non-overlapping?", "1, 6, and 11."], ["What does an AP do in infrastructure mode?", "It connects wireless clients to the WLAN and wired network."], ["What is CAPWAP used for?", "Communication between lightweight APs and a WLC."]]
  },
  13: {
    title: "WLAN Configuration",
    goal: "Follow a repeatable setup path for a wireless router or controller-managed WLAN.",
    flow: ["Plan SSID and VLAN", "Set security", "Configure AP/WLC", "Join client", "Verify"],
    concepts: [
      ["Plan first", "Choose the SSID, VLAN/subnet, addressing, authentication method, encryption, and intended coverage before changing the controller or router."],
      ["Small-office wireless router", "Set secure administrator credentials, configure WAN/LAN settings, create the SSID, select a protected security mode, and use a strong passphrase."],
      ["Controller workflow", "Confirm controller reachability, AP join, WLAN profile, security policy, VLAN/interface mapping, and that the WLAN is enabled and advertised."],
      ["Enterprise authentication", "WPA2/WPA3-Enterprise commonly uses 802.1X with a RADIUS server. Verify the shared settings, user credentials/certificates, and server reachability."],
      ["Client-side checks", "Confirm the client sees the right SSID, uses the matching security settings, receives an address in the correct subnet, and can reach its gateway and services."],
      ["Troubleshoot in layers", "Check radio and channel, SSID broadcast, authentication, VLAN mapping, DHCP, gateway, and upstream connectivity in sequence." ]
    ],
    commands: ["show wlan summary", "show wlan id <id>", "show ap summary", "show wireless client summary", "show interface summary", "show running-config"],
    remember: ["A client can authenticate successfully but still fail if its VLAN or DHCP path is wrong.", "The WLAN security method and client profile must agree.", "Test association, address assignment, gateway reachability, and application access separately."],
    checks: [["A client joins Wi-Fi but gets no address. What should you check next?", "The WLAN-to-VLAN mapping, DHCP service/relay, and client VLAN path."], ["What server commonly supports 802.1X enterprise WLANs?", "A RADIUS server."], ["Why test the gateway after association?", "It confirms the client has usable Layer 3 connectivity on the WLAN subnet."]]
  },
  14: {
    title: "Routing Concepts",
    goal: "Read a routing table and predict how a router selects an outgoing path for an IP packet.",
    flow: ["Match destination prefix", "Longest prefix wins", "Compare route source", "Resolve next hop", "Forward"],
    concepts: [
      ["Routing table sources", "A router can learn connected, static, and dynamically learned routes. The source code and administrative distance help identify and prefer routes from different sources."],
      ["Longest-prefix match", "Among routes that match a destination, the most specific prefix wins. A /24 route is more specific than a matching /16."],
      ["Administrative distance", "If multiple sources offer the same destination prefix, the router prefers the route with the lower administrative distance."],
      ["Metric", "Within a routing protocol, a metric compares candidate paths according to that protocol's rules. Lower or higher is preferred depending on the protocol; know the protocol's metric."],
      ["Next-hop resolution", "The router determines the outgoing interface and Layer 2 destination needed to deliver the packet to the next hop."],
      ["Gateway of last resort", "A default route is used when no more-specific route matches. Without one, the router drops the packet and may send an ICMP unreachable message." ]
    ],
    commands: ["show ip route", "show ipv6 route", "show ip route <destination>", "show ip protocols", "show interfaces", "ping <destination>", "traceroute <destination>"],
    remember: ["Route lookup first chooses the longest matching prefix.", "Administrative distance compares route sources for the same prefix; a lower value is preferred.", "The gateway of last resort is the default route."],
    checks: [["A /24 and a /16 both match. Which is used?", "The /24, because it is the longest (most specific) prefix."], ["What does a connected route indicate?", "The network is directly attached to an active Layer 3 interface."], ["When is a default route considered?", "When no more-specific route matches the destination."]]
  },
  15: {
    title: "IP Static Routing",
    goal: "Configure IPv4 or IPv6 static routes and recognize default, host, network, and floating route forms.",
    flow: ["Destination prefix", "Next hop or exit interface", "Resolve reachability", "Verify route"],
    concepts: [
      ["Static route anatomy", "A route specifies the destination network and mask/prefix, plus a next-hop address, exit interface, or both."],
      ["Route forms", "A network route reaches a subnet; a host route reaches one address; a default route matches everything else. A fully specified route names the exit interface and next hop."],
      ["Recursive lookup", "With a next-hop-only route, the router must find another route to reach that next hop. An exit-interface route avoids that lookup but is best suited to point-to-point links."],
      ["Default route", "IPv4 uses 0.0.0.0/0; IPv6 uses ::/0. Both act as a last resort when no more-specific route exists."],
      ["Floating static route", "Give a backup static route a higher administrative distance than the primary route so it is used only when the preferred route disappears."],
      ["IPv6 routing", "Enable IPv6 routing globally, then configure the IPv6 prefix and next hop/interface. Verify that the next hop is reachable." ]
    ],
    commands: ["ip route 192.168.20.0 255.255.255.0 10.0.0.2", "ip route 0.0.0.0 0.0.0.0 g0/0 10.0.0.2", "ip route 192.168.20.10 255.255.255.255 10.0.0.2", "ip route 0.0.0.0 0.0.0.0 10.0.0.2 10", "ipv6 unicast-routing", "ipv6 route 2001:db8:20::/64 2001:db8:1::2", "ipv6 route ::/0 g0/0", "show ip route static", "show ipv6 route static"],
    remember: ["A floating route has a higher administrative distance than the preferred route.", "A next-hop-only static route needs recursive resolution.", "Use /32 for an IPv4 host route and /128 for an IPv6 host route."],
    checks: [["What IPv4 prefix represents a default route?", "0.0.0.0/0."], ["How do you make a static route a backup?", "Set its administrative distance higher than the primary route's."], ["What does a fully specified route contain?", "The exit interface and next-hop address."]]
  },
  16: {
    title: "Troubleshoot Static Routing",
    goal: "Work from the host toward the destination to find why a static or default route is missing or unusable.",
    flow: ["Check host settings", "Check interface", "Check route", "Check next hop", "Trace path"],
    concepts: [
      ["Start at the source", "Confirm the host address, mask/prefix, and default gateway. Test the local stack, then the gateway, then a remote destination."],
      ["Verify interface state", "A route to a directly connected network depends on an operational Layer 3 interface with correct addressing."],
      ["Read the route table", "Use the routing table to see whether the route is installed, which source supplied it, and the selected next hop or exit interface."],
      ["Check static route logic", "Confirm the destination prefix and mask, next-hop address, exit interface, and administrative distance. Ensure the next hop can itself be reached."],
      ["Use layered tests", "Ping tests reachability; traceroute shows the path where responses stop; show commands reveal local interface and route state. Each tool answers a different question."],
      ["Remove obsolete routes", "Delete a no-longer-valid static route with the corresponding no ip route or no ipv6 route command, then verify the table again." ]
    ],
    commands: ["show ip interface brief", "show ipv6 interface brief", "show ip route", "show ipv6 route", "show running-config | include ^ip route", "ping <next-hop>", "traceroute <destination>", "no ip route <network> <mask> <next-hop>"],
    remember: ["A correctly typed route may not install if its next hop is unreachable.", "A route in the running configuration is not necessarily active in the routing table.", "Check the most local dependency first: interface, directly connected network, next hop, then remote path."],
    checks: [["A static route is configured but absent from the routing table. What is a key check?", "Whether the next hop is reachable and the exit interface is operational."], ["What does traceroute help identify?", "Where along a routed path responses stop or change."], ["Which table confirms the route the router will actually use?", "The routing table."]]
  }
};
