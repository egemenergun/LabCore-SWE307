# LabCore video: narration script (optional voice-over)

The video `LabCore_Group18_Video.webm` has no sound. Maximum length is 2:00; the video is about 1:50. A team member can record this English script while watching the video. Keep sentences short.

| Time | Narration |
|---|---|
| 0:00 | "This is LabCore, a smart lab equipment checkout and automated fault management system, built by Group 18 for SWE307 at Istinye University." |
| 0:13 | "We surveyed 27 students. 74 percent had found a device unavailable, and 63 percent had received a faulty one. Faults are recorded apart from bookings, so nobody follows them up." |
| 0:20 | "Our fishbone analysis found twenty-four causes across process, policy, information, people, tools and environment." |
| 0:28 | "LabCore is a layered system: a React single-page app talks to an Express REST API." |
| 0:35 | "Services, state machines and domain events hold the business rules, and PostgreSQL stores the data. A faulty return runs as one database transaction. Everything runs locally with Docker, and is covered by 92 API tests and 46 end-to-end tests." |
| 0:43 | "Now the live demo. A student signs in and requests a network switch." |
| 0:58 | "Lab staff approve the request, and the device is handed over." |
| 1:08 | "When the device comes back broken, staff mark the return as faulty. LabCore creates a fault ticket and assigns it to the least-loaded technician, in the same transaction." |
| 1:17 | "The equipment is locked as under maintenance automatically." |
| 1:22 | "The technician signs in, starts the repair, and resolves it with a note. The equipment is available again." |
| 1:30 | "Every step is recorded in the audit log." |
| 1:33 | "The value, honestly: the lab already books online, so the cash saving is small and the five-year net present value is negative. LabCore's value is intangible: no faulty device is lent again, repairs are visible, and every step is traceable. In our decision matrix the custom solution scored 4.10 out of 5." |
| 1:44 | "Thank you." |

