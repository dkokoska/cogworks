import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateEccEcdh,
  evaluateLweLattice,
  evaluateShamirSharing,
  evaluateZkpProtocol,
} from "../src/factories/zkcrypto/zkcryptoMath";

describe("zkcrypto simulation kernels", () => {
  it("ECDH over F_97 locks matching shared secret and verifies cyclic −G negation + Eve guess", () => {
    const std = evaluateEccEcdh({ aliceSecret: 17, bobSecret: 41, eveGuess: 12 });
    assert.equal(std.curvePoints.length, 88);
    assert.equal(std.sharedMatch, true);
    assert.equal(std.eveCracked, false);

    const wrap = evaluateEccEcdh({ aliceSecret: 88, bobSecret: 19, eveGuess: 5 });
    assert.deepEqual(wrap.alicePub, { x: 0, y: 95 });

    const eve = evaluateEccEcdh({ aliceSecret: 23, bobSecret: 54, eveGuess: 23 });
    assert.equal(eve.eveCracked, true);
  });

  it("Shamir Secret Sharing reconstructs exact f(0) at k shares and emits 3 rival curves with 0 bits leaked at k-1", () => {
    const exact = evaluateShamirSharing({
      secret: 42,
      threshold: 3,
      totalShares: 5,
      activeIndices: [1, 2, 3],
      seed: 1337,
    });
    assert.equal(exact.isExactRecovery, true);
    assert.equal(exact.recoveredSecret, 42);
    assert.equal(exact.rivalCurves.length, 0);

    const short = evaluateShamirSharing({
      secret: 42,
      threshold: 3,
      totalShares: 5,
      activeIndices: [1, 2],
      seed: 1337,
    });
    assert.equal(short.isExactRecovery, false);
    assert.equal(short.recoveredSecret, null);
    assert.equal(short.rivalCurves.length, 3);
    assert.equal(short.entropyRemainingBits, 8.01);
  });

  it("3-Coloring ZKP passes honest provers with 0 leakage and exposes cheaters via challenge rounds", () => {
    const honest = evaluateZkpProtocol({ honestProver: true, rounds: 20, seed: 42 });
    assert.equal(honest.accepted, true);
    assert.equal(honest.caughtRound, null);
    assert.equal(honest.leakageBits, 0);

    const cheater = evaluateZkpProtocol({ honestProver: false, rounds: 25, seed: 42 });
    assert.equal(cheater.accepted, false);
    assert.equal(cheater.caughtRound, 3);

    const lucky = evaluateZkpProtocol({ honestProver: false, rounds: 3, seed: 19 });
    assert.equal(lucky.accepted, true);
    assert.equal(lucky.caughtRound, null);
  });

  it("LWE lattice Babai CVP separates orthogonal vs skewed bases and distinguishes Goldilocks vs linear/wrap noise", () => {
    const good = evaluateLweLattice({ basisMode: "good", noiseSigma: 1.4, seed: 42 });
    assert.equal(good.babaiRecovered, true);
    assert.equal(good.regime, "goldilocks_secure");
    assert.equal(good.decryptionErrorPct, 0);

    const bad = evaluateLweLattice({ basisMode: "bad", noiseSigma: 1.4, seed: 42 });
    assert.equal(bad.babaiRecovered, false);
    assert.ok(bad.hadamardRatio < 0.1, `expected skewed Hadamard < 0.1, got ${bad.hadamardRatio}`);

    const zero = evaluateLweLattice({ basisMode: "good", noiseSigma: 0.0, seed: 42 });
    assert.equal(zero.regime, "insecure_linear_break");

    const wrapFail = evaluateLweLattice({ basisMode: "good", noiseSigma: 5.2, seed: 42 });
    assert.equal(wrapFail.regime, "decryption_wrap_failure");
    assert.ok(wrapFail.decryptionErrorPct > 15, `expected high wrap error, got ${wrapFail.decryptionErrorPct}`);
  });
});
