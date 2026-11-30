# 5.3 Academic Literature Review

This section positions LabCore, a laboratory equipment checkout system that automatically opens and assigns a fault ticket when a returned device fails inspection, against the academic literature and against products currently on the market. Twelve peer-reviewed journal and conference papers were reviewed; each was verified by DOI against Crossref. Product claims are limited to what the vendors' official documentation states.

## 5.3.1 Review of Academic Literature

### University laboratory equipment management and reservation

Several studies address the same operational problem that motivates LabCore: universities own large stocks of teaching and research equipment, but management of that stock is weak. Luo et al. design a university instrument and equipment asset-management information system, using big data and Internet of Things techniques, with six functional modules spanning the equipment life cycle, including use and maintenance [@luo2022]. Their emphasis is life-cycle accounting (purchase, warehousing, scrapping) rather than the day-to-day loan transaction. Wang et al. observe that most university laboratory management systems lack functions and expansibility and cannot be adapted to highly customised laboratories; they build a Java Web, browser/server, modular system for equipment appointment management [@wang2019]. Ma likewise designs a mobile-device-based laboratory reservation system so that students and teachers can book without being tied to a location, which also eases administration [@ma2016].

Taken together, these papers show that reservation and asset registration are well-trodden ground. In none of the abstracts reviewed is the return of equipment linked to a maintenance workflow; maintenance appears as a life-cycle stage [@luo2022] rather than as an event triggered by the return inspection. This is the gap LabCore addresses.

### Asset identification, tracking and the smart campus

Liu et al. replace manual identification and recording of laboratory devices with a UHF RFID and database system that identifies devices, their positions and maintenance records, and report high management efficiency at low deployment cost [@liu2010]. Their work shows that identification technology is a solved problem, and that a maintenance record is a natural attribute of an asset. At campus scale, Alghamdi and Shetty survey IoT-based smart-campus research and identify better service quality, environmental protection and cost saving as drivers, together with open challenges [@alghamdi2016]. LabCore deliberately does not depend on RFID or IoT hardware, which keeps the pilot deployable in the faculty laboratories without capital expenditure and leaves room for scanner integration later.

### Maintenance, fault handling and ticket assignment

Carvalho et al. present a systematic literature review of machine-learning methods for predictive maintenance, motivated by the need to identify and resolve equipment faults so that operations are not interrupted [@carvalho2019]. Predictive approaches presuppose sensor data and failure histories; a university laboratory typically has neither. A reactive but disciplined process, in which every observed fault is captured at the moment of return, is therefore a realistic precursor, and it produces the structured fault history that predictive methods would later need.

On the service-management side, Punyateera et al. apply ITIL v3 incident management to the service desk of a national education network and report that the approach supports more efficient decisions about resource management [@punyateera2014]. Moreno et al. note that assigning help-desk tickets to staff becomes time-consuming when tickets and staff are numerous, and propose a stacked ensemble classifier that outperforms state-of-the-art models on data from a Chilean software company [@moreno2022]. The common finding is that incident handling benefits from systematic capture and automated routing. LabCore applies the same principle with a deliberately simple rule, assignment to the technician with the fewest open tickets, because a laboratory has a handful of technicians and no historical ticket corpus to train a classifier on.

### Usability and acceptance of campus information systems

Davis's technology acceptance model (TAM) identifies perceived usefulness and perceived ease of use as fundamental determinants of user acceptance, and provides validated scales for measuring them [@davis1989]. Raman applies an extended TAM to a university management information system and finds that perceived usefulness, perceived ease of use, technical support and computer literacy are significant determinants of postgraduate students' acceptance [@raman2011]. For LabCore this implies that a student-facing system must make the common task (finding a device and requesting it) shorter than the informal alternative of asking the lab assistant, and that staff need visible support. Consistent with these findings, the return dialog requires a single decision (OK or faulty) and a dashboard summarises overdue loans and open tickets.

