# PAAV-GITOMBO COMMUNITY SCHOOL — Official Web Portal & Management System

> **Built with St. Andrew's School, Turi-inspired editorial refinement for PAAV-Gitombo Community School — Christ-centred CBC community day education in Gitombo 'B', Komothai Subcounty, Kiambu County, Kenya.**

---

## About PAAV-Gitombo Community School

- **Location:** Gitombo 'B', Komothai Subcounty, Kiambu County, Kenya (~40 km from Nairobi)
- **Envisioned:** 2003 by Founder Wanjiru "Wanji" Mukunga &bull; **Opened:** 2014 (from 3 pioneer learners in a modest classroom to 220+ learners today)
- **Official Registration:** Registered in 2022 as **PAAV-Gitombo Community Primary and Junior School**
- **Motto:** *More Than Academics*
- **Slogan:** *Adopt, Empower, and Transform*
- **Community Day School Structure (NO On-Campus Boarding / NO Bus Fleet):**
  - **ECD Education** (`paav-ecde` — Playgroup, PP1 & PP2)
  - **Primary School** (`paav-primary` — Grades 1–6 CBC & KPSEA)
  - **Junior School** (`paav-junior` — Grades 7–9 CBC & KJSEA)
- **Holistic Community Pillars & Highlights:**
  - Nutritious daily meals & 100% textbooks for every enrolled child
  - 820-foot clean water borehole (est. 2013), Baraka House, Imani House & Soma House Library
  - Co-curricular clubs: 4K Agriculture Club, Thursday Debate Club, Instrumental Music & Choir, Chess, and ICT Lab
  - 100% High School & College Sponsorship Program (25+ graduates supported externally)
  - KES 15M **Senior School Capital Campaign** (Tai SACCO Paybill `644700` Acc `005003818401`, Equity Bank Paybill `247247` Acc `0721674622`, US 501(c)(3) via ColoradoGives)

---

## School & Admin Endpoints

- **Official Website:** `https://www.paav-gitomboschool.co.ke` (`www.paav-gitomboschool.co.ke`)
- **Staff & Admin Portal:** `/staff-portal`
- **Official Emails:** `info@paav-gitomboschool.co.ke` / `support@paav-gitomboschool.co.ke` / `admin@paav-gitomboschool.co.ke` / `admissions@paav-gitomboschool.co.ke` / `finance@paav-gitomboschool.co.ke`
- **Phone / WhatsApp Desk:** `+254 758 922 915`

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/africastalking` | `GET / POST` | Africa's Talking SMS gateway health check, dispatch & webhook |
| `/api/resend` | `GET / POST` | Resend email gateway health check, dispatch & inbound webhook |
| `/api/notify` | `POST` | Unified SMS & email notification dispatcher |
| `/api/pictorial/engage` | `GET / POST` | Persistent photo likes & visitor comments across the gallery |
| `/img/[id]` | `GET` | Serves uploaded high-resolution campus imagery from LibSQL |

---

## Development & Production

```bash
npm install
npm run dev
npm run build
npm start
```

*PAAV-Gitombo Community School &bull; Founded 2014 &bull; Gitombo 'B', Kiambu County, Kenya*
