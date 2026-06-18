import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function date(value: string) {
  return new Date(`${value}T12:00:00`);
}

async function main() {
  await prisma.$transaction([
    prisma.task.deleteMany(),
    prisma.timelineEntry.deleteMany(),
    prisma.consideredOption.deleteMany(),
    prisma.doctorOpinion.deleteMany(),
    prisma.treatmentPlan.deleteMany(),
    prisma.diagnosisDetail.deleteMany(),
    prisma.patient.deleteMany(),
  ]);

  const chaim = await prisma.patient.create({
    data: {
      firstName: "Chaim",
      lastName: "Cohen",
      dateOfBirth: date("2018-04-12"),
      parentNames: "Avi and Rivka Cohen",
      parentPhone: "(555) 010-2018",
      parentEmail: "rivka.cohen@example.com",
      primaryHospital: "NYU",
      primaryOncologist: "Dr. Smith",
      currentDiseaseStatus: "Active treatment",
      currentSummary: "Patient is receiving consolidation chemotherapy. Molecular testing pending.",
      mainPendingIssue: "Clarify whether molecular result could affect next cycle.",
      nextStep: "Prepare for oncology visit Thursday.",
      caseStatus: "Active",
    },
  });

  await prisma.diagnosisDetail.create({
    data: {
      patientId: chaim.id,
      primaryDiagnosis: "B-cell ALL",
      subDiagnosis: "High risk",
      dateOfDiagnosis: date("2026-06-01"),
      stageOrRiskGroup: "High risk",
      diseaseStatus: "Active treatment",
      pathologyNotes: "Demo data only. Diagnosis entered for coordination workflow testing.",
      cytogenetics: "Pending / needs treating-team clarification.",
      mutationsFusions: "Molecular testing pending.",
      molecularTestingStatus: "Pending",
      targetableFindings: "Pending",
      targetedTherapyNotes: "Do not infer targeted therapy role until the treating oncologist interprets final results.",
      notes: "Uncertainty: whether molecular result could affect the next cycle should be clarified with the treating team.",
    },
  });

  await prisma.treatmentPlan.create({
    data: {
      patientId: chaim.id,
      protocolOrRegimen: "COG-style ALL chemotherapy protocol",
      protocolNameOrNumber: "Demo protocol label",
      treatmentType: "Chemotherapy",
      treatmentIntent: "Curative",
      currentPhase: "Consolidation",
      currentCycleDayWeek: "Day 15",
      treatmentStartDate: date("2026-06-08"),
      nextTreatmentDate: date("2026-06-22"),
      treatmentWindow: "Continue if counts adequate",
      expectedNextTestOrScan: "MRD and molecular result review when available",
      nextDecisionPoint: "Review MRD and molecular results",
      currentPlanSummary: "Current treating plan is to continue consolidation chemotherapy if counts are adequate.",
      whatCouldChangePlan: "Treating-team interpretation of MRD response, molecular findings, counts, or complications.",
      notes: "This is a fake demo plan. It is not medical advice.",
    },
  });

  const drSmith = await prisma.doctorOpinion.create({
    data: {
      patientId: chaim.id,
      entryType: "Primary treating team",
      doctorName: "Dr. Smith",
      role: "Primary oncologist",
      institution: "NYU",
      dateConsulted: date("2026-06-01"),
      reasonInvolved: "Primary treating oncologist.",
      recommendationSummary: "Continue consolidation",
      differsFromCurrentPlan: "No. This is the current treating plan.",
      statusOfRecommendation: "Current treating plan",
      followUpNeeded: "Ask how pending molecular testing is handled before the next cycle.",
      notes: "Demo data only.",
    },
  });

  const drGreen = await prisma.doctorOpinion.create({
    data: {
      patientId: chaim.id,
      entryType: "Second opinion",
      doctorName: "Dr. Green",
      role: "Second opinion doctor",
      institution: "MSK",
      dateConsulted: date("2026-06-07"),
      reasonInvolved: "Outside review requested by family.",
      recommendationSummary: "Consider transplant depending on MRD response",
      differsFromCurrentPlan: "Possible future pathway depending on MRD; not the current treating plan.",
      statusOfRecommendation: "Still considering",
      followUpNeeded: "Ask primary oncologist how MRD affects transplant decision",
      notes: "Track separately from current treatment plan.",
    },
  });

  const targetedOption = await prisma.consideredOption.create({
    data: {
      patientId: chaim.id,
      optionName: "Targeted therapy if mutation positive",
      suggestedBy: "Second opinion doctor",
      dateDiscussed: date("2026-06-07"),
      whyConsidered: "Second opinion raised the question of whether a mutation-positive result could open a targeted option.",
      currentStatus: "Waiting for result",
      whyNotCurrentPlan: "Molecular testing pending",
      followUpNeeded: "Confirm expected result date and ask treating oncologist how the result would be used.",
      notes: "This is a considered option only, not the current plan.",
    },
  });

  await prisma.timelineEntry.createMany({
    data: [
      {
        patientId: chaim.id,
        eventDate: date("2026-06-01"),
        category: "Diagnosis",
        title: "Diagnosis confirmed",
        details: "B-cell ALL diagnosis entered in demo case. Risk details should be verified from treating-team documentation.",
        source: "Treating oncologist",
        followUpNeeded: "Confirm exact diagnostic wording and molecular testing status.",
        relatedDoctorOpinionId: drSmith.id,
      },
      {
        patientId: chaim.id,
        eventDate: date("2026-06-07"),
        category: "Second opinion",
        title: "Second opinion suggested transplant depending on MRD",
        details: "Dr. Green at MSK recommended considering transplant depending on MRD response. This is tracked separately from the current plan.",
        source: "Second opinion doctor",
        followUpNeeded: "Ask primary oncologist how MRD affects transplant decision.",
        relatedDoctorOpinionId: drGreen.id,
      },
      {
        patientId: chaim.id,
        eventDate: date("2026-06-12"),
        category: "Treatment update",
        title: "Treating oncologist said consolidation planned to continue Monday",
        details: "Family reports treating oncologist said consolidation is planned to continue Monday if counts are adequate.",
        source: "Parent reported",
      },
      {
        patientId: chaim.id,
        eventDate: date("2026-06-14"),
        category: "Family communication",
        title: "Family unsure whether molecular result affects next treatment",
        details: "Family wants clarification on whether pending molecular testing can change the next cycle or decision point.",
        source: "Parent reported",
        followUpNeeded: "Turn this into questions for the Thursday oncology visit.",
        relatedConsideredOptionId: targetedOption.id,
      },
    ],
  });

  await prisma.task.createMany({
    data: [
      {
        patientId: chaim.id,
        title: "Confirm molecular testing expected result date",
        details: "Ask treating team when molecular testing is expected and who will review the result with family.",
        category: "Follow up on test-result",
        owner: "Me",
        dueDate: date("2026-06-15"),
        reminderDatetime: date("2026-06-15"),
        status: "Open",
      },
      {
        patientId: chaim.id,
        title: "Ask oncologist whether pending molecular result changes next cycle",
        details: "Ask neutrally whether the pending result could affect timing, regimen, or the next decision point.",
        category: "Clarify medical question",
        owner: "Me",
        dueDate: date("2026-06-18"),
        reminderDatetime: date("2026-06-18"),
        status: "Open",
        relatedConsideredOptionId: targetedOption.id,
      },
      {
        patientId: chaim.id,
        title: "Prepare questions before Thursday visit",
        details: "Focus on MRD, molecular testing, treatment window, transplant decision language, and what would change the plan.",
        category: "Prepare for appointment",
        owner: "Me",
        dueDate: date("2026-06-18"),
        status: "Open",
      },
      {
        patientId: chaim.id,
        title: "Follow up after visit with family",
        details: "After the oncology visit, update snapshot, timeline, and task list based on verified facts.",
        category: "After-appointment follow-up",
        owner: "Me",
        dueDate: date("2026-06-19"),
        status: "Waiting",
      },
    ],
  });

  const lena = await prisma.patient.create({
    data: {
      firstName: "Lena",
      lastName: "Rosen",
      dateOfBirth: date("2016-11-03"),
      parentNames: "Demo Parent",
      parentPhone: "(555) 010-0002",
      parentEmail: "demo.parent@example.com",
      primaryHospital: "Sample Children's Hospital",
      primaryOncologist: "Dr. Patel",
      currentDiseaseStatus: "Surveillance",
      currentSummary: "Fake closed demo case retained to show that closing a case does not delete history.",
      mainPendingIssue: "No active pending issue in demo data.",
      nextStep: "No next step; case closed for demo.",
      caseStatus: "Closed",
    },
  });

  await prisma.diagnosisDetail.create({
    data: {
      patientId: lena.id,
      primaryDiagnosis: "Neuroblastoma",
      subDiagnosis: "Demo closed case",
      dateOfDiagnosis: date("2025-09-10"),
      stageOrRiskGroup: "Demo risk group",
      diseaseStatus: "Surveillance",
      molecularTestingStatus: "Unknown",
      targetableFindings: "Unclear",
      notes: "Fake demo data only.",
    },
  });

  await prisma.treatmentPlan.create({
    data: {
      patientId: lena.id,
      protocolOrRegimen: "Surveillance plan",
      treatmentType: "Surveillance",
      treatmentIntent: "Unknown",
      currentPhase: "Surveillance",
      currentPlanSummary: "Closed demo case retained with history.",
    },
  });

  await prisma.timelineEntry.create({
    data: {
      patientId: lena.id,
      eventDate: date("2026-05-30"),
      category: "Task completed",
      title: "Case closed for demo",
      details: "Closed cases remain searchable and preserve timeline history.",
      source: "User observation",
    },
  });

  console.log("Seed complete: created fake demo data only, including Chaim Cohen.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