### Role-based access control

Sandhu et al. explain why role-based access control (RBAC) simplifies security administration in large systems and present a framework of four reference models [@sandhu1996]. Ferraiolo et al. propose a unifying RBAC standard drawn from existing models, products and research prototypes, intended as a foundation for product development and evaluation [@ferraiolo2001]. LabCore's four roles (student, lab staff, technician, administrator) and its permission matrix follow this approach: permissions attach to roles, users are assigned roles, and every endpoint enforces its permitted roles. The audit log and local deployment address the accountability and data-protection duties arising under the Turkish personal data protection law [@kvkk2016], for which no additional academic source was required.

### Summary of reviewed sources

**Table 5.3-1:** Summary of the reviewed academic literature

| Source | Focus | Method | Key finding | Relevance to LabCore |
|---|---|---|---|---|
| Luo et al. 2022 [@luo2022] | University lab equipment asset management | System design and development | Six-module life-cycle information system including use and maintenance | Confirms demand for lab asset systems; maintenance not tied to return |
| Wang et al. 2019 [@wang2019] | Lab equipment appointment | System design (Java Web, B/S) | Existing systems lack functions and expansibility | Justifies a customised, extensible reservation module |
| Ma 2016 [@ma2016] | Open laboratory reservation | System design (mobile) | Mobile reservation eases student access and administration | Supports web-based self-service booking |
| Liu et al. 2010 [@liu2010] | RFID lab device management | System development and experiments | Identifies devices, positions and maintenance records at low cost | Asset code and maintenance history as asset attributes |
| Alghamdi and Shetty 2016 [@alghamdi2016] | Smart campus IoT | Survey | Service quality and cost saving drive adoption; challenges remain | Context for digital campus services; hardware deferred |
| Carvalho et al. 2019 [@carvalho2019] | Predictive maintenance | Systematic literature review | ML applied to equipment fault prevention | Fault history from LabCore is a precursor to predictive work |
| Punyateera et al. 2014 [@punyateera2014] | Education-network service desk | ITIL v3 incident management study | Supports more efficient resource decisions | Model for the fault-ticket lifecycle |
| Moreno et al. 2022 [@moreno2022] | Help-desk ticket assignment | ML ensemble experiment | Automated assignment outperforms prior models | Motivates automatic technician assignment |
| Davis 1989 [@davis1989] | User acceptance | Scale development, two studies | Usefulness and ease of use determine acceptance | Usability criteria for student and staff UI |
| Raman 2011 [@raman2011] | University MIS acceptance | Extended TAM, structural equation modelling | Usefulness, ease of use, support, literacy are significant | Need for support and simple workflows |
| Sandhu et al. 1996 [@sandhu1996] | RBAC | Conceptual models | RBAC simplifies security administration | Basis of the four-role design |
| Ferraiolo et al. 2001 [@ferraiolo2001] | RBAC standard | Standard proposal | Unified RBAC definition for products | Justifies role-permission matrix |

## 5.3.2 Review of Existing Solutions and Products on the Market

A status-quo baseline and nine products in six groups were examined. Statements are taken from vendors' official pages or documentation consulted on 1 December 2026. Where a capability is marked "not documented", it was not found on the pages consulted; this does not prove that the product lacks it, and different editions may differ.

