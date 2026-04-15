import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HE NEEDS ME At the end of your turn, if this character is exerted, you may ready another chosen character of yours and remove all damage from them.

export default class KenaiProtectiveBrother extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '30_ARI',
            internalName: 'kenai_protective brother',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HE NEEDS ME] At the end of your turn, if this character is exerted, you may ready another chosen character of yours and remove all damage from them.',
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    context.source.exerted
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                    AbilityHelper.immediateEffects.ready({
                        target: context.target
                    }),
                    AbilityHelper.immediateEffects.heal((innerContext) => ({
                        target: innerContext.target,
                        amount: innerContext.target?.damage ?? 0,
                        isRemoving: true
                    }))
                ])
            }
        });
    }
}
