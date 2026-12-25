package reactable

import (
	"testing"

	"github.com/genshinsim/gcsim/pkg/core"
	"github.com/genshinsim/gcsim/pkg/core/attributes"
	"github.com/genshinsim/gcsim/pkg/core/info"
	"github.com/genshinsim/gcsim/pkg/target"
)

type testPolestarEnemy struct {
	*testTarget
}

func (e *testPolestarEnemy) MaxHP() float64                         { return 0 }
func (e *testPolestarEnemy) HP() float64                            { return 0 }
func (e *testPolestarEnemy) ApplyHitlag(factor, dur float64)        {}
func (e *testPolestarEnemy) QueueEnemyTask(f func(), delay int)     {}
func (e *testPolestarEnemy) AddStatus(key string, dur int, hl bool) {}
func (e *testPolestarEnemy) AddResistMod(mod info.ResistMod)        {}
func (e *testPolestarEnemy) AddDefMod(mod info.DefMod)              {}
func (e *testPolestarEnemy) DeleteStatus(key string)                {}
func (e *testPolestarEnemy) DeleteResistMod(key string)             {}
func (e *testPolestarEnemy) DeleteDefMod(key string)                {}
func (e *testPolestarEnemy) StatusIsActive(key string) bool         { return false }
func (e *testPolestarEnemy) ResistModIsActive(key string) bool      { return false }
func (e *testPolestarEnemy) DefModIsActive(key string) bool         { return false }
func (e *testPolestarEnemy) StatusExpiry(key string) int            { return 0 }

func testCoreWithPolestarEnemy() *core.Core {
	c := testCore()
	e := &testPolestarEnemy{testTarget: &testTarget{}}
	e.Target = target.New(c, info.Point{X: 0, Y: 0}, 1)
	e.Reactable = &Reactable{}
	e.Init(e, c)
	c.Combat.AddEnemy(e)
	return c
}

func TestPolestarFieldAnastasyaRetriggerPreservesStacks(t *testing.T) {
	c := testCoreWithPolestarEnemy()
	c.Flags.Custom[StellarConductEnableKey] = 1
	c.Flags.Custom["lab-anastasya"] = 1
	if err := c.Init(); err != nil {
		t.Fatalf("error initializing core: %v", err)
	}

	// Spawn Polestar Field with Cryo + Electro.
	c.QueueAttackEvent(makeAOEAttack(attributes.Cryo, 25), 0)
	advanceCoreFrame(c)
	c.QueueAttackEvent(makeAOEAttack(attributes.Electro, 25), 0)
	advanceCoreFrame(c)

	if got := c.Flags.Custom[PolestarFieldStacksKey]; got != 1 {
		t.Fatalf("expected initial PolestarFieldStacksKey=1 with lab-anastasya, got %v", got)
	}

	// Record Cryo/Electro hits spaced > sscStackICDDur (6 frames), including mid-cycle Stellar-Conduct re-triggers.
	// Stay inside sscThinkInterval (240 frames).
	for range 2 {
		advanceCoreFrameMultiple(c, 19)
		c.QueueAttackEvent(makeAOEAttack(attributes.Cryo, 25), 0)
		advanceCoreFrame(c)
		advanceCoreFrameMultiple(c, 19)
		c.QueueAttackEvent(makeAOEAttack(attributes.Electro, 25), 0)
		advanceCoreFrame(c)
	}

	if got := c.Flags.Custom[PolestarFieldStacksKey]; got != 1 {
		t.Fatalf("expected PolestarFieldStacksKey to remain 1 mid-cycle after re-trigger, got %v", got)
	}
	recordedMid := c.Flags.Custom[sscRecordKey]
	if recordedMid < 4 {
		t.Fatalf("expected sscRecordKey >= 4 mid-cycle (not wiped by re-trigger), got %v", recordedMid)
	}

	// Advance past the 4s (240-frame) think interval from spawn (we spent 4*20 = 80 frames above).
	advanceCoreFrameMultiple(c, sscThinkInterval-80+2)

	if got := c.Flags.Custom[PolestarFieldStacksKey]; got < 5 {
		t.Fatalf("expected PolestarFieldStacksKey >= 5 after 4s tick (recorded + 1), got %v", got)
	}
}

func TestPolestarFieldExpiryUnsubscribesAndClearsRecorded(t *testing.T) {
	c := testCoreWithPolestarEnemy()
	c.Flags.Custom[StellarConductEnableKey] = 1
	if err := c.Init(); err != nil {
		t.Fatalf("error initializing core: %v", err)
	}

	// Spawn Polestar Field.
	c.QueueAttackEvent(makeAOEAttack(attributes.Cryo, 25), 0)
	advanceCoreFrame(c)
	c.QueueAttackEvent(makeAOEAttack(attributes.Electro, 25), 0)
	advanceCoreFrame(c)

	// Record one Cryo hit so sscRecordKey > 0 before expiry.
	advanceCoreFrameMultiple(c, 20)
	c.QueueAttackEvent(makeAOEAttack(attributes.Cryo, 25), 0)
	advanceCoreFrame(c)
	if got := c.Flags.Custom[sscRecordKey]; got < 1 {
		t.Fatalf("expected sscRecordKey >= 1 before expiry, got %v", got)
	}

	// Advance past sscFieldDur (360 frames) without re-triggering so OnExpiry fires.
	advanceCoreFrameMultiple(c, sscFieldDur+5)

	if got := c.Flags.Custom[sscRecordKey]; got != 0 {
		t.Fatalf("expected sscRecordKey=0 after Polestar Field expiry, got %v", got)
	}

	// Applying Cryo after expiry must not increment sscRecordKey (listener must be unsubscribed).
	c.QueueAttackEvent(makeAOEAttack(attributes.Cryo, 25), 0)
	advanceCoreFrame(c)
	advanceCoreFrameMultiple(c, 20)
	c.QueueAttackEvent(makeAOEAttack(attributes.Cryo, 25), 0)
	advanceCoreFrame(c)

	if got := c.Flags.Custom[sscRecordKey]; got != 0 {
		t.Fatalf("expected sscRecordKey to stay 0 after expiry (unsubscribed), got %v", got)
	}
}

func TestLcAndLcrExtraHitKeysDistinct(t *testing.T) {
	if LcExtraHitOverride == LcrExtraHitOverride {
		t.Fatalf("LcExtraHitOverride and LcrExtraHitOverride must be distinct, both are %q", LcExtraHitOverride)
	}
}