- **Paper logbook, Excel and e-mail (status quo).** No software cost and no training, but no enforced eligibility rules, no automatic overdue flag, no link between a damaged return and a repair request, and no tamper-evident history.
- **Snipe-IT.** An open-source IT asset and licence management system licensed under AGPL-3.0, with role-based groups, check-in/check-out notifications and Docker deployment [@snipeitgithub]; self-hosting is free, with paid hosted plans [@snipeitsite]. Its documentation describes assets that users can request [@snipeitdocs]. It is oriented to IT asset custody, not to timed student loans with approval and return inspection.
- **Cheqroom.** A commercial web-based equipment reservation system; the University of California, Berkeley describes using it for reservations, check-outs, kits and automated return reminders [@berkeleycheqroom]. The vendor's own site could not be retrieved, so no further feature claims are made.
- **Sortly.** An inventory application with barcode and QR scanning, printed codes to check assets in and out, date-based maintenance alerts, and an activity history with audit trails; reservations are not mentioned, and plans are paid (14-day trial) [@sortly].
- **Jira Service Management and ServiceNow.** Both are incident-management platforms with automatic assignment. Atlassian's Data Center documentation describes a rule that, when an issue is created, assigns it to the team member with the fewest open tickets [@jsmdocs]; ServiceNow assignment rules assign a record to a user or group when conditions are met [@servicenowdocs]. Neither is an equipment-loan system; the link from a loan to a ticket would have to be built through custom integration.
- **Booked Scheduler and LibreBooking.** Booked is offered as a fully hosted service at USD 15 per month [@booked]. LibreBooking, its open-source fork (GPL-3.0), provides multi-resource booking, waitlists, role-based access control, quotas and usage reporting, with manual or Docker installation [@librebooking]. Approval workflows, check-in/check-out and audit logging were not documented on the pages consulted.
- **UpKeep and Fiix (CMMS).** UpKeep documents work-order management, asset history, audit trails, workflow automation and per-user pricing from USD 24 per month [@upkeep]. Fiix documents work orders, asset insights and a free "Lite" plan, hosted on Amazon Web Services [@fiix]. These products receive requests but do not model borrowing.

**Table 5.3-2:** Feature comparison ("Yes" = documented on the pages consulted; "Not doc." = not documented; "Partial" = related capability only)

| Feature | Paper/Excel/e-mail | Snipe-IT | Cheqroom | Sortly | JSM / ServiceNow | Booked / LibreBooking | UpKeep / Fiix | LabCore v2 |
|---|---|---|---|---|---|---|---|---|
| Reservation workflow | Manual | Partial (requestable assets) | Yes | Not doc. | No | Yes | No | Yes |
| Approval step | Informal | Not doc. | Not doc. | Not doc. | Not applicable | Not doc. | Not applicable | Yes (staff) |
| Return inspection | Informal | Partial (check-in) | Not doc. | Not doc. | No | Not doc. | No | Yes (OK / faulty) |
| Automatic fault ticket from return | No | No | Not doc. | No | No (custom integration) | No | No (manual or sensor-triggered) | Yes |
| Automatic technician assignment | No | No | Not doc. | No | Yes (rule-based) | No | Not doc. | Yes (fewest open tickets) |
| Audit log | No | Partial | Not doc. | Yes | Not doc. here | Not doc. | Yes (UpKeep) | Yes |
| Self-hosted / KVKK data residency | Local files | Yes | Not doc. | Not doc. | Not doc. (a Data Center edition exists) | LibreBooking yes; Booked hosted | Cloud | Yes (Docker, local) |
| Cost model | Free | Free self-hosted; paid hosting | Subscription | Subscription | Subscription / quote | Free (LibreBooking); USD 15/month (Booked) | Per user; Fiix free tier | Free, open |

## 5.3.3 What LabCore Does Differently

The review shows a division of labour that no single product bridges. Reservation and booking tools [@booked; @librebooking; @berkeleycheqroom] manage who holds a device and when. Asset managers [@snipeitgithub; @sortly] record custody and history. Incident and maintenance platforms [@jsmdocs; @servicenowdocs; @upkeep; @fiix] route and track repairs. The research literature mirrors this split: laboratory studies cover reservation and asset registration [@luo2022; @wang2019; @ma2016; @liu2010], while service-desk and maintenance studies cover ticket handling and fault prevention [@punyateera2014; @moreno2022; @carvalho2019]. In the sources reviewed, the decisive moment, a staff member inspecting a returned device and finding it faulty, is not connected to the repair workflow.

