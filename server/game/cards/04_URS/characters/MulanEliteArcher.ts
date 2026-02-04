import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import {
    CardType,
    DamageCounterType,
    DamageType,
    EventName,
    StandardTriggeredAbilityType,
    TargetMode,
    WildcardRelativePlayer,
    ZoneName
} from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MulanEliteArcher extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '114_URS',
            internalName: 'mulan_elite archer'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[STRAIGHT SHOOTER] When you play this character, if you used Shift to play her, she gets +3<STRENGTH> this turn.',
            when: {
                [StandardTriggeredAbilityType.WhenPlayedUsingShift]: true
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 3,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0
                })
            }))
        });

        registrar.addTriggeredAbility({
            title: '[TRIPLE SHOT] During your turn, whenever this character deals damage to another character in a challenge, deal the same amount of damage to up to 2 other chosen characters.',
            when: {
                [EventName.OnDamageDealt]: (event, context) =>
                    event.type === DamageType.Challenge &&
                    event.card.isCharacter() &&
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.damageSource?.damageDealtBy?.includes(context.source) &&
                    event.amount > 0
            },
            targetResolver: {
                mode: TargetMode.UpTo,
                numCards: 2,
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card, context) => card !== context.event.card,
                immediateEffect: AbilityHelper.immediateEffects.damageCounter((context) => ({
                    type: DamageCounterType.Add,
                    amount: context.event.amount,
                    // target: context.targets.target
                }))
            }
        });
    }
}
