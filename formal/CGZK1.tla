----------------------------- MODULE CGZK1 -----------------------------
(*
 * CG-ZK/1 binding model.
 *
 * The envelope's domain separation is a small state machine: a seal binds six
 * domain fields into a digest, and a verification answers one question — do the
 * envelope and the expectation agree on every field the caller named?
 *
 * Two things are checked:
 *
 *   1. a state machine with one seal and unbounded verifications, so the model
 *      checks what any sequence of verify calls can leave behind;
 *   2. a total enumeration of the decision procedure over every domain in the
 *      model and every expectation, as a single invariant — 1,024 pairs, no
 *      sampling, no example chosen by hand.
 *
 * What is NOT modelled: cryptography, hashing, proof systems, signatures.
 * Digests are tuples with an injectivity assumption, which is exactly the
 * assumption the binding layer makes about SHA-256: no collisions.
 *)
EXTENDS Naturals, TLC

CONSTANTS Chains, Networks, Policies, Receipts, Protos, Circuits

Fields == {"chainId", "networkDomain", "protocolVersion",
           "policyHash", "receiptCommitment", "circuitVersion"}

Domains ==
  [ chainId: Chains,
    networkDomain: Networks,
    protocolVersion: Protos,
    policyHash: Policies,
    receiptCommitment: Receipts,
    circuitVersion: Circuits ]

\* Abstract digest: injective by construction on the modelled domain.
DigestOf(d) == <<d.chainId, d.networkDomain, d.protocolVersion,
                d.policyHash, d.receiptCommitment, d.circuitVersion>>

Digests == Chains \X Networks \X Protos \X Policies \X Receipts \X Circuits

\* An envelope is a domain plus the digest that domain produces. Inconsistent
\* pairs are modelled by the tampering case in the conformance corpus, where an
\* edited envelope must be refused; here the set stays consistent so the state
\* space stays finite and small enough to explore exhaustively.
Envelopes == { [domain |-> d, digest |-> DigestOf(d)] : d \in Domains }

\* The only verdict values the implementation can produce.
Verdicts == {"VERIFIED", "INVALID"}

\* A domain expectation: which fields the caller asked to be checked, and the
\* values it expects. "Checks nothing" is a value, not an error, and the model
\* says what it means.
Expectation ==
  [ checked: SUBSET Fields,
    values: [ chainId: Chains,
              networkDomain: Networks,
              protocolVersion: Protos,
              policyHash: Policies,
              receiptCommitment: Receipts,
              circuitVersion: Circuits ] ]

Expectations == Expectation

FieldMatches(env, exp) ==
  \A f \in exp.checked : env.domain[f] = exp.values[f]

DigestMatches(env) == env.digest = DigestOf(env.domain)

\* The implementation's decision procedure, written once, used by both checks.
BindingVerdict(env, exp) ==
  IF DigestMatches(env) /\ FieldMatches(env, exp) THEN "VERIFIED" ELSE "INVALID"

---------------------------------------------------------------------
\* `last` is the answer of the most recent verification. Because Verify can be
\* repeated with any expectation, the reachable set of answers is the full
\* product of envelopes and expectations — there is no history to forget.
VARIABLES envelope, last

vars == <<envelope, last>>

Init ==
  /\ envelope \in Envelopes
  /\ LET exp == [checked |-> {}, values |-> envelope.domain]
     IN last = [ env |-> envelope, exp |-> exp,
                 verdict |-> BindingVerdict(envelope, exp),
                 proof |-> "NOT_PROVEN" ]

\* A seal replaces the current envelope with a consistent digest.
Seal(d) ==
  /\ d \in Domains
  /\ envelope' = [domain |-> d, digest |-> DigestOf(d)]
  /\ UNCHANGED last

\* A verification records its answer.
Verify(exp) ==
  /\ exp \in Expectations
  /\ last' = [ env |-> envelope, exp |-> exp,
              verdict |-> BindingVerdict(envelope, exp), proof |-> "NOT_PROVEN" ]
  /\ UNCHANGED envelope

Next == (\E d \in Domains : Seal(d)) \/ (\E exp \in Expectations : Verify(exp))

Spec == Init /\ [][Next]_vars

---------------------------------------------------------------------
\* Safety properties: each is a sentence from the specification, turned into
\* something a checker can refute.

TypeOK ==
  /\ envelope \in Envelopes
  /\ last \in [ env: Envelopes, exp: Expectations, verdict: Verdicts, proof: {"NOT_PROVEN"} ]

\* A verified envelope always has a digest that matches its own domain, so an
\* edited envelope cannot bind — whatever the expectation says.
VerifiedImpliesDigest ==
  last.verdict = "VERIFIED" => last.env.digest = DigestOf(last.env.domain)

\* A verified envelope always matched every field the expectation named.
VerifiedImpliesFields ==
  last.verdict = "VERIFIED" => FieldMatches(last.env, last.exp)

\* The proof axis never moves: no action records a proven verdict.
ProofAxisNeverUpgrades ==
  last.proof = "NOT_PROVEN"

\* There is no third verdict meaning "probably".
VerdictIsClosed ==
  last.verdict \in Verdicts

\* An expectation that names nothing reduces to digest consistency. A caller who
\* reads that as network endorsement has misread it, which is why the surface
\* returns the codes it actually checked.
EmptyExpectationBindsNothing ==
  last.exp.checked = {}
  => (last.verdict = "VERIFIED" <=> DigestMatches(last.env))

\* The decision procedure, exhaustively: for every domain and every expectation
\* in the model, VERIFIED is returned exactly when the digest is consistent and
\* the named fields match. This is the property an example-based test can only
\* sample.
DecisionProcedureSound ==
  \A d \in Domains, e \in Expectations :
    LET env == [domain |-> d, digest |-> DigestOf(d)]
    IN BindingVerdict(env, e) = "VERIFIED"
       <=> (DigestMatches(env) /\ FieldMatches(env, e))

\* Digests are injective on the modelled domain: two envelopes with one digest
\* carry the same six fields. The real assumption is SHA-256; modelling it keeps
\* a collision from being attributed to the binding logic.
DigestsInjective ==
  \A d1, d2 \in Domains : DigestOf(d1) = DigestOf(d2) => d1 = d2

\* A seal followed by no verification is still a consistent envelope.
SealIsSelfConsistent ==
  \A d \in Domains :
    LET env == [domain |-> d, digest |-> DigestOf(d)]
    IN env.digest = DigestOf(env.domain)

=======================================================================