LabCore closes this gap in four ways.

1. **One transaction from inspection to technician.** When staff mark a return as faulty, the system, within a single database transaction, sets the reservation to `returned_faulty`, locks the equipment as `under_maintenance`, creates a fault ticket and assigns it to the technician with the fewest open tickets. A faulty device cannot be loaned out again between steps, and no ticket can be forgotten. Rule-based assignment is not itself novel (Jira Service Management documents the same balanced-workload strategy [@jsmdocs]); the contribution is attaching it to the return event.
2. **Fit to a university laboratory.** Eligibility rules (no overdue loans, a maximum of three active reservations, a due date of at most 14 days) encode a student-loan policy, and the four-role model follows the RBAC principles of [@sandhu1996; @ferraiolo2001]. Acceptance research [@davis1989; @raman2011] motivated a small number of screens and one-step decisions.
3. **Self-hosted and KVKK-conscious.** The system runs locally in Docker, so student data stay on university infrastructure, and every state change is written to an audit log. This addresses data-protection duties under KVKK [@kvkk2016] without relying on a foreign SaaS vendor.
4. **Free and open.** No per-seat licence is needed. Heavier alternatives are priced per user or by quotation, while free options (Snipe-IT, LibreBooking) lack the return-to-ticket link in the documentation consulted.

Limitations should be stated. LabCore has no RFID or QR scanning [@liu2010], no predictive maintenance [@carvalho2019] and a simple assignment rule rather than a learned one [@moreno2022]. Its structured fault history is a deliberate foundation for such extensions.

