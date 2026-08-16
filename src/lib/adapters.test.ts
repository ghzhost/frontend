import { adaptBounty, RawBounty } from "./adapters";

describe("adaptBounty milestoneId mapping (fix #86)", () => {
  it("maps milestoneId when present on raw bounty root", () => {
    const raw: RawBounty = {
      id: "bounty-1",
      amount: "100",
      asset: "USDC",
      difficulty: "intermediate",
      status: "open",
      deadline: "2026-12-31T00:00:00.000Z",
      escrowId: "escrow-123",
      milestoneId: "milestone-456",
      issue: {
        number: 42,
        title: "Test Issue",
        body: "Description",
        labels: ["bug"],
        repository: {
          name: "frontend",
          owner: "MergeFi",
        },
      },
    };

    const bounty = adaptBounty(raw);
    expect(bounty.milestoneId).toBe("milestone-456");
    expect(bounty.escrowId).toBe("escrow-123");
  });

  it("maps milestoneId when present on raw issue relation (TypeORM issue.milestoneId / issue.milestone.id)", () => {
    const rawWithIssueMilestoneId: RawBounty = {
      id: "bounty-2",
      amount: "250",
      asset: "USDC",
      difficulty: "advanced",
      status: "funded",
      deadline: "2026-12-31T00:00:00.000Z",
      escrowId: "escrow-789",
      issue: {
        number: 101,
        title: "Milestone Issue",
        body: "Description",
        labels: ["feature"],
        milestoneId: "milestone-789",
      },
    };

    const bounty = adaptBounty(rawWithIssueMilestoneId);
    expect(bounty.milestoneId).toBe("milestone-789");

    const rawWithNestedMilestoneObject: RawBounty = {
      id: "bounty-3",
      amount: "500",
      asset: "USDC",
      difficulty: "expert",
      status: "claimed",
      deadline: null,
      escrowId: null,
      issue: {
        number: 102,
        title: "Nested Milestone Issue",
        body: "Description",
        labels: [],
        milestone: {
          id: "milestone-nested-1",
        },
      },
    };

    const bountyNested = adaptBounty(rawWithNestedMilestoneObject);
    expect(bountyNested.milestoneId).toBe("milestone-nested-1");
  });

  it("sets milestoneId to undefined when absent or null", () => {
    const raw: RawBounty = {
      id: "bounty-4",
      amount: "50",
      asset: "USDC",
      difficulty: "beginner",
      status: "open",
      deadline: null,
      escrowId: null,
      milestoneId: null,
      milestone: null,
      issue: {
        number: 103,
        title: "Standalone Issue",
        body: null,
        labels: [],
        milestoneId: null,
        milestone: null,
      },
    };

    const bounty = adaptBounty(raw);
    expect(bounty.milestoneId).toBeUndefined();
    expect(bounty.escrowId).toBeUndefined();
  });
});
