import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LAND, HO! Once during your turn, whenever a card is put into your inkwell, you may return a location card from your discard to your hand.
// flavor_text: Minnie leaned forward. Could it be true? Was this the island at last?

export default class MinnieMousePirateLookout extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '120_AZS',
            internalName: 'minnie mouse_pirate lookout',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LAND, HO!] Once during your turn, whenever a card is put into your inkwell, you may return a location card from your discard to your hand.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Location,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isLocation(),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
