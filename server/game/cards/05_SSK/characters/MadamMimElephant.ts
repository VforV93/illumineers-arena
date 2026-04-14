import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MadamMimElephant extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '44_SSK',
            internalName: 'madam mim_elephant'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[A LITTLE GAME] When you play this character, banish her or return another chosen character of yours to your hand.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                canChooseNoCards: true,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }),
            ifYouDoNot: {
                title: 'Banish her',
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });

        registrar.addTriggeredAbility({
            title: '[SNEAKY MOVE] At the start of your turn, you may move up to 2 damage counters from this character to chosen opposing character.',
            when: {
                onSetPhase: (event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 2,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
                cardCondition: (card, context) => card.isCharacter() && card.damage > 0 && card.uuid === context.source.uuid,
            }),
        });
    }
}
