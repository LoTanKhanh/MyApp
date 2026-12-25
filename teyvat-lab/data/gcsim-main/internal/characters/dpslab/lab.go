// DPS Lab additions: experimental single-cycle models. All timing in frames.
package dpslab

import (
	"github.com/genshinsim/gcsim/internal/frames"
	tmpl "github.com/genshinsim/gcsim/internal/template/character"
	"github.com/genshinsim/gcsim/pkg/core"
	"github.com/genshinsim/gcsim/pkg/core/action"
	a "github.com/genshinsim/gcsim/pkg/core/attacks"
	b "github.com/genshinsim/gcsim/pkg/core/attributes"
	"github.com/genshinsim/gcsim/pkg/core/combat"
	"github.com/genshinsim/gcsim/pkg/core/event"
	"github.com/genshinsim/gcsim/pkg/core/info"
	"github.com/genshinsim/gcsim/pkg/core/keys"
	ch "github.com/genshinsim/gcsim/pkg/core/player/character"
	"github.com/genshinsim/gcsim/pkg/modifier"
	"github.com/genshinsim/gcsim/pkg/reactable"
)

const (
	ana = keys.Anastasya
	dan = keys.Danica
	ves = keys.Vesna
	ss  = a.AttackTagDirectStellarSwirl
	sc  = a.AttackTagDirectStellarConduct
	e   = a.AttackTagElementalArt
	q   = a.AttackTagElementalBurst
	n   = a.AttackTagNormal
)

type unit struct {
	*tmpl.Character
	k                                                                            keys.Char
	stance, ult, phase, stacks, last, lastWill, will, started, expires, crownGen int
	hold, guard                                                                  bool
}

