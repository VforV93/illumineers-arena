import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, TargetMode, WildcardZoneName, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Sing Together 6 ... Remove up to 3 damage from any number of chosen characters. All opposing characters get -3 this turn.
export default class HeadsHeldHigh extends SongCard {
    protected override getImplementationId() {
        return {
            id: '175_JAF',
            internalName: 'heads held high',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Remove up to 3 damage from any number of chosen characters. All opposing characters get -3 <STRENGTH> this turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.player.opponent.getPlayCharacters({ arena: ZoneName.Character }),
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -3,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    }),
                })),
                AbilityHelper.immediateEffects.selectCard({
                    mode: TargetMode.Unlimited,
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: WildcardZoneName.AnyPlay,
                    cardCondition: (card) => card.isCharacter(),
                    immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                        cardCondition: (card) => card.isCharacter() && card.damage > 0,
                        amountToDistribute: (context) => context.target.length * 3,
                        maxPerTarget: 3,
                        canChooseNoTargets: true,
                        canDistributeLess: true,
                        cardTypeFilter: CardType.Character,
                        zoneFilter: WildcardZoneName.AnyPlay,
                        isRemoving: true,
                    }),
                })
            ]),
        });
    }
}