<!-- refs
@luo2022: X. Luo, J. Xiao, and M. Xiao, "Asset management system of university laboratory equipment based on data mining and analysis," in *Proc. 8th Int. Conf. Inf. Manage. (ICIM)*, Mar. 2022, pp. 51–55, doi: 10.1109/ICIM56520.2022.00017.
@wang2019: Y. Wang, Z. Wei, J. Cao, and Z. Liu, "Research and implementation of big data technology laboratory equipment reservation management system," *IOP Conf. Ser.: Earth Environ. Sci.*, vol. 252, Art. no. 042072, Jul. 2019, doi: 10.1088/1755-1315/252/4/042072.
@ma2016: X. Ma, "The research of the opening system of university laboratory and the design of the laboratory reservation system," in *Proc. 2016 Int. Conf. Comput. Sci. Eng. (ICCSE 2016)*, Atlantis Press, 2016, doi: 10.2991/iccse-16.2016.19.
@liu2010: Z. Liu, J. Yi, C. Chen, C. Gu, and T. Fan, "Development of a management system of laboratory equipment based on UHF RFID," in *Proc. 2nd Int. Conf. Inf. Sci. Eng.*, Dec. 2010, pp. 2763–2766, doi: 10.1109/ICISE.2010.5691071.
@alghamdi2016: A. Alghamdi and S. Shetty, "Survey toward a smart campus using the Internet of Things," in *Proc. IEEE 4th Int. Conf. Future Internet Things Cloud (FiCloud)*, Aug. 2016, pp. 235–239, doi: 10.1109/FiCloud.2016.41.
@punyateera2014: J. Punyateera, A. Leelasantitham, S. Kiattitsin, and W. Muttitanon, "Study of service desk for NEdNet using incident management (Service Operation) of ITIL V.3," in *Proc. Asia-Pacific Signal Inf. Process. Assoc. Annu. Summit Conf. (APSIPA)*, Dec. 2014, pp. 1–6, doi: 10.1109/APSIPA.2014.7041752.
@moreno2022: S. Moreno, W. Yushimito, and S. Hughes, "A stacked generalization ensemble model for help desk ticket assignment," in *Proc. 41st Int. Conf. Chilean Comput. Sci. Soc. (SCCC)*, Nov. 2022, pp. 1–8, doi: 10.1109/SCCC57464.2022.10000332.
@carvalho2019: T. P. Carvalho, F. A. A. M. N. Soares, R. Vita, R. da P. Francisco, J. P. Basto, and S. G. S. Alcalá, "A systematic literature review of machine learning methods applied to predictive maintenance," *Comput. Ind. Eng.*, vol. 137, Art. no. 106024, Nov. 2019, doi: 10.1016/j.cie.2019.106024.
@davis1989: F. D. Davis, "Perceived usefulness, perceived ease of use, and user acceptance of information technology," *MIS Quart.*, vol. 13, no. 3, pp. 319–340, Sep. 1989, doi: 10.2307/249008.
@raman2011: A. Raman, "University management information system (UMIS) acceptance among university student: Applying the extended technology acceptance model (ETAM)," *J. Stud. Educ.*, vol. 1, no. 1, Aug. 2011, doi: 10.5296/jse.v1i1.990.
@sandhu1996: R. S. Sandhu, E. J. Coyne, H. L. Feinstein, and C. E. Youman, "Role-based access control models," *Computer*, vol. 29, no. 2, pp. 38–47, Feb. 1996, doi: 10.1109/2.485845.
@ferraiolo2001: D. F. Ferraiolo, R. Sandhu, S. Gavrila, D. R. Kuhn, and R. Chandramouli, "Proposed NIST standard for role-based access control," *ACM Trans. Inf. Syst. Secur.*, vol. 4, no. 3, pp. 224–274, Aug. 2001, doi: 10.1145/501978.501980.
@kvkk2016: Law No. 6698 on the Protection of Personal Data, *Official Gazette of the Republic of Türkiye*, no. 29677, Apr. 7, 2016.
@snipeitsite: Snipe-IT, "Snipe-IT: Open source asset management." snipeitapp.com. [Online]. Available: https://snipeitapp.com/. Accessed: Dec. 1, 2026.
@snipeitdocs: Snipe-IT, "Requestable assets," Snipe-IT documentation. [Online]. Available: https://snipe-it.readme.io/docs/requestable-assets. Accessed: Dec. 1, 2026.
@snipeitgithub: Grokability, "Snipe-IT," GitHub repository. [Online]. Available: https://github.com/snipe/snipe-it. Accessed: Dec. 1, 2026.
@berkeleycheqroom: University of California, Berkeley, Research, Teaching and Learning, "Instructional equipment checkout." [Online]. Available: https://rtl.berkeley.edu/services-programs/instructional-equipment-checkout. Accessed: Dec. 1, 2026.
@sortly: Sortly, "Inventory management software." [Online]. Available: https://www.sortly.com/. Accessed: Dec. 1, 2026.
@jsmdocs: Atlassian, "Automate your project," Jira Service Management Data Center documentation. [Online]. Available: https://confluence.atlassian.com/servicemanagementserver105/automate-your-project-1540733916.html. Accessed: Dec. 1, 2026.
@servicenowdocs: ServiceNow, "Assignment rules," Platform Administration documentation. [Online]. Available: https://www.servicenow.com/docs/bundle/yokohama-platform-administration/page/administer/task-table/task/t_AssignmentModuleRule.html. Accessed: Dec. 1, 2026.
@booked: Twinkle Toes Software, "Booked Scheduler." [Online]. Available: https://www.bookedscheduler.com/. Accessed: Dec. 1, 2026.
@librebooking: LibreBooking, "LibreBooking," GitHub repository. [Online]. Available: https://github.com/LibreBooking/librebooking. Accessed: Dec. 1, 2026.
@upkeep: UpKeep, "UpKeep maintenance management software." [Online]. Available: https://www.upkeep.com/. Accessed: Dec. 1, 2026.
@fiix: Fiix, "Fiix CMMS software." [Online]. Available: https://fiixsoftware.com/. Accessed: Dec. 1, 2026.
-->