func init() {
	for k := range tables {
		core.RegisterCharFunc(k, newUnit)
	}
}
func newUnit(s *core.Core, w *ch.CharWrapper, p info.CharacterProfile) error {
	c := &unit{Character: tmpl.NewWithWrapper(s, w), k: w.Base.Key, last: -900}
	c.EnergyMax = 60
	c.NormalHitNum = 4
	c.SkillCon = 5
	c.BurstCon = 3
	if c.k == ana {
		c.EnergyMax = 50
		c.NormalHitNum = 5
	}
	if c.k == ves {
		c.NormalHitNum = 6
		c.SkillCon = 3
		c.BurstCon = 5
	}
	w.Character = c
	return nil
}
func stat(x *ch.CharWrapper, key string, t int, m []float64) {
	x.AddStatMod(ch.StatMod{Base: modifier.NewBase(key, t), AffectedStat: b.NoStat, Amount: func() []float64 { return m }})
}
func blank() []float64           { return make([]float64, b.EndStatType) }
func stellar(t a.AttackTag) bool { return t == ss || t == sc || t == a.AttackTagReactionStellarSwirl }
func (c *unit) pol() bool        { return c.StatusIsActive(reactable.PolestarFieldKey) }
func (c *unit) wind() bool       { return c.StatusIsActive(reactable.RadianceSwirlKey) && !c.pol() }
func (c *unit) Init() error {
	s := c.Core
	if c.k != ves {
		s.Flags.Custom[reactable.StellarConductEnableKey] = 1
	}
	if c.k != dan {
		s.Flags.Custom[reactable.StellarSwirlEnableKey] = 1
	}
	if c.k == ana && c.Base.Ascension >= 4 {
		s.Flags.Custom["lab-anastasya"] = 1
	}
	f := func(args ...any) {
		atk := args[1].(*info.AttackEvent)
		tag := atk.Info.AttackTag
		if stellar(tag) && !(c.k == ves && tag == sc || c.k == dan && tag != sc) {
			atk.Info.BaseDmgBonus += min(c.TotalAtk()*0.00007, 0.14)
		}
		if c.k == dan && c.stance > s.F && atk.Info.ActorIndex == s.Player.Active() && c.Index() != s.Player.Active() && (atk.Info.Element == b.Cryo || atk.Info.Element == b.Electro) {
			if c.will == 0 || s.F-c.lastWill >= 6 {
				c.will++
				c.lastWill = s.F
			}
			if s.F-c.last >= 90 {
				c.last = s.F
				c.hit("Storm Anchor", e, b.Electro, c.E(4), 6)
			}
		}
	}
	s.Events.Subscribe(event.OnEnemyHit, f, "lab-"+c.k.String())
	s.Events.Subscribe(event.OnSpecialReactionContrib, func(args ...any) {
		if args[1].(*info.AttackEvent).Info.AttackTag == a.AttackTagReactionStellarSwirl && c.k != dan {
			f(args...)
		}
	}, "lab-r"+c.k.String())
	s.Events.Subscribe(event.OnCharacterSwap, func(args ...any) {
		if c.k == dan && s.Player.Active() == c.Index() && c.stance > s.F && c.will >= 2 && !c.guard {
			c.guard = true
			if c.Base.Ascension >= 4 {
				m := blank()
				m[b.ATKP] = .2
				stat(c.CharWrapper, "danica-a4", c.stance-s.F, m)
			}
			c.direct("Will to Protect", c.E(2), 0, 4)
			if c.Base.Cons >= 1 {
				c.AddEnergy("Danica C1", 20)
			}
		}
		if c.k == ana && args[0].(int) == c.Index() && c.ult > s.F && !c.hold {
			c.accolades(1)
		}
	}, "lab-s"+c.k.String())
	if c.k == ves && c.Base.Ascension >= 4 {
		m := blank()
		for _, x := range s.Player.Chars() {
			if x.Base.Element == b.Cryo || x.Base.Element == b.Anemo {
				m[b.ATKP] += .06
			} else {
				m[b.EM] += 25
			}
		}
		c.AddStatMod(ch.StatMod{Base: modifier.NewBase("vesna-a4", -1), AffectedStat: b.NoStat, Amount: func() []float64 {
			if c.wind() {
				return m
			}
			return nil
		}})
	}
	return nil
}
func (c *unit) accolades(mode int) {
	if c.Base.Ascension < 1 {
		return
	}
	party := c.Core.Player.Chars()
	for _, x := range party {
		m := blank()
		v := 1.0
		if mode == 1 && len(party) > 1 {
			if x.Index() == c.Index() {
				if c.Base.Cons == 0 {
					v = 0
				}
			} else {
				v += 1 / float64(len(party)-1)
				if c.Base.Cons >= 1 {
					v += 2 / float64(len(party)-1)
				}
			}
		}
		if mode == 2 {
			if x.Index() == c.Index() {
				v = float64(len(party))
			} else if c.Base.Cons == 0 {
				v = 0
			}
		}
		m[b.CD] = .12 * v
		if c.Base.Cons >= 1 {
			if x.Base.Element == b.Cryo {
				m[b.ATKP] = .15 * v
			} else {
				m[b.EM] = 60 * v
			}
		}
		stat(x, "anastasya-a1", max(1, c.started+1200-c.Core.F), m)
	}
}
func (c *unit) E(i int) float64 { return tables[c.k][1][i][c.TalentLvlSkill()] }
func (c *unit) Q(i int) float64 { return tables[c.k][2][i][c.TalentLvlBurst()] }
func (c *unit) direct(name string, v, w float64, d int) {
	if c.wind() && c.k != dan {
		c.hit(name+" (Stellar Swirl)", ss, c.Base.Element, w, d)
	} else {
		c.hit(name+" (Stellar-Conduct)", sc, c.Base.Element, v, d)
	}
}
func (c *unit) hit(name string, tag a.AttackTag, el b.Element, v float64, d int) {
	ai := info.AttackInfo{ActorIndex: c.Index(), Abil: name, AttackTag: tag, ICDTag: a.ICDTagNone, ICDGroup: a.ICDGroupDefault, StrikeType: a.StrikeTypeDefault, Element: el, Durability: 25, Mult: v}
	if tag == n && c.k != ana {
		ai.ICDTag = a.ICDTagNormalAttack
	}
	if tag == q && c.k == dan || tag == q && c.k == ves {
		ai.ICDTag = a.ICDTagElementalBurst
	}
	if name == "Storm Anchor" || name == "Doom" {
		ai.ICDTag = a.ICDTagElementalArt
	}
	if stellar(tag) {
		ai.IgnoreDefPercent = 1
		ai.Durability = 0
	}
	c.QueueCharTask(func() { c.Core.QueueAttack(ai, combat.NewCircleHitOnTarget(c.Core.Combat.Player(), nil, 8), 0, 0) }, d)
}
func anim(st action.AnimationState, delay int) (action.Info, error) {
	return action.Info{Frames: frames.NewAbilFunc(frames.InitAbilSlice(delay)), AnimationLength: delay, CanQueueAfter: delay - 1, State: st}, nil
}
func (c *unit) crown(gen int) {
	if gen != c.crownGen || c.hold || c.Core.F >= c.stance {
		return
	}
	c.hit("Palestar Crown", e, b.Cryo, c.E(3), 0)
	if c.pol() || c.wind() {
		c.direct("Palestar Crown", c.E(4), c.E(5), 5)
	} else {
		c.hit("Palestar Crown", e, b.Cryo, c.E(3), 5)
	}
	if c.ult > c.Core.F {
		c.direct("To the New World", c.Q(3), c.Q(4), 9)
	}
	c.QueueCharTask(func() { c.crown(gen) }, 120)
}
func (c *unit) blade(name string, tag a.AttackTag, v, w float64, d int) {
	c.QueueCharTask(func() {
		bonus := 1.
		if c.Base.Ascension >= 1 {
			bonus += .1 * float64(min(c.stacks, 6))
		}
		if c.wind() {
			c.direct(name, 0, w*bonus, 0)
		} else {
			c.hit(name, tag, b.Anemo, v*bonus, 0)
		}
	}, d)
}
func (c *unit) ActionReady(a action.Action, p map[string]int) (bool, action.Failure) {
	if a == action.ActionSkill {
		f := c.Core.F
		if (c.k == ana && c.ult > f && c.phase < 3) || (c.k == dan && c.stance > f) || (c.k == ves && c.stance > f) {
			return true, action.NoFailure
		}
	}
	return c.Character.ActionReady(a, p)
}
func (c *unit) Skill(p map[string]int) (action.Info, error) {
	f := c.Core.F
	switch c.k {
	case ana:
		if c.ult > f && c.phase < 3 {
			c.phase++
			if !c.hold {
				c.direct("Triumph", c.Q(5), c.Q(6), 27)
				c.phase = 3
			} else {
				if c.phase == 1 {
					for j := 0; j < 5; j++ {
						c.hit("Doom", e, b.Cryo, c.Q(9), 7+j*4)
					}
				}
				c.direct("Doom", c.Q(8+c.phase*2), c.Q(9+c.phase*2), 30)
			}
			return anim(action.SkillState, 43)
		}
		c.SetCD(action.ActionSkill, 900)
		c.started = f
		c.crownGen++
		c.hold = p["hold"] != 0
		c.phase = 0
		c.accolades(0)
		if c.hold {
			c.stance = f + 900
			c.hit("Blessing of Honor", e, b.Cryo, c.E(2), 27)
			return anim(action.SkillState, 50)
		}
		c.stance = f + 1215
		c.hit("Blessing of Love", e, b.Cryo, c.E(1), 14)
		gen := c.crownGen
		c.QueueCharTask(func() { c.crown(gen) }, 134)
	case dan:
		if c.stance > f {
			c.direct("Will to Purge", c.E(3), 0, 24)
		} else {
			c.SetCD(action.ActionSkill, 1080)
			c.stance = f + 1500
			c.guard = false
			c.will = 0
			c.hit("Scouring Anchor", e, b.Electro, c.E(1), 18)
			c.QueueCharTask(c.shred, 18)
		}
	case ves:
		if c.stance <= f {
			c.SetCD(action.ActionSkill, 1080)
			c.stance = f + 900
			c.phase = 0
			c.stacks = 0
			c.hit("Art of Victory", e, b.Anemo, c.E(1), 15)
		} else {
			c.phase++
			c.stacks++
			if c.phase <= 2 {
				c.hit("Windborne Sword", e, b.Anemo, c.E(c.phase+1), 15)
			}
			if c.phase == 2 {
				c.blade("Spirit Blade II", e, c.E(4), c.E(5), 25)
			}
			if c.phase >= 3 {
				for j := 0; j < 4; j++ {
					c.blade("Spirit Blade III", e, c.E(6), c.E(7), 10+j*5)
				}
				c.blade("Spirit Blade Final", e, c.E(8), c.E(9), 34)
				if c.phase >= 5 && c.Base.Cons == 0 || c.phase >= 6 {
					c.stance = 0
				}
				return anim(action.SkillState, 47)
			}
		}
	}
	return anim(action.SkillState, 38)
}
func (c *unit) shred() {
	if c.Base.Ascension < 1 || c.stance <= c.Core.F {
		return
	}
	for _, x := range c.Core.Combat.EnemiesWithinArea(combat.NewCircleHitOnTarget(c.Core.Combat.Player(), nil, 9), nil) {
		for _, el := range []b.Element{b.Cryo, b.Electro} {
			v := -.30
			if !c.pol() {
				v = -.15
				if el == b.Cryo {
					continue
				}
			}
			x.AddResistMod(info.ResistMod{Base: modifier.NewBase("danica-a1-"+el.String(), 18), Ele: el, Value: v})
		}
	}
	c.QueueCharTask(c.shred, 15)
}
func (c *unit) Burst(p map[string]int) (action.Info, error) {
	c.ConsumeEnergy(5)
	if c.k != ves {
		c.SetCD(action.ActionBurst, 1080)
	}
	f := c.Core.F
	switch c.k {
	case ana:
		c.phase = 0
		if c.hold {
			c.ult = f + 840
			c.stance = max(c.stance, f) + 840
			c.accolades(2)
			c.direct("Evernight", c.Q(7), c.Q(8), 77)
		} else {
			c.ult = f + 1200
			c.stance = max(c.stance, f) + 1200
			c.hit("New World", q, b.Cryo, c.Q(1), 67)
			for _, x := range c.Core.Player.Chars() {
				x.AddReactBonusMod(ch.ReactBonusMod{Base: modifier.NewBase("anastasya-q", 1200), Amount: func(ai info.AttackInfo) float64 {
					if stellar(ai.AttackTag) {
						return c.Q(2)
					}
					return 0
				}})
			}
		}
	case dan:
		for j, i := range []int{1, 3, 3, 3, 4} {
			c.hit("Rite to Cleanse", q, b.Electro, c.Q(i), 32+j*13)
		}
		if c.pol() {
			c.direct("Rite I", c.Q(2), 0, 32)
			c.direct("Rite V", c.Q(5), 0, 84)
			if c.guard {
				m := blank()
				m[b.ATK] = min(c.TotalAtk()*c.Q(6), c.Q(7))
				if c.Base.Cons >= 1 {
					m[b.ATK] *= 2
				}
				if dur := min(1200, c.stance-f); dur > 0 {
					for _, x := range c.Core.Player.Chars() {
						stat(x, "danica-q", dur, m)
					}
				}
			}
		}
	case ves:
		c.stacks++
		c.SetCD(action.ActionBurst, 900)
		for i := 0; i < min(6, max(1, p["hits"])); i++ {
			c.blade("For the Tsaritsa", q, c.Q(1), c.Q(2), 54+i*7)
		}
	}
	return anim(action.BurstState, 100)
}
func (c *unit) Attack(p map[string]int) (action.Info, error) {
	i := c.NormalCounter
	defer c.AdvanceNormalIndex()
	v := tables[c.k][0][i+1][c.TalentLvlAttack()]
	el := b.Physical
	num := 1
	dur := 32
	if i == 2 {
		num = 2
	}
	if c.stance > c.Core.F {
		el = c.Base.Element
		switch c.k {
		case ana:
			if c.hold {
				num = []int{1, 2, 1, 3, 3}[i]
				dur = []int{28, 32, 37, 43, 48}[i]
				v = c.E(6 + i)
				if c.pol() || c.wind() {
					num--
					c.direct("Dolgomernoye", c.E(11+2*i), c.E(12+2*i), dur-7)
				}
			} else {
				el = b.Physical
			}
		case dan:
			v = c.E(7 + i)
		case ves:
			c.hit("Wind Pinion", e, b.Anemo, c.E(10), 18)
		}
	}
	for j := 0; j < num; j++ {
		c.hit("Normal", n, el, v, 10+j*5)
	}
	return anim(action.NormalAttackState, dur)
}
func (c *unit) ChargeAttack(p map[string]int) (action.Info, error) {
	if c.k != ves {
		return c.Attack(p)
	}
	el := b.Physical
	if c.stance > c.Core.F {
		el = b.Anemo
		c.hit("Wind Pinion", e, b.Anemo, c.E(10), 20)
	}
	c.hit("Charge", a.AttackTagExtra, el, tables[c.k][0][7][c.TalentLvlAttack()], 22)
	return anim(action.ChargeAttackState, 42)
}

