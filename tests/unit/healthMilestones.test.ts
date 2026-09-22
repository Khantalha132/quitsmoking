import {
  HEALTH_MILESTONES,
  getMilestoneProgress,
  getNextMilestone,
} from "../../src/constants/healthMilestones";

describe("healthMilestones", () => {
  describe("getMilestoneProgress", () => {
    it("marks a milestone completed once elapsed time meets its offset", () => {
      const milestone = HEALTH_MILESTONES[0]; // 20 minutes
      const result = getMilestoneProgress(milestone, milestone.offsetSeconds);
      expect(result.state).toBe("completed");
      expect(result.percent).toBe(100);
    });

    it("marks a milestone in_progress with partial percent before completion", () => {
      const milestone = HEALTH_MILESTONES[0];
      const result = getMilestoneProgress(milestone, milestone.offsetSeconds / 2);
      expect(result.state).toBe("in_progress");
      expect(result.percent).toBeCloseTo(50, 0);
    });

    it("marks a milestone upcoming with 0 elapsed seconds", () => {
      const milestone = HEALTH_MILESTONES[0];
      const result = getMilestoneProgress(milestone, 0);
      expect(result.state).toBe("upcoming");
      expect(result.percent).toBe(0);
    });
  });

  describe("getNextMilestone", () => {
    it("returns the first incomplete milestone", () => {
      const next = getNextMilestone(0);
      expect(next?.key).toBe(HEALTH_MILESTONES[0].key);
    });

    it("returns the milestone after the most recently completed one", () => {
      const next = getNextMilestone(HEALTH_MILESTONES[0].offsetSeconds + 1);
      expect(next?.key).toBe(HEALTH_MILESTONES[1].key);
    });

    it("returns null once every milestone is completed", () => {
      const lastOffset = HEALTH_MILESTONES[HEALTH_MILESTONES.length - 1].offsetSeconds;
      const next = getNextMilestone(lastOffset + 1);
      expect(next).toBeNull();
    });
  });
});
