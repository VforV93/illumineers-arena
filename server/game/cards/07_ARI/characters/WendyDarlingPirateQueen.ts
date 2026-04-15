import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class WendyDarlingPirateQueen extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '12_ARI',
            internalName: 'wendy darling_pirate queen',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TELL NO TALES] Whenever one of your other characters is banished, you may remove all damage from chosen character.',
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card.owner === context.source.owner &&
                    event.card !== context.source &&
                    event.card.isCharacter()
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && (card.damage ?? 0) > 0,
                immediateEffect: AbilityHelper.immediateEffects.heal((context) => ({
                    target: context.target,
                    amount: context.target.damage ?? 0,
                    isRemoving: true
                }))
            }
        });
    }
}
