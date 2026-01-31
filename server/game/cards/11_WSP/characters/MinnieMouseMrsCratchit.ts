import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, KeywordName, RelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MinnieMouseMrsCratchit extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '88_WSP',
            internalName: 'minnie mouse_mrs. cratchit',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[A MOTHER\'S LOVE] When you play this character, you may put the top card of your deck facedown under one of your characters or locations with Boost. If you do, draw a card.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasSomeKeyword(KeywordName.Boost),
                immediateEffect: AbilityHelper.immediateEffects.putCardUnder()
            },
            ifYouDo: (ifYouDoContext) => {
                const putUnderEvents = ifYouDoContext.events.filter(
                    (event) => event.name === EventName.OnPutCardUnder && event.isResolvedOrReplacementResolved
                );

                return {
                    title: 'Draw a card.',
                    thenCondition: () => putUnderEvents.length > 0,
                    immediateEffect: AbilityHelper.immediateEffects.draw()
                };
            }
        });
    }
}
