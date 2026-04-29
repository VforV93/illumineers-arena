import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TIDY UP Whenever you play a Floodborn character, you may put the top card of your deck into your inkwell facedown and exerted.
// flavor_text: I know just the thing. Let me fetch you a pot of tea and some of my fresh cheese crumpets.

export default class MrsJudsonHousekeeper extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '153_ROF',
            internalName: 'mrs. judson_housekeeper',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TIDY UP] Whenever you play a Floodborn character, you may put the top card of your deck into your inkwell facedown and exerted.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Floodborn),
            },
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                target: context.player.getTopCardOfDeck(),
            })),
        });
    }
}
