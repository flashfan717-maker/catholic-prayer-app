import type { MysterySetId, PrayerId } from "./catalog";

export type GuideKind = "rosary" | "chaplet";

export interface GuideStep {
  id: string;
  prayerId?: PrayerId;
  customKey?: string;
  titleKey: string;
  decade?: number;
  beadInDecade?: number;
  mysteryIndex?: number;
  countLabel?: string;
}

export function buildRosarySteps(mysteries: MysterySetId): GuideStep[] {
  const steps: GuideStep[] = [
    { id: "open-cross", prayerId: "sign-of-the-cross", titleKey: "guides.signOfTheCross" },
    { id: "creed", prayerId: "apostles-creed", titleKey: "guides.apostlesCreed" },
    { id: "our-father-open", prayerId: "our-father", titleKey: "guides.ourFather" },
    {
      id: "hail-faith",
      prayerId: "hail-mary",
      titleKey: "guides.hailMaryFaith",
      countLabel: "1 / 3",
    },
    {
      id: "hail-hope",
      prayerId: "hail-mary",
      titleKey: "guides.hailMaryHope",
      countLabel: "2 / 3",
    },
    {
      id: "hail-charity",
      prayerId: "hail-mary",
      titleKey: "guides.hailMaryCharity",
      countLabel: "3 / 3",
    },
    { id: "glory-open", prayerId: "glory-be", titleKey: "guides.gloryBe" },
  ];

  for (let decade = 1; decade <= 5; decade += 1) {
    steps.push({
      id: `announce-${decade}`,
      customKey: `mysteries.${mysteries}.${decade - 1}`,
      titleKey: "guides.announceMystery",
      decade,
      mysteryIndex: decade - 1,
    });
    steps.push({
      id: `of-${decade}`,
      prayerId: "our-father",
      titleKey: "guides.ourFather",
      decade,
    });
    for (let bead = 1; bead <= 10; bead += 1) {
      steps.push({
        id: `hm-${decade}-${bead}`,
        prayerId: "hail-mary",
        titleKey: "guides.hailMary",
        decade,
        beadInDecade: bead,
        countLabel: `${bead} / 10`,
      });
    }
    steps.push({
      id: `gb-${decade}`,
      prayerId: "glory-be",
      titleKey: "guides.gloryBe",
      decade,
    });
    steps.push({
      id: `fatima-${decade}`,
      prayerId: "fatima",
      titleKey: "guides.fatima",
      decade,
    });
  }

  steps.push({
    id: "salve",
    prayerId: "hail-holy-queen",
    titleKey: "guides.hailHolyQueen",
  });
  steps.push({
    id: "closing",
    customKey: "guides.rosaryClosingText",
    titleKey: "guides.rosaryClosing",
  });
  steps.push({
    id: "close-cross",
    prayerId: "sign-of-the-cross",
    titleKey: "guides.signOfTheCross",
  });

  return steps;
}

export function buildChapletSteps(): GuideStep[] {
  const steps: GuideStep[] = [
    { id: "open-cross", prayerId: "sign-of-the-cross", titleKey: "guides.signOfTheCross" },
    { id: "our-father", prayerId: "our-father", titleKey: "guides.ourFather" },
    { id: "hail-mary", prayerId: "hail-mary", titleKey: "guides.hailMary" },
    { id: "creed", prayerId: "apostles-creed", titleKey: "guides.apostlesCreed" },
  ];

  for (let decade = 1; decade <= 5; decade += 1) {
    steps.push({
      id: `eternal-${decade}`,
      customKey: "chaplet.eternalFather",
      titleKey: "guides.eternalFather",
      decade,
    });
    for (let bead = 1; bead <= 10; bead += 1) {
      steps.push({
        id: `passion-${decade}-${bead}`,
        customKey: "chaplet.sorrowfulPassion",
        titleKey: "guides.sorrowfulPassion",
        decade,
        beadInDecade: bead,
        countLabel: `${bead} / 10`,
      });
    }
  }

  for (let i = 1; i <= 3; i += 1) {
    steps.push({
      id: `holy-god-${i}`,
      customKey: "chaplet.holyGod",
      titleKey: "guides.holyGod",
      countLabel: `${i} / 3`,
    });
  }

  steps.push({
    id: "closing",
    customKey: "chaplet.closing",
    titleKey: "guides.chapletClosing",
  });
  steps.push({
    id: "close-cross",
    prayerId: "sign-of-the-cross",
    titleKey: "guides.signOfTheCross",
  });

  return steps;
}