type gear struct {
	idx, count int
	start      func()
}

func (g *gear) SetIndex(i int) { g.idx = i }
func (g *gear) GetCount() int  { return g.count }
func (g *gear) Init() error {
	if g.start != nil {
		g.start()
	}
	return nil
}
func init() {
	for _, key := range []keys.Set{keys.Epochaladvent, keys.Empyreansojourn} {
		core.RegisterSetFunc(key, func(s *core.Core, x *ch.CharWrapper, count int, param map[string]int) (info.Set, error) {
			m := blank()
			keystr := key.String() + x.Base.Key.String()
			if count >= 2 {
				if key == keys.Epochaladvent {
					m[b.ATKP] = .18
				} else {
					m[b.ER] = .20
				}
				stat(x, keystr, -1, m)
			}
			if count >= 4 {
				stacks := 0
				if key == keys.Epochaladvent {
					f := func(args ...any) {
						if s.Player.Active() == x.Index() {
							stacks = min(2, stacks+1)
						}
					}
					s.Events.Subscribe(event.OnSkill, f, keystr)
					s.Events.Subscribe(event.OnBurst, f, keystr)
					s.Events.Subscribe(event.OnAttack, f, keystr)
					elapsed := 0
					var tick func()
					tick = func() {
						if stacks > 0 && s.Player.Active() == x.Index() {
							elapsed++
							if elapsed >= 180 {
								stacks--
								elapsed = 0
							}
						}
						x.QueueCharTask(tick, 1)
					}
					x.QueueCharTask(tick, 1)
					s.Events.Subscribe(event.OnSpecialReactionContrib, func(args ...any) {
						if at := args[1].(*info.AttackEvent); stacks > 0 && at.Info.ActorIndex == x.Index() && at.Info.Element == b.Cryo && at.Info.AttackTag == a.AttackTagReactionStellarSwirl {
							at.Snapshot.Stats[b.CR] += .4
						}
					}, keystr+"-r")
				}
				x.AddAttackMod(ch.AttackMod{Base: modifier.NewBase(keystr+"-4", -1), Amount: func(at *info.AttackEvent, t info.Target) []float64 {
					u := blank()
					tag := at.Info.AttackTag
					if key == keys.Epochaladvent {
						if stacks == 0 || at.Info.Element != b.Cryo {
							return nil
						}
						u[b.CR] = .2
						if stellar(tag) {
							u[b.CR] = .4
						}
					} else {
						if tag != e && tag != q && tag != a.AttackTagElementalArtHold {
							return nil
						}
						u[b.DmgP] = .25
					}
					return u
				}})
			}
			return &gear{count: count}, nil
		})
	}
	for _, key := range []keys.Weapon{keys.Silverdawn, keys.Torrentsofspring} {
		core.RegisterWeaponFunc(key, func(s *core.Core, x *ch.CharWrapper, p info.WeaponProfile) (info.Weapon, error) {
			scale := 1 + .25*float64(p.Refine-1)
			id := key.String() + x.Base.Key.String()
			g := &gear{}
			if key == keys.Silverdawn {
				atkCD := 0.40 + 0.12*float64(p.Refine-1)
				energyGain := 10.0 + 0.5*float64(p.Refine-1)
				expiry, extra, last, energy := 0, 0, -600, -1800
				f := func(args ...any) {
					if s.Player.Active() == x.Index() {
						expiry = s.F + 360
						extra = 0
					}
				}
				s.Events.Subscribe(event.OnSkill, f, id)
				s.Events.Subscribe(event.OnBurst, f, id)
				trigger := func(tag a.AttackTag) {
					if !stellar(tag) {
						return
					}
					if s.F-energy >= 1080 {
						energy = s.F
						x.AddEnergy(id, energyGain)
					}
					if s.F < expiry && extra < 8 && s.F-last >= 6 {
						expiry += 180
						extra++
						last = s.F
					}
				}
				s.Events.Subscribe(event.OnEnemyHit, func(args ...any) {
					if at := args[1].(*info.AttackEvent); at.Info.ActorIndex == x.Index() && at.Info.AttackTag != a.AttackTagReactionStellarSwirl {
						trigger(at.Info.AttackTag)
					}
				}, id)
				s.Events.Subscribe(event.OnSpecialReactionContrib, func(args ...any) {
					if at := args[1].(*info.AttackEvent); at.Info.ActorIndex == x.Index() && at.Info.AttackTag == a.AttackTagReactionStellarSwirl {
						trigger(at.Info.AttackTag)
						if s.F < expiry {
							at.Snapshot.Stats[b.CD] += atkCD
						}
					}
				}, id)
				m := blank()
				m[b.ATKP] = atkCD
				x.AddStatMod(ch.StatMod{Base: modifier.NewBase(id, -1), AffectedStat: b.ATKP, Amount: func() []float64 {
					if s.F < expiry {
						return m
					}
					return nil
				}})
				x.AddAttackMod(ch.AttackMod{Base: modifier.NewBase(id+"cd", -1), Amount: func(at *info.AttackEvent, t info.Target) []float64 {
					if !stellar(at.Info.AttackTag) || s.F >= expiry {
						return nil
					}
					u := blank()
					u[b.CD] = atkCD
					return u
				}})
			} else {
				expiry := 0
				double := false
				m := blank()
				m[b.ATKP] = .16 * scale
				stat(x, id, -1, m)
				s.Events.Subscribe(event.OnEnemyHit, func(args ...any) {
					at := args[1].(*info.AttackEvent)
					if at.Info.ActorIndex != x.Index() || at.Info.Element != b.Electro {
						return
					}
					if s.F >= expiry {
						double = false
					}
					expiry = s.F + 900
					if at.Info.AttackTag == sc || at.Reacted && x.StatusIsActive(reactable.PolestarFieldKey) {
						double = true
					}
					if double {
						stat(x, id+"-2", 900, m)
					}
				}, id)
				g.start = func() {
					for _, y := range s.Player.Chars() {
						y.AddReactBonusMod(ch.ReactBonusMod{Base: modifier.NewBase(id+"-3", -1), Amount: func(ai info.AttackInfo) float64 {
							if ai.AttackTag != sc || s.F >= expiry || s.Player.Active() != ai.ActorIndex {
								return 0
							}
							if double {
								return .40 * scale
							}
							return .20 * scale
						}})
					}
				}
			}
			return g, nil
		})
	}
}
