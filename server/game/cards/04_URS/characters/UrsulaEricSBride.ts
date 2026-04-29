import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift: Discard a song card (You may discard a song card to play this on top of one of your characters named Ursula.) VANESSA'S DESIGN Whenever this character quests, chosen opponent reveals their hand and discards a non-character card of your choice.
// Shift alternate cost is handled via the card JSON keywords/shift data.

export default class UrsulaEricSBride extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '24_URS',
            internalName: 'ursula_eric\'s bride',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[VANESSA\'S DESIGN] Whenever this character quests, chosen opponent reveals their hand and discards a non-character card of your choice.',
            // TODO: novel - no combined "reveal opponent hand then you choose which non-character to discard" primitive;
            // Simplified to: you select a non-character card from opponent's hand to discard (reveal is implicit in selection).
            immediateEffect: AbilityHelper.immediateEffects.selectCard((context) => ({
                controller: RelativePlayer.Opponent,
                choosingPlayer: RelativePlayer.Self,
                zoneFilter: ZoneName.Hand,
                cardCondition: (card) => !card.isCharacter(),
                canChooseNoCards: true,
                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
            })),
        });
    }
}
