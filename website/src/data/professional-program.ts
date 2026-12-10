/**
 * Legal & Medical Professionals Program (internally "Cliffco 3 - Professional Program").
 *
 * Source: Guidelines/Cliffco 3 - Medical & Legal Professionals/
 *   "CLIFFCO 3 - Professional Program- guidelines and matrix (1).pdf", dated 2026-11-09, §1.3.
 *
 * The eligible designations, in the guideline's own order. Chiropractors are excluded by the
 * guideline, so they are not listed. Used by the program page and by the profession dropdown
 * on its form (ContactForm `professions` prop).
 */

export type ProfessionGroup = { group: string; options: string[] };

export const PROFESSIONAL_DESIGNATIONS: ProfessionGroup[] = [
  {
    group: "Medical",
    options: [
      "Medical Doctor (MD)",
      "Doctor of Osteopathy (DO)",
      "Doctor of Dental Science or Surgery (DDS)",
      "Doctor of Dental Medicine (DMD)",
      "Doctor of Pharmacy (PharmD)",
      "Doctor of Veterinary Medicine (DVM)",
      "Doctor of Podiatric Medicine (DPM)",
      "Ophthalmologist (MD or DO)",
      "Psychiatrist (MD or DO)",
      "Doctor of Nursing Practice (DNP)",
      "Nurse Practitioner (NP)",
      "Certified Registered Nurse Anesthetist (CRNA)",
      "Certified Nurse Midwife (CNM)",
      "Clinical Nurse Specialist (CNS)",
      "Physician Assistant (PA)",
    ],
  },
  {
    group: "Legal",
    options: ["Lawyer, Doctor of Jurisprudence (JD)"],
  },
];
