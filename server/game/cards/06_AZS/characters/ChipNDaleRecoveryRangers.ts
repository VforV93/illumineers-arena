// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Chip or Dale.)
// (This character counts as being named both Chip and Dale.)
// SEARCH AND RESCUE During your turn, whenever a card is put into your inkwell, you may return
//   a character card from your discard to your hand.
//
// Note: The Shift 5 keyword and the "counts as Chip and Dale" effect are both data-driven:
//   - Shift 5 uses the standard keyword parsing.
//   - also_known_as: ["Chip", "Dale"] in the card JSON allows shifting onto Chip or Dale characters,
//     and makes this card a legal target for any effect referencing "Chip" or "Dale" by name.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ChipNDaleRecoveryRangers extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '14_AZS',
            internalName: 'chip \'n\' dale_recovery rangers',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SEARCH AND RESCUE] During your turn, whenever a card is put into your inkwell, you may return a character card from your discard to your hand.',
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter(),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
