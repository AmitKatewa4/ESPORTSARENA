// Simple single-elimination bracket generator.
// Returns the list of matches to create (round, matchNumber, sideA?, sideB?).

export type Seed = { id: string; name: string };

export type BracketMatch = {
  round: number;
  matchNumber: number;
  sideAId: string | null;
  sideBId: string | null;
};

function nextPow2(n: number) {
  return 1 << Math.ceil(Math.log2(Math.max(2, n)));
}

export function generateSingleElim(seeds: Seed[]): BracketMatch[] {
  const size = nextPow2(seeds.length);
  // Pad with byes (null) up to size
  const slots: (Seed | null)[] = [...seeds];
  while (slots.length < size) slots.push(null);

  const matches: BracketMatch[] = [];
  // Round 1 pairs: 1 vs N, 2 vs N-1, ...
  for (let i = 0; i < size / 2; i++) {
    const a = slots[i];
    const b = slots[size - 1 - i];
    matches.push({
      round: 1,
      matchNumber: i + 1,
      sideAId: a?.id ?? null,
      sideBId: b?.id ?? null,
    });
  }

  // Empty placeholder matches for later rounds
  let teamsInRound = size / 2;
  let round = 2;
  while (teamsInRound > 1) {
    teamsInRound = teamsInRound / 2;
    for (let i = 0; i < teamsInRound; i++) {
      matches.push({
        round,
        matchNumber: i + 1,
        sideAId: null,
        sideBId: null,
      });
    }
    round++;
  }
  return matches;
}

export function generateRoundRobin(seeds: Seed[]): BracketMatch[] {
  const matches: BracketMatch[] = [];
  let num = 1;
  for (let i = 0; i < seeds.length; i++) {
    for (let j = i + 1; j < seeds.length; j++) {
      matches.push({
        round: 1,
        matchNumber: num++,
        sideAId: seeds[i].id,
        sideBId: seeds[j].id,
      });
    }
  }
  return matches;
}
